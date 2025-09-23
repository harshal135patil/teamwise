import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import { Col, Container, Row } from 'reactstrap'
import { mutations, queries } from '../../../api'
import { TeamRole } from '../../../constants'
import { CardWrapper } from '../../../shared/card'
import { Avatar } from '../../../shared/image'
import { ConfirmModal } from '../../../shared/modal'
import CommonTable from '../../../shared/table'
import { Action, Column, COLUMN_TYPE, SingleCustomField, TableConfig } from '../../../types'
import { toaster } from '../../../utils/custom-functions'
import TableWrapper from '../../../utils/hoc/TableWrapper'
import { useTableManager } from '../../../utils/hooks/useTablemanager'

const ChannelMembers = () => {
  const { id } = useParams<{ id: any }>()
  const { pagination, search, params, sort } = useTableManager()
  const { data, refetch, isRefetching } = queries.useGetChannelMembers({ ...params, channel_id: id }, { enabled: !!id })
  const { t } = useTranslation()
  const { mutateAsync: updateStatus } = mutations.useTeamStatusUpdate()
  const { mutate: deleteTeamMember } = mutations.useDeleteTeamMember()

  // Simplified confirmation state
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    isLoading: false,
    onConfirm: () => {},
    title: '',
    subtitle: '',
    confirmText: 'confirm',
    variant: 'default' as 'default' | 'danger' | 'warning' | 'success' | 'info',
    iconId: '',
  })

  const showConfirmModal = (config: Partial<typeof confirmModal>) => {
    setConfirmModal((prev) => ({
      ...prev,
      isOpen: true,
      ...config,
    }))
  }

  const hideConfirmModal = () => {
    setConfirmModal((prev) => ({
      ...prev,
      isOpen: false,
      isLoading: false,
    }))
  }

  const columns: Column<SingleCustomField>[] = [
    {
      title: t('name'),
      sortable: true,
      sortField: 'name',
      dataField: [
        {
          field: 'name',
          renderer: (data) => {
            return (
              <div className="team-des">
                <Avatar data={data.user} name={data.user} customClass="user-img img-50" />
                <div className="user-data">
                  <div className="common-flex flex-between-start gap-1">
                    <h5>{data?.user?.name}</h5>
                    {data?.role === TeamRole.Admin && (
                      <button className="badge-outline-sm-primary">{t('admin')}</button>
                    )}
                  </div>
                  <div className="users">
                    <ul>
                      <li>
                        <span>{data?.user?.email}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )
          },
        },
      ],
    },
    {
      title: t('joined_at'),
      dataField: [
        {
          field: 'joined_at',
          type: COLUMN_TYPE.Date,
        },
      ],
    },
  ]

  const actionsDropDown: (Action<SingleCustomField> | string)[] = ['make_admin', 'delete']

  const handleActionPerform = async ({
    actionToPerform,
    data,
  }: {
    actionToPerform: string
    data: (SingleCustomField & { action: string; user_id?: string }) | { action: string; user_id?: string }
  }) => {
    try {
      if (actionToPerform === 'delete') {
        const member = data as SingleCustomField
        showConfirmModal({
          variant: 'danger',
          iconId: 'table-delete',
          title: t('delete_member_title'),
          subtitle: `${t('delete_member_description')}`,
          confirmText: t('delete'),
          onConfirm: async () => {
            setConfirmModal((prev) => ({ ...prev, isLoading: true }))
            deleteTeamMember(
              { id: member.id },
              {
                onSuccess: () => {
                  toaster('success', t('member_deleted_successfully'))
                  hideConfirmModal()
                  refetch()
                },
                onError: () => {
                  setConfirmModal((prev) => ({ ...prev, isLoading: false }))
                },
              },
            )
          },
        })
        return
      }

      if (actionToPerform === 'make_admin') {
        const member = data as SingleCustomField
        if (member.team_role === TeamRole.Admin) {
          toaster('error', t('already_an_admin'))
          return
        }
        showConfirmModal({
          variant: 'info',
          iconId: 'admin',
          confirmText: 'confirm',
          title: t('promote_to_admin_title'),
          subtitle: `${t('promote_to_admin_description')} ${member.name}`,
          onConfirm: async () => {
            setConfirmModal((prev) => ({ ...prev, isLoading: true }))
            await updateStatus(
              { user_id: member.id, action: 'make_admin' },
              {
                onSuccess: () => {
                  toaster('success', t('admin_promoted_successfully'))
                  hideConfirmModal()
                  refetch()
                },
                onError: () => {
                  setConfirmModal((prev) => ({ ...prev, isLoading: false }))
                },
              },
            )
          },
        })
        return
      }
    } catch (error) {
      throw error
    }
  }

  const handleBulkActions = (action: string, data: any) => {
    console.log('Bulk delete triggered', action, data)
  }

  const config: TableConfig<SingleCustomField> = {
    columns,
    data: data?.members || [],
    actionsDropDown,
    total: data?.total,
  }

  pagination.total = data?.total || 0

  return (
    <Container fluid>
      <Row>
        <Col xl="12" className="custom-manage-teams">
          <CardWrapper
            heading={{
              title: data?.members?.[0]?.channel_name || 'Manage Channel',
            }}
            backBtn={true}
            addMember={true}
            channelId={data?.members?.[0]?.channel_id}
          >
            <TableWrapper
              pagination={pagination}
              search={search}
              handleBulkActions={handleBulkActions}
              showDelete={true}
            >
              <CommonTable
                isRefetching={isRefetching}
                tableConfiguration={config}
                onActionPerform={handleActionPerform}
                sort={sort}
              />
            </TableWrapper>

            <ConfirmModal
              isOpen={confirmModal.isOpen}
              onClose={hideConfirmModal}
              onConfirm={confirmModal.onConfirm}
              isLoading={confirmModal.isLoading}
              variant={confirmModal.variant}
              title={confirmModal.title}
              subtitle={confirmModal.subtitle}
              confirmText={confirmModal.confirmText}
              loadingText={t('processing')}
              iconId={confirmModal.iconId}
            />
          </CardWrapper>
        </Col>
      </Row>
    </Container>
  )
}

export default ChannelMembers
