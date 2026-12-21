import { useState } from 'react'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { useManagementSession } from '@/features/observability/use-management-session'
import { downloadRequestLogById } from '@/lib/api/management/logs'
import { operationErrorKey } from '@/lib/api/management/operation'
import { fetchSessionTreeDeclaration } from '@/lib/api/management/probe'
import {
  type RequestEventsPage,
  fetchRequestEventDetail,
} from '@/lib/api/management/request-events'
import { fetchUsageRecordDetail } from '@/lib/api/management/usage-logs'
import {
  type RecordSource,
  type TreeLookup,
  type TurnLookup,
  fetchSessionTree,
  findTurnRecords,
} from '@/lib/api/management/usage-session-tree'
import { downloadBlob } from '@/lib/download'
import { useCapabilityStore } from '@/stores/capability-store'
import { useSessionStore } from '@/stores/session-store'

export function useSessionDeclarationRetry() {
  const { session, connectedAt } = useManagementSession()
  const declaration = useCapabilityStore((state) => state.sessionTreeDeclaration)
  const check = useQuery({
    queryKey: ['management-session-declaration', session.baseUrl, connectedAt],
    enabled: false,
    retry: false,
    queryFn: ({ signal }) => fetchSessionTreeDeclaration(session, signal),
  })
  async function retry() {
    const result = await check.refetch({ cancelRefetch: false })
    const current = useSessionStore.getState()
    if (
      current.status !== 'connected' ||
      current.baseUrl !== session.baseUrl ||
      current.connectedAt !== connectedAt
    )
      return
    if (!result.isError && result.data)
      useCapabilityStore.getState().setSessionTreeDeclaration(result.data)
  }
  return {
    declaration: check.isError ? ('unavailable' as const) : declaration,
    retry,
    pending: check.isFetching,
  }
}

export function useSessionTree(by: TreeLookup, id: string) {
  const { session, connectedAt, connected, checking, capabilityReady, capabilities } =
    useManagementSession()
  const enabled = connected && capabilityReady && capabilities.usageSessionTree
  const query = useQuery({
    queryKey: ['management-session-tree', session.baseUrl, connectedAt, by, id],
    enabled,
    refetchOnWindowFocus: false,
    retry: false,
    queryFn: ({ signal }) => fetchSessionTree(session, by, id, signal),
  })
  const source: RecordSource | null =
    capabilities.requestEvents && capabilities.requestEventDetails
      ? 'event'
      : capabilities.usageRecords && capabilities.usageRecordDetails
        ? 'usage'
        : null
  return {
    query,
    enabled,
    source,
    checking: checking || (connected && !capabilityReady),
    connected,
    connectedAt,
    recordsView: capabilities.requestEvents ? ('requests' as const) : ('overview' as const),
  }
}

export function useTurnDetails(source: RecordSource, turn: TurnLookup) {
  const { session, connectedAt, capabilities } = useManagementSession()
  const { t } = useTranslation()
  const client = useQueryClient()
  const [selected, setSelected] = useState<string | null>(null)
  const lookup = useQuery({
    queryKey: ['management-session-record', session.baseUrl, connectedAt, source, turn],
    retry: false,
    refetchOnWindowFocus: false,
    queryFn: ({ signal }) => {
      if (source === 'event' && turn.requestId.length !== 8) {
        const cached = client.getQueriesData<RequestEventsPage>({
          queryKey: ['management-request-events', session.baseUrl, connectedAt],
        })
        const matches = new Set(
          cached.flatMap(
            ([, page]) =>
              page?.items
                .filter(
                  (item) =>
                    item.sessionId === turn.sessionId &&
                    item.requestId === turn.requestId &&
                    item.timestamp === turn.timestamp &&
                    item.id.startsWith('evt_'),
                )
                .map((item) => item.id) ?? [],
          ),
        )
        const [id] = matches
        if (id && matches.size === 1)
          return {
            items: [{ id, requestId: turn.requestId, timestamp: turn.timestamp, model: null }],
            partial: false,
          }
      }
      return findTurnRecords(session, source, turn, signal)
    },
  })
  const id =
    selected ??
    (!lookup.data?.partial && lookup.data?.items.length === 1 ? lookup.data.items[0].id : null)
  const v2 = capabilities.usageTokenBreakdownV2
  const detail = useQuery({
    queryKey: ['management-session-detail', session.baseUrl, connectedAt, v2, source, id],
    enabled: Boolean(id),
    retry: false,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (!id) throw new Error('invalid_management_response')
      if (source === 'event') return { event: await fetchRequestEventDetail(session, id, v2) }
      return { usage: await fetchUsageRecordDetail(session, id, v2) }
    },
  })
  const download = useMutation({
    mutationFn: ({
      requestId,
      homeIp,
      homePort,
    }: {
      requestId: string
      homeIp?: string | null
      homePort?: number | null
    }) => downloadRequestLogById(session, requestId, homeIp, homePort),
    retry: false,
  })
  const onDownloadRequestLog = (
    requestId: string,
    homeIp?: string | null,
    homePort?: number | null,
  ) => {
    download.mutate(
      { requestId, homeIp, homePort },
      {
        onSuccess: (result) => downloadBlob(result.blob, result.fileName),
        onError: (error) => toast.error(t(operationErrorKey(error))),
      },
    )
  }
  return { lookup, id, setSelected, detail, download, onDownloadRequestLog }
}
