import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { RiAddFill, RiDownload2Line, RiUpload2Line } from 'react-icons/ri'
import { useNavigate } from 'react-router-dom'
import { Card, CardBody, CardFooter, CardHeader } from 'reactstrap'
import { mutations } from '../../api'
import { ROUTES } from '../../constants'
import { CardWrapperProps } from '../../types'
import { SolidButton } from '../button'

const CardWrapper: FC<CardWrapperProps> = ({
  heading,
  className,
  footer,
  children,
  cardProps = {},
  headerProps = {},
  bodyProps = {},
  footerProps = {},
  headerActions,
  showAddNew,
}) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { mutate: exportMutate } = mutations.useExportCsv(headerActions?.exportUrl!)

  const handleExport = () => {
    exportMutate(headerActions?.exportParams || {}, {
      onSuccess: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${headerActions?.exportFileName?.toLowerCase() || 'data'}.csv`
        link.click()
        window.URL.revokeObjectURL(url)
      },
    })
  }
  return (
    <Card {...cardProps} className="card-height-equal">
      {(heading?.title || heading?.subtitle || heading?.headerChildren) && (
        <CardHeader className={`flex-between ${className ? className : ''}`} {...headerProps}>
          <div>
            {heading?.title && <h4 className="card-title">{t(heading.title)}</h4>}
            {heading?.subtitle && <span className="card-subtitle">{t(heading.subtitle)}</span>}
          </div>
          {heading?.headerChildren}
          <div className="d-flex gap-3">
            {headerActions && headerActions?.showExport && (
              <SolidButton className="btn-outline-secondary" onClick={handleExport}>
                <RiDownload2Line className="me-1" />
                {t(headerActions?.exportText || 'export')}
              </SolidButton>
            )}
            {headerActions && headerActions?.showImport && (
              <SolidButton className="btn-outline-secondary">
                <RiUpload2Line className="me-1" />
                {t(headerActions?.importText || 'import')}
              </SolidButton>
            )}
            {showAddNew && (
              <SolidButton
                // className="btn-outline-secondary"
                color="primary"
                onClick={() =>
                  showAddNew?.redirectUrl
                    ? navigate(ROUTES.ADMIN.CREATE_CUSTOM_FIELD)
                    : showAddNew?.onClick && showAddNew?.onClick()
                }
              >
                <RiAddFill className="me-1" />

                {t(showAddNew?.text ? showAddNew?.text : 'create_new')}
              </SolidButton>
            )}
          </div>
        </CardHeader>
      )}
      {children && <CardBody {...bodyProps}>{children}</CardBody>}
      {footer && <CardFooter {...footerProps}>{footer.content}</CardFooter>}
    </Card>
  )
}

export default CardWrapper
