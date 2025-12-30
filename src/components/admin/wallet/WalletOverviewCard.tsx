import { Badge, Col, Row, Spinner } from 'reactstrap'
import { SolidButton } from '../../../shared/button'
import CardWrapper from '../../../shared/card/CardWrapper'
import { WalletOverviewCardProps } from '../../../types'

const statusColorMap: Record<string, string> = {
  active: 'success',
  suspended: 'warning',
  closed: 'secondary',
  pending: 'warning',
}

const WalletOverviewCard = ({ isLoading, summary, balance, currency, onAddFunds, onRefresh }: WalletOverviewCardProps) => {
  return (
    <CardWrapper
      cardClassName="mb-2"
      heading={{
        title: 'wallet_overview',
        subtitle: 'summary_of_your_wallet_account',
        headerChildren: (
          <div className="d-flex flex-wrap gap-2">
            <SolidButton className="btn-primary" title="add_funds" onClick={onAddFunds} />
            <SolidButton className="btn-outline-primary buttons" title="refresh" onClick={onRefresh} />
          </div>
        ),
      }}
    >
      {isLoading ? (
        <div className="py-5 text-center">
          <Spinner color="primary" />
        </div>
      ) : (
        <Row className="g-4">
          <Col md="4">
            <div className="wallet-stat">
              <span className="label text-uppercase">Current balance</span>
              <p className="mb-0 text-muted">Available wallet balance</p>
              <h2 className="value">{balance}</h2>
            </div>
          </Col>
          <Col md="4">
            <div className="wallet-stat">
              <span className="label text-uppercase">Currency</span>
              <p className="mb-0 text-muted">All transactions use this currency</p>
              <h2 className="value">{currency}</h2>
            </div>
          </Col>
          <Col md="4">
            <div className="wallet-stat">
              <span className="label text-uppercase">Status</span>
              <p className="mb-0 text-muted">Wallet status reflects billing activity</p>
              <h2 className="value">
                <Badge color={statusColorMap[summary?.status || 'active'] || 'secondary'}>
                  {summary?.status || 'active'}
                </Badge>
              </h2>
            </div>
          </Col>
        </Row>
      )}
    </CardWrapper>
  )
}

export default WalletOverviewCard
