import type { PaymentCard } from '@models/models';

/**
 * Dummy card – this is a demo site that does not process real payments, so any value is accepted.
 * The card number below is a public test number, not a real card.
 */
export function buildPaymentCard(nameOnCard: string): PaymentCard {
  return {
    nameOnCard,
    cardNumber: '4111111111111111',
    cvc: '123',
    expiryMonth: '12',
    expiryYear: '2030',
  };
}
