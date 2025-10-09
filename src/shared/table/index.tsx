import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Table } from 'reactstrap'
import { Column, CommonTableProps } from '../../types'
import { processActions } from './ActionProcessors'
import { TableBody } from './TableBody'
import { TableHeader } from './TableHeader'

export const CommonTable = <T extends Record<string, any>>({
  tableConfiguration,
  onActionPerform,
  sort,
  setSelectedRowsCount,
  onSelectionChange,
  showHeader = true,
  hasChecks = true,
  className,
}: CommonTableProps<T> & {
  setSelectedRowsCount?: (count: number) => void
  showHeader?: boolean
  onSelectionChange?: (selectedData: T[]) => void
}) => {
  const { t } = useTranslation()
  const [activeSort, setActiveSort] = useState<{
    field: keyof T
    direction: 'asc' | 'desc'
  } | null>(null)
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>({})
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set())

  useEffect(() => {
    const initialVisibility = tableConfiguration?.columns.reduce(
      (acc, col) => {
        acc[col.title] = !col.hidden
        return acc
      },
      {} as Record<string, boolean>,
    )
    setVisibleColumns(initialVisibility)
  }, [tableConfiguration?.columns])

  const selectedData = useMemo(() => {
    return Array.from(selectedRows)?.map((i) => tableConfiguration?.data[i])
  }, [selectedRows, tableConfiguration.data])

  useEffect(() => {
    setSelectedRowsCount?.(selectedRows.size)
    onSelectionChange?.(selectedData)
  }, [selectedRows.size, selectedData, setSelectedRowsCount, onSelectionChange])

  const toggleSort = (col: Column<T>) => {
    if (!col.sortField) return
    const nextDirection = activeSort?.field === col.sortField && activeSort.direction === 'asc' ? 'desc' : 'asc'
    setActiveSort({ field: col.sortField, direction: nextDirection })

    sort?.toggleSort?.({ sortDirection: nextDirection })
    sort?.onSort?.(col.sortField)
  }

  const isAllSelected = tableConfiguration?.data?.length > 0 && selectedRows.size === tableConfiguration?.data?.length

  const toggleAll = () => {
    if (isAllSelected) {
      setSelectedRows(new Set())
    } else {
      setSelectedRows(new Set(tableConfiguration?.data?.map((_, i) => i)))
    }
  }

  const toggleRowSelection = (rowIndex: number) => {
    const newSelected = new Set(selectedRows)
    if (newSelected.has(rowIndex)) {
      newSelected.delete(rowIndex)
    } else {
      newSelected.add(rowIndex)
    }
    setSelectedRows(newSelected)
  }

  const processedActions = useMemo(() => {
    return tableConfiguration?.actionsDropDown
      ? processActions(tableConfiguration.actionsDropDown, t, onActionPerform)
      : []
  }, [tableConfiguration?.actionsDropDown, t, onActionPerform])

  return (
    <div
      className={`common-table table-scrollbar ${tableConfiguration?.data?.length <= 1 ? 'table-fixed-height' : ''}`}
    >
      <div className="table-responsive custom-scrollbar">
        <Table hover className={`${className ? className : ''} mb-0`}>
          {showHeader && (
            <TableHeader
              columns={tableConfiguration?.columns || []}
              visibleColumns={visibleColumns}
              toggleSort={toggleSort}
              toggleAll={toggleAll}
              isAllSelected={isAllSelected}
              hasActions={tableConfiguration?.actionsDropDown?.length > 0}
              hasChecks={hasChecks}
            />
          )}
          <TableBody
            data={tableConfiguration?.data || []}
            columns={tableConfiguration?.columns || []}
            visibleColumns={visibleColumns}
            processedActions={processedActions}
            onActionPerform={onActionPerform}
            selectedRows={selectedRows}
            toggleRowSelection={toggleRowSelection}
            hasChecks={hasChecks}
          />
        </Table>
      </div>
    </div>
  )
}

export default CommonTable
