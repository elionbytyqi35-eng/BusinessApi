export interface Customer {
  id: number;
  name: string;
  email: string;
}

export interface CustomerInput {
  name: string;
  email: string;
}

export interface Invoice {
  id: number;
  customerId: number;
  amount: number;
}

export interface CreateInvoiceInput {
  customerId: number;
  amount: number;
}
