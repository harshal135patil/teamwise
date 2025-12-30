import { Badge } from 'reactstrap';
import CommonTable from '../../../shared/table';
import TableWrapper from '../../../utils/hoc/TableWrapper';
import { ColumnType } from '../../../constants';
import { capitalizeFirstLetter } from '../../../utils';
import { WalletTransactionsTableProps } from '../../../types';

const statusColorMap: Record<string, string> = {
  completed: 'success',
  failed: 'danger',
  reversed: 'info',
  pending: 'warning',
};

const WalletTransactionsTable = ({ query, pagination, currencyFormatter }: WalletTransactionsTableProps) => {
  const columns = [
    { title: 'date', dataField: [{ field: 'created_at', type: ColumnType.DateTime }] },
    {
      title: 'type',
      dataField: [{ field: 'transaction_type', renderer: (d: any) => <Badge color={d.transaction_type === 'credit' ? 'success' : 'danger'}>{capitalizeFirstLetter(d.transaction_type)}</Badge> }],
    },
    {
      title: 'amount',
      dataField: [{
        field: 'amount',
        renderer: (d: any) => (
          <span className="text-end">
            {currencyFormatter.format(d.transaction_type === 'credit' ? Number(d.amount) : -Number(d.amount))}
          </span>
        ), 
      }],
    },
    {
      title: 'balance_after',
      dataField: [{ field: 'balance_after', renderer: (d: any) => <span className="text-end">{currencyFormatter.format(Number(d.balance_after))}</span> }],
    },
    { title: 'reference', dataField: [{ field: 'reference_type' }] },
    {
      title: 'status',
      dataField: [{ field: 'status', renderer: (d: any) => <Badge color={statusColorMap[d.status] || 'secondary'}>{capitalizeFirstLetter(d.status) }</Badge> }],
    },
    { title: 'description', dataField: [{ field: 'description', renderer: (d: any) => d.description || '--' }] },
  ];

  return (
    <TableWrapper pagination={pagination} search={undefined} showDelete={false}>
      <CommonTable
        isRefetching={query.isLoading}
        tableConfiguration={{
          columns,
          data: query.data?.transactions || [],
          actionsDropDown: [],
          total: query.data?.total || 0,
        }}
        hasChecks={false}
      />
    </TableWrapper>
  );
};

export default WalletTransactionsTable;