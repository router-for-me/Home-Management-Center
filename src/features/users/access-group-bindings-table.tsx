import { Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { RowActions } from '@/components/shared/row-actions'
import { useSecondaryColumns } from '@/components/shared/table-columns'
import { tableHeaderClassName } from '@/components/shared/table-surface'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  ScopeCredentialIdentity,
  ScopeModelIdentity,
} from '@/features/users/scope-binding-identity'
import { formatOptionalTime, groupListLabel, repeatedNames } from '@/features/users/users-format'
import type {
  AccessGroupDetailResource,
  AccessGroupKind,
  AccessGroupResource,
} from '@/lib/api/management/access-groups'
import { cn } from '@/lib/utils'

export function AccessGroupBindingsTable({
  kind,
  groupDetails,
  channelGroups,
  channelBindingsSupported,
  onEditDetail,
  onDeleteDetail,
}: {
  kind: AccessGroupKind
  groupDetails: AccessGroupDetailResource[]
  channelGroups: AccessGroupResource[]
  channelBindingsSupported: boolean
  onEditDetail?: (detail: AccessGroupDetailResource) => void
  onDeleteDetail: (detail: AccessGroupDetailResource) => void
}) {
  const { t } = useTranslation()
  const showSecondaryTime = useSecondaryColumns()
  const canEdit = !!onEditDetail && (kind === 'channel' || channelBindingsSupported)
  const showChannels = kind === 'model' && channelBindingsSupported
  const ambiguousCredentials = repeatedNames(
    groupDetails.map((detail) => detail.credential?.displayName),
  )
  // Fixed proportions keep stacked group cards' tables column-aligned regardless of content.
  const targetColumnWidth =
    !showSecondaryTime || kind === 'channel' ? undefined : showChannels ? 'w-[40%]' : 'w-[56%]'
  const timeColumnWidth = kind === 'channel' ? 'w-[28%]' : showChannels ? 'w-[20%]' : 'w-[26%]'

  return (
    <div className="overflow-x-auto">
      <Table
        className={cn(
          'table-fixed',
          kind === 'model' &&
            showSecondaryTime &&
            (showChannels ? 'min-w-[760px]' : 'min-w-[620px]'),
        )}
      >
        <colgroup>
          <col className={targetColumnWidth} />
          {showChannels && <col className="w-24 sm:w-[26%]" />}
          {showSecondaryTime ? <col className={timeColumnWidth} /> : null}
          <col className={canEdit ? 'table-action-column-2' : 'table-action-column-1'} />
        </colgroup>
        <TableHeader className={tableHeaderClassName}>
          <TableRow variant="static">
            <TableHead className="max-sm:px-1.5 max-sm:wrap-anywhere max-sm:whitespace-normal">
              {kind === 'channel'
                ? t('usersPage.groups.credential')
                : t('usersPage.groups.modelId')}
            </TableHead>
            {showChannels ? (
              <TableHead className="max-sm:px-1.5 max-sm:wrap-anywhere max-sm:whitespace-normal">
                {t('usersPage.groups.detailChannels')}
              </TableHead>
            ) : null}
            {showSecondaryTime ? <TableHead>{t('usersPage.list.updatedAt')}</TableHead> : null}
            <TableHead className="text-right">
              <span className={showSecondaryTime ? undefined : 'sr-only'}>
                {t('usersPage.list.actions')}
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {groupDetails.length === 0 ? (
            <TableRow variant="static">
              <TableCell
                colSpan={2 + Number(showSecondaryTime) + Number(showChannels)}
                className="text-muted-foreground py-8 text-center"
              >
                {t('usersPage.groups.noDetails')}
              </TableCell>
            </TableRow>
          ) : (
            groupDetails.map((detail) => {
              const channelsLabel = detail.channelsRemoved
                ? t('keyScope.blocked')
                : detail.channels.length > 0
                  ? groupListLabel(
                      channelGroups,
                      detail.channels,
                      t('usersPage.status.notReturned'),
                    )
                  : t('usersPage.groups.detailChannelsInherit')

              return (
                <TableRow key={detail.id} variant="resource">
                  <TableCell className="max-sm:px-1.5">
                    {kind === 'channel' ? (
                      <ScopeCredentialIdentity
                        authId={detail.targetId}
                        displayName={detail.credential?.displayName}
                        provider={detail.credential?.provider}
                        state={detail.credential === null ? 'unresolved' : detail.credential?.state}
                        showId={ambiguousCredentials.has(detail.credential?.displayName ?? '')}
                        copyable
                      />
                    ) : (
                      <ScopeModelIdentity modelId={detail.targetId} />
                    )}
                  </TableCell>
                  {showChannels ? (
                    <TableCell
                      className={cn(
                        'max-sm:px-1.5 max-sm:wrap-anywhere max-sm:whitespace-normal sm:truncate',
                        detail.channelsRemoved ? 'text-destructive' : 'text-muted-foreground',
                      )}
                      title={
                        detail.channelsRemoved
                          ? t('usersPage.groups.detailChannelsRemoved')
                          : channelsLabel
                      }
                    >
                      <span className="max-sm:line-clamp-3">{channelsLabel}</span>
                    </TableCell>
                  ) : null}
                  {showSecondaryTime ? (
                    <TableCell className="text-muted-foreground truncate">
                      {formatOptionalTime(detail.updatedAt, t('usersPage.status.notReturned'))}
                    </TableCell>
                  ) : null}
                  <TableCell className="text-right">
                    <RowActions
                      menuLabel={detail.targetId}
                      actions={[
                        ...(canEdit
                          ? [
                              {
                                id: 'edit',
                                icon: Pencil,
                                label: t('usersPage.actions.edit'),
                                disabled: detail.numericId === null,
                                onSelect: () => onEditDetail?.(detail),
                              },
                            ]
                          : []),
                        {
                          id: 'delete',
                          icon: Trash2,
                          label: t('usersPage.actions.delete'),
                          tone: 'destructive',
                          disabled: detail.numericId === null,
                          onSelect: () => onDeleteDetail(detail),
                        },
                      ]}
                    />
                  </TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
    </div>
  )
}
