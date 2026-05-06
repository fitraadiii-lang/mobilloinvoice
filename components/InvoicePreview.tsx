import React from 'react';
import { InvoiceData } from '../types';
import { QR_CODE_URL } from '../constants';

interface InvoicePreviewProps {
  data: InvoiceData;
}

const InvoicePreview: React.FC<InvoicePreviewProps> = ({ data }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID').format(amount);
  };

  const calculateTotal = () => {
    return data.items.reduce((acc, item) => acc + item.amount, 0);
  };

  const total = calculateTotal();

  // Color Styles
  const themeColor = data.themeColor;
  
  // Use hex alpha for transparency (assuming themeColor is 6 digit hex)
  const themeColorLight = themeColor + '15'; // ~10% opacity

  return (
    <div 
      id="invoice-preview-content"
      className="w-[210mm] min-h-[297mm] mx-auto bg-white shadow-2xl print:shadow-none print:m-0 print:w-full relative flex flex-col p-0 box-border overflow-hidden print:overflow-visible text-[#1f2937]"
    >
      {/* Decorative Top Elements - Mimicking the Car Swoosh */}
      <div className="absolute top-0 left-0 right-0 h-3 z-20" style={{ backgroundColor: themeColor }}></div>
      <div className="absolute top-0 right-0 w-[70%] h-[180px] overflow-hidden z-0 pointer-events-none">
         <svg viewBox="0 0 500 150" className="w-full h-full opacity-10" preserveAspectRatio="none">
            {/* Top curve */}
            <path d="M0,0 L500,0 L500,100 C350,150 150,50 0,20 Z" fill={themeColor} />
         </svg>
      </div>
      
      {/* Watermark */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-45 text-[150px] font-extrabold text-black/[0.03] whitespace-nowrap pointer-events-none select-none z-0">
        ORIGINAL
      </div>

      {/* Main Content Container with Padding */}
      <div className="px-[20mm] pt-[15mm] pb-[25mm] relative z-10 flex flex-col h-full flex-grow">
      
      {/* Header */}
      <header className="flex justify-between items-start mb-10">
        <div className="flex flex-col gap-4">
          {/* Logo Display */}
          {data.companyLogo ? (
            <img 
              src={data.companyLogo} 
              alt="Company Logo" 
              className="max-w-[220px] max-h-[100px] w-auto h-auto object-contain block mb-1"
            />
          ) : (
            <div 
              className="w-[80px] h-[80px] flex items-center justify-center rounded-lg shadow-sm font-bold text-xs text-center p-2 text-white mb-2" 
              style={{ backgroundColor: themeColor }}
            >
               MOBILLO LOGO
            </div>
          )}
          
          <div className="flex flex-col pl-1">
            <h1 className="text-lg font-bold uppercase tracking-wider text-gray-800">Mobillo Car Rental</h1>
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Group of CV. PRAYOGO KIRANA GROUP</div>
            <div className="text-[11px] text-gray-500 leading-relaxed max-w-[300px] border-l-2 pl-3" style={{ borderColor: themeColor }}>
              Sapta Prasetya Raya No. 20<br />
              Semarang, Indonesia<br />
              +62 838-3853-5153
            </div>
          </div>
        </div>

        <div className="text-right pt-2">
          <h2 className="text-5xl font-black tracking-tighter m-0 uppercase opacity-100" style={{ color: themeColor }}>
            Invoice
          </h2>
          <div className="text-sm font-semibold text-gray-400 mt-1 tracking-widest uppercase">#{data.invoiceNumber}</div>
          <div className={`inline-block mt-3 px-4 py-1.5 text-[11px] font-bold rounded-md uppercase tracking-wide border shadow-sm ${
            data.status === 'PAID' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-600 border-gray-200'
          }`}>
            {data.status}
          </div>
        </div>
      </header>

      {/* Bill To & Details Section */}
      <section className="flex justify-between mb-10 bg-gray-50/50 p-6 rounded-xl border border-gray-100">
        <div className="w-[48%]">
          <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold block mb-2 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-gray-400"></span> Billed To
          </span>
          <h3 className="text-lg font-bold text-gray-900 mb-1">{data.clientName}</h3>
          {data.clientCompany && <div className="text-sm font-medium text-gray-700">{data.clientCompany}</div>}
          <div className="text-[13px] text-gray-600 leading-snug mt-1">
            {data.clientAddress}<br />
            {data.clientCity}
          </div>
        </div>

        <div className="w-[48%] flex flex-col justify-center">
           <div className="space-y-2">
             <div className="flex justify-between items-center border-b border-gray-200 pb-1 border-dashed">
               <span className="text-gray-500 font-medium uppercase text-[10px] tracking-wider">Issued Date</span>
               <span className="font-bold text-gray-900 text-sm">{data.issuedDate}</span>
             </div>
             <div className="flex justify-between items-center border-b border-gray-200 pb-1 border-dashed">
               <span className="text-gray-500 font-medium uppercase text-[10px] tracking-wider">Due Date</span>
               <span className="font-bold text-gray-900 text-sm">{data.dueDate}</span>
             </div>
           </div>
        </div>
      </section>

      {/* Table */}
      <div className="mb-8">
        <table className="w-full border-collapse">
          <thead>
            <tr className="rounded-lg overflow-hidden" style={{ backgroundColor: themeColorLight }}>
              <th className="text-left p-4 text-[11px] uppercase tracking-wider font-bold w-1/2 rounded-l-lg" style={{ color: themeColor }}>Description</th>
              <th className="text-center p-4 text-[11px] uppercase tracking-wider font-bold" style={{ color: themeColor }}>Qty</th>
              <th className="text-right p-4 text-[11px] uppercase tracking-wider font-bold" style={{ color: themeColor }}>Price</th>
              <th className="text-right p-4 text-[11px] uppercase tracking-wider font-bold rounded-r-lg" style={{ color: themeColor }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item, index) => (
              <tr key={item.id} className="border-b border-gray-100 last:border-0 group">
                <td className="p-4 text-[13px] text-gray-800 align-top group-hover:bg-gray-50 transition-colors">
                  <span className="font-bold block text-gray-900 text-sm">{item.description}</span>
                  {item.subDescription && (
                    <span className="text-[11px] text-gray-500 mt-1 block italic">{item.subDescription}</span>
                  )}
                </td>
                <td className="p-4 text-[13px] text-gray-700 align-top text-center font-medium group-hover:bg-gray-50 transition-colors pt-5">{item.quantity}</td>
                <td className="p-4 text-[13px] text-gray-700 align-top text-right font-medium group-hover:bg-gray-50 transition-colors pt-5">{formatCurrency(item.price)}</td>
                <td className="p-4 text-[13px] text-gray-900 align-top text-right font-bold group-hover:bg-gray-50 transition-colors pt-5">{formatCurrency(item.amount)}</td>
              </tr>
            ))}
             {/* Minimum height spacer */}
            {data.items.length < 5 && (
               <tr><td colSpan={4} className="h-[50px]"></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Summary Section */}
      <div className="flex justify-end mb-12">
        <div className="w-[320px] bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between mb-3 text-[13px]">
            <span className="text-gray-500 font-medium">Subtotal</span>
            <span className="font-bold text-gray-700">{formatCurrency(total)}</span>
          </div>
           {/* Line */}
           <div className="border-t border-dashed border-gray-200 my-3"></div>
           
          <div className="flex justify-between items-end">
            <span className="text-sm font-bold text-gray-800 uppercase pb-1">Total Due</span>
            <span className="text-2xl font-black leading-none" style={{ color: themeColor }}>
               <span className="text-[10px] text-gray-400 font-normal align-top mr-1 block text-right mb-1">IDR</span>
               {formatCurrency(total)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Grid */}
      <footer className="mt-auto grid grid-cols-[1.5fr_1fr] gap-12 pt-6 border-t-2 border-gray-100 relative">
        <div>
           <div className="flex items-start gap-4 mb-6">
              <div className="p-4 rounded-lg bg-gray-50 border border-gray-200 w-full">
                  <div className="flex items-center gap-2 mb-3">
                     <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold" style={{ backgroundColor: themeColor }}>$</div>
                     <span className="text-[11px] uppercase font-bold text-gray-600 tracking-wider">Payment Method</span>
                  </div>
                  <div className="font-bold text-sm text-gray-900">{data.bankName}</div>
                  <div className="font-mono text-sm text-gray-700 mt-1 tracking-wide">{data.bankAccountNumber}</div>
                  <div className="text-xs text-gray-500 mt-1">A/N {data.bankAccountName}</div>
              </div>
           </div>
           
           <div className="text-[10px] text-gray-400 leading-relaxed">
              <strong className="text-gray-600 uppercase block mb-1">Terms & Conditions</strong>
              <div className="whitespace-pre-line">{data.notes}</div>
           </div>
        </div>

        <div className="flex flex-col items-center justify-end text-center pb-2">
           <img 
              src={QR_CODE_URL} 
              alt="QR Signature" 
              className="w-[90px] h-[90px] mb-3 opacity-90 border p-1 rounded bg-white"
            />
            <div className="w-full border-b border-gray-400 pb-1 mb-2"></div>
            <div className="text-[12px] font-bold text-gray-900 uppercase tracking-wider">Admin Finance</div>
            <div className="text-[9px] text-gray-400 uppercase tracking-widest mt-1">Authorized Signature</div>
        </div>
      </footer>
      
      </div>
      
      {/* Bottom Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-3 z-20" style={{ backgroundColor: themeColor }}></div>
    </div>
  );
};

export default InvoicePreview;