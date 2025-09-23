import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { mutations, queries } from '../../../api'
import { Avatar } from '../../../shared/image'
import { ConfirmModal } from '../../../shared/modal'
import CommonTable from '../../../shared/table'
import { Action, Channel, Column, COLUMN_TYPE, SingleCustomField, TableConfig } from '../../../types'
import { toaster } from '../../../utils/custom-functions'
import TableWrapper from '../../../utils/hoc/TableWrapper'
import { useTableManager } from '../../../utils/hooks/useTablemanager'

const ChannelTable = () => {
  const { pagination, search, params, sort } = useTableManager()
  const { t } = useTranslation()

  const { data, refetch, isRefetching } = queries.useGetChannelsByTeam({ ...params })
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
          renderer: (data) => (
            <div className="team-des">
              <Avatar data={data} name={data} channel={true} customClass="user-img img-50" />
              <div className="user-data">
                <div className="common-flex flex-between-start gap-1">
                  <h5>{data?.name}</h5>
                </div>
              </div>
            </div>
          ),
        },
      ],
    },
    {
      title: t('created_by'),
      sortable: true,
      sortField: 'name',
      dataField: [
        {
          field: 'created_by',
          renderer: (data) => (
            <div className="team-des">
              <Avatar data={data?.creator} name={data?.creator?.name} customClass="user-img img-50" />
              <div className="user-data">
                <div className="common-flex flex-between-start gap-1">
                  <h5>{data?.creator?.name}</h5>
                </div>
                <div className="users">
                  <ul>
                    <li>
                      <span>{data?.creator?.email}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          ),
        },
      ],
    },
    {
      title: t('created_at'),
      dataField: [
        {
          field: 'created_at',
          type: COLUMN_TYPE.Date,
        },
      ],
    },
  ]

  const actionsDropDown: (Action<Channel> | string)[] = [
    {
      label: 'view',
      getNavigateUrl: (data) => {
        return `/manage-channel/${data.id}`
      },
    },
    'delete',
  ]

  const handleActionPerform = async ({
    actionToPerform,
    data,
  }: {
    actionToPerform: string
    data: (Channel & { action: string; user_id?: string }) | { action: string; user_id?: string }
  }) => {
    try {
      if (actionToPerform === 'delete') {
        const member = data as Channel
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

      // if (actionToPerform === 'view') {
      //   return <ChannelMember data={data} />
      // }
    } catch (error) {
      throw error
    }
  }

  const handleBulkActions = (action: string, data: any) => {
    console.log('Bulk delete triggered', action, data)
  }

  const config: TableConfig<SingleCustomField> = {
    columns,
    data: data?.channels || [],
    actionsDropDown,
    total: data?.total,
  }

  pagination.total = data?.total || 0

  return (
    <>
      <TableWrapper pagination={pagination} search={search} handleBulkActions={handleBulkActions} showDelete={true}>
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
    </>
  )
}

export default ChannelTable
