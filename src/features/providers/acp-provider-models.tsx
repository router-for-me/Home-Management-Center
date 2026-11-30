import { useRef } from 'react'

import { useNavigate } from '@tanstack/react-router'

import { Pencil, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { RowActions } from '@/components/shared/row-actions'
import { useSecondaryColumns } from '@/components/shared/table-columns'
import {
  ContainedTable,
  TableSurface,
  TableSurfaceContent,
  TableSurfaceHeader,
  stickyTableHeaderClassName,
} from '@/components/shared/table-surface'
import { TableSpacerRow, useVirtualTableRows } from '@/components/shared/virtual-table-rows'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useModelPriceRules } from '@/features/billing/use-model-price-rules'
import type { AcpProviderGroup } from '@/lib/api/management/acp-providers'
import { modelPriceCoverage } from '@/lib/billing/model-price-coverage'

const priceVariants = {
  direct: 'success',
  inherited: 'info',
  disabled: 'muted',
  none: 'outline',
  unavailable: 'unknown',
  loading: 'muted',
} as const

export function AcpProviderModels({ group, active }: { group: AcpProviderGroup; active: boolean }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const prices = useModelPriceRules(active)
  const secondary = useSecondaryColumns()
  const scrollRef = useRef<HTMLDivElement>(null)
  const rows = useVirtualTableRows({
    scrollRef,
    rowCount: group.models.length,
    estimatedRowHeight: 48,
    resetKey: group.id,
  })

  return (
    <TableSurface className="min-w-0">
      <TableSurfaceHeader
        title={group.id}
        titleClassName="[overflow-wrap:anywhere]"
        description={t('providersPage.acp.modelCount', { count: group.models.length })}
      />
      <TableSurfaceContent className="grid gap-3">
        {prices.isError && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-destructive text-body">{t('providersPage.acp.priceError')}</span>
            <Button
              size="sm"
              variant="outline"
              disabled={prices.isFetching}
              onClick={() => void prices.refetch()}
            >
              <RefreshCw />
              {t('providersPage.error.retry')}
            </Button>
          </div>
        )}
        <ContainedTable
          containerRef={scrollRef}
          containerClassName="rounded-md border"
          className="table-fixed"
          aria-label={t('providersPage.acp.modelsFor', { provider: group.id })}
        >
          <colgroup>
            <col />
            {secondary && <col className="w-[28%]" />}
            <col className="w-24 sm:w-36" />
            <col className="table-action-column-1" />
          </colgroup>
          <TableHeader className={stickyTableHeaderClassName}>
            <TableRow variant="static">
              <TableHead className="whitespace-normal">
                {t('providersPage.acp.publicModel')}
              </TableHead>
              {secondary && <TableHead>{t('providersPage.acp.billingModel')}</TableHead>}
              <TableHead className="whitespace-normal">{t('providersPage.acp.rule')}</TableHead>
              <TableHead className="table-sticky-action-head table-action-column-1 text-right">
                <span className="sr-only sm:not-sr-only">{t('providersPage.table.actions')}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableSpacerRow height={rows.paddingTop} colSpan={secondary ? 4 : 3} />
            {rows.items.map(({ index }) => {
              const model = group.models[index]
              const state = prices.isError
                ? 'unavailable'
                : !prices.data
                  ? 'loading'
                  : modelPriceCoverage(prices.data.items, model, model.publicId)
              return (
                <TableRow
                  key={model.publicId}
                  ref={rows.measureRow}
                  data-index={index}
                  variant="resource"
                >
                  <TableCell>
                    <span className="text-code block truncate" title={model.publicId}>
                      {model.publicId}
                    </span>
                  </TableCell>
                  {secondary && (
                    <TableCell>
                      <span
                        className="text-muted-foreground text-code block truncate"
                        title={model.model}
                      >
                        {model.model}
                      </span>
                    </TableCell>
                  )}
                  <TableCell>
                    <Badge variant={priceVariants[state]} className="max-w-full whitespace-normal">
                      {t(`providersPage.acp.status.${state}`)}
                    </Badge>
                  </TableCell>
                  <TableCell className="table-sticky-action-cell table-action-column-1">
                    <RowActions
                      menuLabel={model.publicId}
                      actions={[
                        {
                          id: 'price',
                          label: t('providersPage.acp.priceAction'),
                          ariaLabel: t('providersPage.acp.priceFor', { model: model.publicId }),
                          icon: Pencil,
                          disabled: !prices.isSuccess,
                          onSelect: () =>
                            void navigate({
                              to: '/admin/billing',
                              search: { priceProvider: model.provider, priceModel: model.model },
                            }),
                        },
                      ]}
                    />
                  </TableCell>
                </TableRow>
              )
            })}
            <TableSpacerRow height={rows.paddingBottom} colSpan={secondary ? 4 : 3} />
          </TableBody>
        </ContainedTable>
      </TableSurfaceContent>
    </TableSurface>
  )
}
