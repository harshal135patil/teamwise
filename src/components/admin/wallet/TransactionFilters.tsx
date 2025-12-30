import { Col, Input, Label, Row } from 'reactstrap';
import { TransactionFiltersProps } from '../../../types';

const transactionTypeOptions = [
  { label: 'All transactions', value: '' },
  { label: 'Credit', value: 'credit' },
  { label: 'Debit', value: 'debit' },
];

const referenceTypeOptions = [
  { label: 'All references', value: '' },
  { label: 'Payment', value: 'payment' },
  { label: 'Subscription', value: 'subscription' },
  { label: 'Refund', value: 'refund' },
  { label: 'Adjustment', value: 'adjustment' },
];

const TransactionFilters = ({ filters, setFilters }: TransactionFiltersProps) => {
  const handleChange = (key: string, value: string | undefined) => {
    setFilters((prev: any) => ({ ...prev, [key]: value || undefined }));
  };

  return (
    <Row className="g-3 mb-4">
      <Col md="3">
        <Label>Transaction type</Label>
        <Input type="select" value={filters.transaction_type || ''} onChange={(e) => handleChange('transaction_type', e.target.value)}>
          {transactionTypeOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </Input>
      </Col>
      <Col md="3">
        <Label>Reference type</Label>
        <Input type="select" value={filters.reference_type || ''} onChange={(e) => handleChange('reference_type', e.target.value)}>
          {referenceTypeOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </Input>
      </Col>
      <Col md="3">
        <Label>Start date</Label>
        <Input type="date" value={filters.start_date || ''} onChange={(e) => handleChange('start_date', e.target.value || undefined)} />
      </Col>
      <Col md="3">
        <Label>End date</Label>
        <Input type="date" value={filters.end_date || ''} onChange={(e) => handleChange('end_date', e.target.value || undefined)} />
      </Col>
      {/* <Col md="3" className="d-flex align-items-end">
        <SolidButton title='reset_filters' className="btn-outline-secondary w-100" onClick={reset}/>
      </Col> */}
    </Row>
  );
};

export default TransactionFilters;