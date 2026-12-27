import { useEffect, useRef, useState } from 'react'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useManagementSession } from '@/features/observability/use-management-session'
import {
  fetchTransactionDetails,
  setTransactionDetails,
} from '@/lib/api/management/transaction-details'

export function useTransactionDetails() {
  const { session, connectedAt, connected, capabilities, runtimeMode } = useManagementSession()
  const supported = capabilities.transactionDetails ?? runtimeMode !== 'cpa'
  const client = useQueryClient()
  const queryKey = ['transaction-details', session.baseUrl, connectedAt, supported]
  const update = useMutation({
    mutationKey: queryKey,
    retry: false,
    mutationFn: (duration: number | null) => setTransactionDetails(session, duration),
    onMutate: () => client.cancelQueries({ queryKey }),
    onSuccess: (status) => {
      client.setQueryData(queryKey, status)
    },
    onError: () => {
      void client.invalidateQueries({ queryKey })
    },
  })
  const query = useQuery({
    queryKey,
    enabled: connected && !update.isPending,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnMount: 'always',
    queryFn: ({ signal }) =>
      supported ? fetchTransactionDetails(session, signal) : Promise.resolve(null),
    refetchInterval: (q) => (q.state.data?.enabled ? 30000 : false),
  })
  const { refetch } = query
  const [now, setNow] = useState(Date.now)
  const expires = query.data?.expiresAt
  const checked = useRef<string | null>(null)
  useEffect(() => {
    if (!connected || update.isPending) return
    if (expires === null) checked.current = null
    let timer: number | undefined
    const tick = () => {
      const time = Date.now()
      setNow(time)
      if (expires != null && time >= expires) {
        window.clearInterval(timer)
        const key = JSON.stringify([connectedAt, expires])
        if (checked.current !== key) {
          checked.current = key
          void refetch({ cancelRefetch: false })
        }
      }
    }
    const refresh = (event?: Event) => {
      window.clearInterval(timer)
      if (document.hidden) return
      if (event) void refetch({ cancelRefetch: false })
      if (expires != null) {
        timer = window.setInterval(tick, 1000)
        tick()
      }
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [connected, connectedAt, expires, refetch, update.isPending])
  return {
    query,
    update,
    remaining: expires == null ? null : Math.max(0, Math.ceil((expires - now) / 1000)),
  }
}
