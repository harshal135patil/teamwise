import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Fragment } from 'react/jsx-runtime'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { hideLoader, showLoader } from '../../../store/slices/loaderSlice'
import { Column, COLUMN_TYPE } from '../../../types'
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
  formatPercentage,
  getStatusBadgeClass,
} from '../../../utils'
import { ConfirmModal } from '../../modal'

export const TableCellContent = <T extends Record<string, any>>({
  field,
  row,
  onActionPerform,
}: {
  field: Column<T>['dataField'][0]
  row: T
  onActionPerform?: (action: { actionToPerform: string; data: T }) => void
}) => {
  const val = row[field.field as keyof T]

  if (field.renderer) return <Fragment>{field.renderer(row)}</Fragment>

  switch (field.type) {
    case COLUMN_TYPE.Date:
      return (
        <span>
          {formatDate(val, field.formatOptions?.dateStyle || 'medium', {
            locale: field.formatOptions?.locale,
            timeZone: field.formatOptions?.timeZone,
          })}
        </span>
      )

    case COLUMN_TYPE.DateTime:
      return (
        <span>
          {formatDateTime(
            val,
            field.formatOptions?.dateStyle || 'medium',
            {
              hour12: field.formatOptions?.hour12,
              showSeconds: field.formatOptions?.showSeconds,
              timeStyle: field.formatOptions?.timeStyle,
              customFormat: field.formatOptions?.timeFormatOptions,
            },
            {
              locale: field.formatOptions?.locale,
              timeZone: field.formatOptions?.timeZone,
              separator: field.formatOptions?.separator || ' ',
            },
          )}
        </span>
      )

    case COLUMN_TYPE.Amount:
      return (
        <span>
          {formatCurrency(val, field.formatOptions?.currency || 'USD', field.formatOptions?.locale || 'en-US')}
        </span>
      )

    case COLUMN_TYPE.Percentage:
      return <span>{formatPercentage(val, field.formatOptions?.decimalPlaces || 2)}</span>

    case COLUMN_TYPE.Number:
      return (
        <span>{formatNumber(val, field.formatOptions?.decimalPlaces, field.formatOptions?.thousandSeparator)}</span>
      )

    case COLUMN_TYPE.Boolean:
      return (
        <span className={`badge ${val ? 'bg-success' : 'bg-secondary'}`}>
          {val ? field.formatOptions?.trueText || 'Yes' : field.formatOptions?.falseText || 'No'}
        </span>
      )

    case COLUMN_TYPE.TextProfile:
      return (
        <div className="text-profile">
          {String(val)
            .slice(0, field.formatOptions?.length || 2)
            .toUpperCase()}
        </div>
      )

    case COLUMN_TYPE.Link:
      return (
        <Link
          to={field.formatOptions?.baseUrl ? `${field.formatOptions.baseUrl}${val}` : String(val)}
          target={field.formatOptions?.newTab ? '_blank' : '_self'}
        >
          {field.formatOptions?.linkText || String(val)}
        </Link>
      )

    case COLUMN_TYPE.Status:
      return (
        <span className={`badge ${getStatusBadgeClass(val, field.formatOptions?.statusMap)}`}>
          {field.formatOptions?.statusMap?.[val] || String(val)}
        </span>
      )

    // case COLUMN_TYPE.StatusSwitch:
    //   const isActive = val === (field.formatOptions?.statusSwitch?.activeValue ?? 'active')
    //   return (
    //     <label className="custom-switch">
    //       <input
    //         type="checkbox"
    //         checked={isActive}
    //         onChange={() => {
    //           const action = isActive
    //             ? field.formatOptions?.statusSwitch?.actionMap?.deactivate || 'deactivate'
    //             : field.formatOptions?.statusSwitch?.actionMap?.activate || 'reactivate'

    //           onActionPerform?.({
    //             actionToPerform: 'status',
    //             data: {
    //               ...row,
    //               action: action,
    //             },
    //           })
    //         }}
    //       />
    //       <span className="slider" />
    //       {field.formatOptions?.statusSwitch?.activeLabel && (
    //         <span className="switch-label">{isActive ? 'Active' : 'Inactive'}</span>
    //       )}
    //     </label>
    //   )

    case COLUMN_TYPE.StatusSwitch: {
      const activeValue = field.formatOptions?.statusSwitch?.activeValue ?? 'active'
      const [isSwitchOn, setIsSwitchOn] = useState(val === activeValue)
      const [showConfirmation, setShowConfirmation] = useState(false)
      const dispatch = useAppDispatch()
      const { loading } = useAppSelector((state) => state.loader)
      const switchRef = useRef<HTMLInputElement>(null)

      const handleToggle = () => {
        if (loading) return
        setShowConfirmation(true)
      }

      const handleConfirm = async () => {
        dispatch(showLoader())

        const newValue = !isSwitchOn
        const originalValue = isSwitchOn

        if (switchRef.current) {
          switchRef.current.checked = originalValue
        }

        const action = newValue
          ? field.formatOptions?.statusSwitch?.actionMap?.activate || 'reactivate'
          : field.formatOptions?.statusSwitch?.actionMap?.deactivate || 'deactivate'

        try {
          await onActionPerform?.({
            actionToPerform: 'status',
            data: {
              ...row,
              action: action,
              field: field,
            },
          })

          setIsSwitchOn(newValue)
          setShowConfirmation(false)
          dispatch(hideLoader())
        } catch (err) {
          dispatch(hideLoader())
        }
      }

      const handleCancel = () => {
        if (switchRef.current) {
          switchRef.current.checked = isSwitchOn
        }
        setShowConfirmation(false)
      }

      return (
        <>
          <label className="custom-switch mt-3">
            <input type="checkbox" checked={isSwitchOn} onChange={handleToggle} disabled={loading} ref={switchRef} />
            <span className="slider" />
            {field.formatOptions?.statusSwitch?.activeLabel && (
              <span className="switch-label">{loading ? 'Processing...' : isSwitchOn ? 'Active' : 'Inactive'}</span>
            )}
          </label>

          <ConfirmModal
            subtitle={`Are you sure you want to ${!isSwitchOn ? 'activate' : 'deactivate'} this item?`}
            title={`Confirm ${!isSwitchOn ? 'Activation' : 'Deactivation'}`}
            variant="info"
            isOpen={showConfirmation}
            onClose={handleCancel}
            onConfirm={handleConfirm}
            isLoading={loading}
          />
        </>
      )
    }

    default:
      return <span>{String(val)}</span>
  }
}
