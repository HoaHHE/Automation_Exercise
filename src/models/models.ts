export interface User {
  /** Display name shown after login ("Logged in as <name>"). */
  name: string;
  email: string;
  password: string;
  title: 'Mr' | 'Mrs';
  birthDate: { day: string; month: string; year: string };
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

export interface PaymentCard {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}

/** Product information read from the /products list page. */
export interface ProductInfo {
  name: string;
  priceText: string;
  unitPrice: number;
}

/** One row in the /view_cart page. */
export interface CartItem {
  name: string;
  priceText: string;
  unitPrice: number;
  quantity: number;
  totalText: string;
  total: number;
}
