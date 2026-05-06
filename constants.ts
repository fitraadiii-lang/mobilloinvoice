import { InvoiceData } from './types';

export const INITIAL_INVOICE: InvoiceData = {
  invoiceNumber: "INV000430",
  status: "UNPAID",
  issuedDate: "2026-02-11",
  dueDate: "2026-02-12",
  clientName: "PT Astika Surya Mandiri",
  clientCompany: "", // Optional additional field if needed
  clientAddress: "Semarang",
  clientCity: "Indonesia",
  items: [
    {
      id: "1",
      description: "New Mobilio AT",
      subDescription: "Rental Service Unit",
      quantity: "2 Days",
      price: 270000,
      amount: 540000,
    }
  ],
  bankName: "Bank BCA",
  bankAccountNumber: "0091852411",
  bankAccountName: "Fitra Adi Prayogo",
  notes: "Payment is due upon receipt of this invoice.\nPlease include the invoice number in your transfer description.\nLate payments may be subject to additional charges.\nThis is a computer-generated document and serves as an official proof of debt.",
  companyLogo: "",
  themeColor: "#C5911F" // Updated to Gold/Amber to match Mobillo logo
};

export const QR_CODE_URL = "https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=https://drive.google.com/file/d/1OO9vt2FNk8RxoUs2ajoMA7CFd86LdTBQ/view?usp=sharing";