import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { Form } from 'reactstrap';
import { SolidButton } from '../../../shared/button';
import { toaster } from '../../../utils/custom-functions';
import { FormEvent, useState } from 'react';
import { StripePaymentFormProps } from '../../../types';

const StripePaymentForm = ({ amountLabel, currency, onBack, onPaymentSuccess }: StripePaymentFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setSubmitting(true);
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.origin },
      redirect: 'if_required',
    });

    if (error) {
      toaster('error', error.message || 'Payment failed');
    } else if (paymentIntent?.status === 'succeeded') {
      await onPaymentSuccess(paymentIntent);
    }
    setSubmitting(false);
  };

  return (
    <Form onSubmit={handleSubmit}>
      <div className="mb-3">
        <div className="mb-2 fw-semibold">Pay {amountLabel}</div>
        <PaymentElement options={{ layout: 'tabs' }} />
      </div>
      <div className="d-flex gap-2">
        <SolidButton type="button" className="btn-outline-secondary flex-grow-1" onClick={onBack} disabled={submitting} title='back'/>
        <SolidButton type="submit" className="flex-grow-1" loading={submitting} disabled={!stripe}>
          Pay {amountLabel}
        </SolidButton>
      </div>
      <div className="small text-muted mt-2">Charged in {currency}. Powered by Stripe.</div>
    </Form>
  );
};

export default StripePaymentForm;