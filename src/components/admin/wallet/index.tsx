// ============================================================================
// FREE VERSION - Wallet Component
// ============================================================================
// This file is included in the free version to show the upgrade message.
// All wallet functionality code is commented out below.
//
// For EXTENDED VERSION customers:
// - Uncomment all the code below
// - Add the missing wallet component files:
//   - AddFundsModal.tsx
//   - WalletOverviewCard.tsx
//   - TransactionTable.tsx
//   - TransactionFilters.tsx
//   - StripePaymentForm.tsx
// ============================================================================

import { useTranslation } from 'react-i18next'
import { Alert, Col, Container, Row } from 'reactstrap'
import CardWrapper from '../../../shared/card/CardWrapper'

import { useEffect, useMemo, useState } from 'react'
import { FEATURES } from '../../../constants'
import { queries } from '../../../api'
import mutations from '../../../api/mutations'
import { useTableManager } from '../../../utils/hooks'
import WalletOverviewCard from './WalletOverviewCard'
import TransactionFilters from './TransactionFilters'
import WalletTransactionsTable from './TransactionTable'
import AddFundsModal from './AddFundsModal'
import { SolidButton } from '../../../shared/button'
import { WalletTransactionParams } from '../../../types'

const Wallet = () => {
  const { t } = useTranslation()

  // return (
  //   <Container fluid>
  //     <Row>
  //       <Col xl="12">
  //         <CardWrapper
  //           heading={{
  //             title: 'wallet_overview',
  //             subtitle: 'wallet_extended_version_required',
  //           }}
  //         >
  //           <Alert color="info" className="mb-0">
  //             <h5 className="mb-3">
  //               {t('wallet_extended_version_title', {
  //                 defaultValue: 'Wallet Feature - Extended Version Required',
  //               })}
  //             </h5>
  //             <p className="mb-2">
  //               {t('wallet_extended_version_message', {
  //                 defaultValue:
  //                   'The Wallet module is available only in the Extended version of the product. To access wallet functionality, please purchase the Extended version.',
  //               })}
  //             </p>
  //             <p className="mb-0">
  //               <strong>
  //                 {t('wallet_extended_version_contact', {
  //                   defaultValue: 'Contact support to upgrade to Extended version.',
  //                 })}
  //               </strong>
  //             </p>
  //           </Alert>
  //         </CardWrapper>
  //       </Col>
  //     </Row>
  //   </Container>
  // )

  // ============================================================================
  // EXTENDED VERSION CODE (Uncomment when providing extended version)
  // ============================================================================

  // Check if extended version is enabled
  if (!FEATURES.WALLET_ENABLED) {
    return (
      <Container fluid>
        <Row>
          <Col xl="12">
            <CardWrapper
              heading={{
                title: 'wallet_overview',
                subtitle: 'wallet_extended_version_required',
              }}
            >
              <Alert color="info" className="mb-0">
                <h5 className="mb-3">
                  {t('wallet_extended_version_title', {
                    defaultValue: 'Wallet Feature - Extended Version Required',
                  })}
                </h5>
                <p className="mb-2">
                  {t('wallet_extended_version_message', {
                    defaultValue:
                      'The Wallet module is available only in the Extended version of the product. To access wallet functionality, please purchase the Extended version.',
                  })}
                </p>
                <p className="mb-0">
                  <strong>
                    {t('wallet_extended_version_contact', {
                      defaultValue: 'Contact support to upgrade to Extended version.',
                    })}
                  </strong>
                </p>
              </Alert>
            </CardWrapper>
          </Col>
        </Row>
      </Container>
    )
  }

  const [filters, setFilters] = useState<Pick<WalletTransactionParams, 'transaction_type' | 'reference_type' | 'start_date' | 'end_date'>>({
    transaction_type: '',
    reference_type: '',
    start_date: undefined,
    end_date: undefined,
  })

  const { pagination, params } = useTableManager({
    transaction_type: '',
    reference_type: '',
  })

  const walletQuery = queries.useGetWallet()
  const balanceQuery = queries.useGetWalletBalance()
  const transactionParams = { ...params, ...filters, page: pagination.page, limit: pagination.size }
  const transactionsQuery = queries.useGetWalletTransactions(transactionParams)

  const { mutateAsync: initiatePaymentAsync } = mutations.useInitiatePayment()
  const { mutateAsync: verifyPaymentAsync } = mutations.useVerifyPayment()

  const [isAddFundsOpen, setIsAddFundsOpen] = useState(false)
  const [amountInput, setAmountInput] = useState('')
  const [selectedGateway, setSelectedGateway] = useState<'stripe' | 'paypal' | 'razorpay'>('stripe')

  // Payment state
  const [stripePromise, setStripePromise] = useState<Promise<any> | null>(null)
  const [stripeOptions, setStripeOptions] = useState<any>(null)
  const [clientSecret, setClientSecret] = useState<string>()
  const [activePaymentId, setActivePaymentId] = useState<number | null>(null)
  const [initiatedAmount, setInitiatedAmount] = useState<number | null>(null)

  const summary = balanceQuery.data?.data || walletQuery.data?.data
  const currency = summary?.currency || 'USD'

  const currencyFormatter = useMemo(
    () => new Intl.NumberFormat(undefined, { style: 'currency', currency, minimumFractionDigits: 2 }),
    [currency],
  )

  useEffect(() => {
    if (transactionsQuery.data?.total !== undefined) {
      pagination.total = transactionsQuery.data.total
    }
  }, [transactionsQuery.data?.total, pagination])

  const resetPaymentFlow = () => {
    setAmountInput('')
    setStripePromise(null)
    setStripeOptions(null)
    setClientSecret(undefined)
    setActivePaymentId(null)
    setInitiatedAmount(null)
    setSelectedGateway('stripe')
  }

  const refetchAll = () => {
    walletQuery.refetch()
    balanceQuery.refetch()
    transactionsQuery.refetch()
  }

  const isSummaryLoading = walletQuery.isLoading || balanceQuery.isLoading

  return (
    <Container fluid>
      <Row>
        <Col xl="12">
          <WalletOverviewCard
            isLoading={isSummaryLoading}
            summary={summary}
            balance={currencyFormatter.format(Number(summary?.balance ?? 0))}
            currency={currency}
            onAddFunds={() => setIsAddFundsOpen(true)}
            onRefresh={refetchAll}
          />
        </Col>
      </Row>

      <Row className="mt-2">
        <Col xl="12">
          <CardWrapper
            heading={{
              headerChildren: (
                <SolidButton title="reset_filters" className="btn-outline-primary buttons w-100"  />
              ),
              title: 'wallet_transactions',
              subtitle: 'view_recent_wallet_activity',
            }}
          >
            <TransactionFilters filters={filters} setFilters={setFilters} />
            <WalletTransactionsTable
              query={transactionsQuery}
              pagination={pagination}
              currencyFormatter={currencyFormatter}
            />
          </CardWrapper>
        </Col>
      </Row>

      <AddFundsModal
        isOpen={isAddFundsOpen}
        onClose={() => {
          setIsAddFundsOpen(false)
          resetPaymentFlow()
        }}
        amountInput={amountInput}
        setAmountInput={setAmountInput}
        currency={currency}
        currencyFormatter={currencyFormatter}
        selectedGateway={selectedGateway}
        setSelectedGateway={setSelectedGateway}
        initiatePaymentAsync={initiatePaymentAsync}
        verifyPaymentAsync={verifyPaymentAsync}
        stripePromise={stripePromise}
        setStripePromise={setStripePromise}
        stripeOptions={stripeOptions}
        setStripeOptions={setStripeOptions}
        clientSecret={clientSecret}
        setClientSecret={setClientSecret}
        activePaymentId={activePaymentId}
        setActivePaymentId={setActivePaymentId}
        initiatedAmount={initiatedAmount}
        setInitiatedAmount={setInitiatedAmount}
        onSuccess={() => {
          setIsAddFundsOpen(false)
          resetPaymentFlow()
          refetchAll()
        }}
      />
    </Container>
  )
}

export default Wallet
