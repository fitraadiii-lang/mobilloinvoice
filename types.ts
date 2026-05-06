export interface InvoiceItem {
  id: string;
  description: string;
  subDescription: string;
  quantity: string;
  price: number;
  amount: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  status: 'PAID' | 'UNPAID' | 'PENDING';
  issuedDate: string;
  dueDate: string;
  clientName: string;
  clientCompany: string;
  clientAddress: string;
  clientCity: string;
  items: InvoiceItem[];
  bankAccountName: string;
  bankName: string;
  bankAccountNumber: string;
  notes: string;
  companyLogo?: string;
  themeColor: string;
}