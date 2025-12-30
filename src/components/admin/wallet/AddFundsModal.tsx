import { useEffect, useState } from 'react';
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormGroup,
  Label,
  Input,
  InputGroup,
  InputGroupText,
} from 'reactstrap';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { SolidButton } from '../../../shared/button';
import { toaster } from '../../../utils/custom-functions';
import { AddFundsModalProps } from '../../../types';
import StripePaymentForm from './StripePaymentForm';

const AddFundsModal = ({
  isOpen,
  onClose,
  amountInput,
  setAmountInput,
  currency,
  currencyFormatter,
  selectedGateway,
  setSelectedGateway,
  initiatePaymentAsync,
  verifyPaymentAsync,
  stripePromise,
  setStripePromise,
  stripeOptions,
  setStripeOptions,
  clientSecret,
  setClientSecret,
  activePaymentId,
  setActivePaymentId,
  initiatedAmount,
  setInitiatedAmount,
  onSuccess,
}: AddFundsModalProps) => {
  const [isInitiating, setIsInitiating] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  const fallbackStripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;

  useEffect(() => {
    if (selectedGateway === 'razorpay' && !razorpayLoaded) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => setRazorpayLoaded(true);
      document.body.appendChild(script);
      return () => { document.body.removeChild(script); };
    }
  }, [selectedGateway, razorpayLoaded]);

  const showStripeForm = Boolean(stripePromise && stripeOptions && clientSecret && initiatedAmount);
  const formattedAmount = currencyFormatter.format(Number(amountInput || 0));
  const initiatedAmountLabel = initiatedAmount ? currencyFormatter.format(initiatedAmount) : '';

  const resetToAmountStep = () => {
    setStripePromise(null);
    setStripeOptions(null);
    setClientSecret(undefined);
    setActivePaymentId(null);
    setInitiatedAmount(null);
  };

  const handleInitiateStripe = async () => {
    const amount = Number(amountInput);
    if (!amount || amount <= 0) return toaster('error', 'Enter a valid amount');

    setIsInitiating(true);
    try {
      const res = await initiatePaymentAsync({
        amount,
        payment_gateway: 'stripe',
        currency,
      });

      const { client_secret, publishable_key, payment_id } = res.data;
      if (!client_secret || !publishable_key) throw new Error('Missing Stripe keys');

      setStripePromise(loadStripe(publishable_key || fallbackStripeKey!));
      setStripeOptions({ clientSecret: client_secret });
      setClientSecret(client_secret);
      setActivePaymentId(payment_id);
      setInitiatedAmount(amount);
    } catch (err) {
      toaster('error', 'Failed to initialize Stripe payment');
    } finally {
      setIsInitiating(false);
    }
  };

  const handleInitiateRazorpay = async () => {
    const amount = Number(amountInput);
    if (!amount || amount <= 0) return toaster('error', 'Enter a valid amount');
    if (!razorpayLoaded) return toaster('error', 'Razorpay still loading...');

    setIsInitiating(true);
    try {
      const res = await initiatePaymentAsync({
        amount,
        payment_gateway: 'razorpay',
        currency,
      });

      const { order_id, key_id, payment_id } = res.data;
      setActivePaymentId(payment_id);
      setInitiatedAmount(amount);

      const options = {
        key: key_id,
        amount: Math.round(amount * 100),
        currency,
        name: 'Wallet Recharge',
        description: 'Add funds to wallet',
        order_id,
        handler: async (response: any) => {
          await handleRazorpaySuccess(payment_id, response);
        },
        modal: { ondismiss: () => toaster('info', 'Payment cancelled') },
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
    } catch (err) {
      toaster('error', 'Failed to initialize Razorpay');
    } finally {
      setIsInitiating(false);
    }
  };

  const handleInitiatePayPal = async () => {
    const amount = Number(amountInput);
    if (!amount || amount <= 0) return toaster('error', 'Enter a valid amount');

    setIsInitiating(true);
    try {
      const res = await initiatePaymentAsync({
        amount,
        payment_gateway: 'paypal',
        currency,
      });

      const { approval_url, payment_id, order_id } = res.data;
      setActivePaymentId(payment_id);
      setInitiatedAmount(amount);

      localStorage.setItem('wallet_paypal_payment_id', String(payment_id));
      localStorage.setItem('wallet_paypal_order_id', order_id);

      window.location.href = approval_url;
    } catch (err) {
      toaster('error', 'Failed to initialize PayPal');
    } finally {
      setIsInitiating(false);
    }
  };

  const handleRazorpaySuccess = async (paymentId: number, response: any) => {
    try {
      await verifyPaymentAsync({
        payment_id: paymentId,
        gateway_payment_id: response.razorpay_payment_id,
        gateway_response: response,
        payment_gateway: 'razorpay',
      });
      toaster('success', 'Wallet funded successfully!');
      onSuccess();
    } catch (err) {
      toaster('error', 'Payment verification failed');
    }
  };

  const handleStripeSuccess = async (paymentIntent: any) => {
    if (!activePaymentId) return toaster('error', 'Payment session lost');

    try {
      await verifyPaymentAsync({
        payment_id: activePaymentId,
        gateway_payment_id: paymentIntent.id,
        gateway_response: paymentIntent,
        payment_gateway: 'stripe',
      });
      toaster('success', 'Wallet funded successfully!');
      onSuccess();
    } catch (err) {
      toaster('error', 'Payment verification failed');
    }
  };

  return (
    <Modal isOpen={isOpen} toggle={onClose} size="md" centered onClosed={resetToAmountStep}>
      <ModalHeader toggle={onClose}>Add Funds to Wallet</ModalHeader>
      <ModalBody>
        {showStripeForm ? (
          <Elements stripe={stripePromise!} options={stripeOptions}>
            <StripePaymentForm
              amountLabel={initiatedAmountLabel}
              currency={currency}
              onBack={resetToAmountStep}
              onPaymentSuccess={handleStripeSuccess}
            />
          </Elements>
        ) : (
          <Form
            onSubmit={(e) => {
              e.preventDefault();
              if (selectedGateway === 'stripe') handleInitiateStripe();
              else if (selectedGateway === 'razorpay') handleInitiateRazorpay();
              else handleInitiatePayPal();
            }}
          >
            <FormGroup>
              <Label>Payment Gateway</Label>
              <div className="d-flex gap-3 mb-3 flex-wrap">
                {['stripe', 'razorpay', 'paypal'].map((gw) => (
                  <div
                    key={gw}
                    className={`payment-gateway-option ${selectedGateway === gw ? 'active' : ''}`}
                    onClick={() => setSelectedGateway(gw as any)}
                  >
                    <div>
                      {gw.charAt(0).toUpperCase() + gw.slice(1)}
                    </div>
                    <span>
                      {gw === 'stripe' && 'Cards'}
                      {gw === 'razorpay' && 'UPI, Cards, Netbanking'}
                      {gw === 'paypal' && 'PayPal, Cards'}
                    </span>
                  </div>
                ))}
              </div>
            </FormGroup>

            <FormGroup>
              <Label>Amount</Label>
              <InputGroup>
                <InputGroupText>{currency}</InputGroupText>
                <Input
                  type="text"
                  inputMode="decimal"
                  min="1"
                  step="0.01"
                  placeholder="Enter amount"
                  value={amountInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    const numericValue = value.replace(/[^0-9.]/g, '');
                    const parts = numericValue.split('.');
                    const filteredValue = parts.length > 2
                      ? parts[0] + '.' + parts.slice(1).join('')
                      : numericValue;
                    setAmountInput(filteredValue);
                  }}
                  onKeyDown={(e) => {
                    const allowedKeys = [
                      'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
                      'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
                      'Home', 'End'
                    ];
                    const isNumber = /^[0-9]$/.test(e.key);
                    const isDecimal = e.key === '.' && !amountInput.includes('.');
                    const isAllowedKey = allowedKeys.includes(e.key);

                    if (!isNumber && !isDecimal && !isAllowedKey && !e.ctrlKey && !e.metaKey) {
                      e.preventDefault();
                    }
                  }}
                />
              </InputGroup>
            </FormGroup>

            <div className="text-muted mb-3">
              You will be charged {formattedAmount} via {selectedGateway.toUpperCase()}.
            </div>

            <SolidButton type="submit" className="btn-primary w-100" loading={isInitiating}>
              Continue to {selectedGateway.toUpperCase()}
            </SolidButton>
          </Form>
        )}
      </ModalBody>

      {!showStripeForm && (
        <ModalFooter className='justify-content-center secure-payment-texts'>
          <div className="small text-muted">
            Secure payment powered by {selectedGateway.toUpperCase()}.
          </div>
        </ModalFooter>
      )}
    </Modal>
  );
};

export default AddFundsModal;