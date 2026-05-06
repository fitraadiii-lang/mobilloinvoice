import React from 'react';
import { InvoiceData, InvoiceItem } from '../types';
import { Plus, Trash2, Calendar, User, FileText, CreditCard, Upload, Palette, RefreshCw } from 'lucide-react';

interface InvoiceEditorProps {
  data: InvoiceData;
  onChange: (data: InvoiceData) => void;
}

const InvoiceEditor: React.FC<InvoiceEditorProps> = ({ data, onChange }) => {
  const handleChange = (field: keyof InvoiceData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const handleNewInvoice = () => {
    if (!window.confirm("Buat invoice baru? Data klien dan item saat ini akan dikosongkan.")) return;

    // Increment Invoice Number (e.g., INV000430 -> INV000431)
    let nextInvoiceNumber = data.invoiceNumber;
    const match = data.invoiceNumber.match(/^(.*?)(\d+)$/);
    if (match) {
      const prefix = match[1];
      const numberPart = match[2];
      const nextNumber = parseInt(numberPart, 10) + 1;
      nextInvoiceNumber = prefix + nextNumber.toString().padStart(numberPart.length, '0');
    }

    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const todayDate = `${yyyy}-${mm}-${dd}`;

    onChange({
      ...data,
      invoiceNumber: nextInvoiceNumber,
      status: "UNPAID",
      issuedDate: todayDate,
      dueDate: todayDate,
      clientName: "",
      clientCompany: "",
      clientAddress: "",
      clientCity: "",
      items: [
        {
          id: Date.now().toString(),
          description: "",
          subDescription: "",
          quantity: "1",
          price: 0,
          amount: 0
        }
      ]
    });
  };

  // Helper to extract number from string (e.g., "2 Days" -> 2)
  const parseQuantity = (qty: string): number => {
    const match = qty.match(/(\d+(\.\d+)?)/);
    return match ? parseFloat(match[0]) : 1;
  };

  const handleItemChange = (id: string, field: keyof InvoiceItem, value: any) => {
    const newItems = data.items.map(item => {
      if (item.id !== id) return item;

      const updatedItem = { ...item, [field]: value };

      // Automatic Calculation Logic
      if (field === 'quantity' || field === 'price') {
        const qtyNum = parseQuantity(field === 'quantity' ? value : item.quantity);
        const priceNum = field === 'price' ? Number(value) : item.price;
        updatedItem.amount = qtyNum * priceNum;
      }
      
      return updatedItem;
    });
    onChange({ ...data, items: newItems });
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      description: "New Service",
      subDescription: "Detail info",
      quantity: "1",
      price: 0,
      amount: 0
    };
    onChange({ ...data, items: [...data.items, newItem] });
  };

  const removeItem = (id: string) => {
    onChange({ ...data, items: data.items.filter(item => item.id !== id) });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          // Canvas for resizing
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Max dimensions for logo storage (optimized to prevent quota exceeded errors)
          const MAX_WIDTH = 400;
          const MAX_HEIGHT = 200;

          // Maintain aspect ratio
          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Convert to PNG to preserve transparency, but at a much smaller resolution
            const dataUrl = canvas.toDataURL('image/png');
            handleChange('companyLogo', dataUrl);
          }
        };
        
        if (typeof event.target?.result === 'string') {
          img.src = event.target.result;
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    handleChange('companyLogo', '');
  };

  const handleLogoUploadClick = () => {
    // Reset file input value to allow re-uploading the same file if needed
    const fileInput = document.getElementById('logo-upload-input') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
      fileInput.click();
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 bg-white border-r border-gray-200 custom-scrollbar">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          Edit Details
        </h2>
        <button 
          onClick={handleNewInvoice}
          className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 font-medium text-xs rounded-md transition border border-blue-100 shadow-sm"
          title="Buat invoice baru dengan urutan nomor selanjutnya"
        >
          <RefreshCw className="w-3 h-3" />
          Buat Baru (+1)
        </button>
      </div>

      {/* Company Branding */}
      <section className="mb-8 space-y-4">
        <h3 className="text-sm uppercase tracking-wider text-gray-500 font-semibold border-b pb-2 mb-4">Company Branding</h3>
        
        {/* Logo Upload */}
        <div className="space-y-3">
           <label className="block text-xs font-medium text-gray-700 mb-1">Company Logo</label>
           <div className="flex items-start gap-4">
             {data.companyLogo ? (
               <div className="relative group shrink-0">
                 <img src={data.companyLogo} alt="Logo" className="w-20 h-20 object-contain border rounded bg-gray-50" />
                 <button 
                   onClick={removeLogo}
                   className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition shadow-sm"
                 >
                   <Trash2 className="w-3 h-3" />
                 </button>
               </div>
             ) : (
               <div className="w-20 h-20 bg-gray-100 border border-dashed border-gray-300 rounded flex items-center justify-center text-gray-400 shrink-0">
                 <span className="text-[10px]">No Logo</span>
               </div>
             )}
             
             <div className="flex-1">
               <button 
                 onClick={handleLogoUploadClick}
                 className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition shadow-sm w-full justify-center sm:w-auto"
               >
                 <Upload className="w-4 h-4" />
                 Upload Logo
               </button>
               <input 
                 id="logo-upload-input"
                 type="file" 
                 className="hidden" 
                 accept="image/*" 
                 onChange={handleLogoUpload} 
               />
               <p className="text-[10px] text-gray-500 mt-2">
                 Recommended: PNG or JPG, clear background. Auto-resized.
               </p>
             </div>
           </div>
        </div>

        {/* Theme Color Picker */}
        <div className="pt-2">
           <label className="block text-xs font-medium text-gray-700 mb-1">Theme Color</label>
           <div className="flex items-center gap-3">
             <div className="relative overflow-hidden w-10 h-10 rounded-full border border-gray-200 shadow-sm shrink-0">
               <input 
                  type="color" 
                  value={data.themeColor} 
                  onChange={(e) => handleChange('themeColor', e.target.value)}
                  className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer p-0 border-0"
               />
             </div>
             <div className="text-xs text-gray-500">
                Click the circle to pick a color from your logo.
             </div>
           </div>
        </div>
      </section>

      {/* Invoice Meta */}
      <section className="mb-8 space-y-4">
        <h3 className="text-sm uppercase tracking-wider text-gray-500 font-semibold border-b pb-2 mb-4">Invoice Info</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Invoice Number</label>
            <input 
              type="text" 
              value={data.invoiceNumber}
              onChange={(e) => handleChange('invoiceNumber', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
            <select 
              value={data.status}
              onChange={(e) => handleChange('status', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="UNPAID">UNPAID</option>
              <option value="PAID">PAID</option>
              <option value="PENDING">PENDING</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Issued Date</label>
            <div className="relative">
              <Calendar className="w-4 h-4 absolute left-2 top-2.5 text-gray-400" />
              <input 
                type="text" 
                value={data.issuedDate}
                onChange={(e) => handleChange('issuedDate', e.target.value)}
                className="w-full pl-8 p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ex: Feb 11, 2026"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Due Date</label>
            <div className="relative">
              <Calendar className="w-4 h-4 absolute left-2 top-2.5 text-gray-400" />
              <input 
                type="text" 
                value={data.dueDate}
                onChange={(e) => handleChange('dueDate', e.target.value)}
                className="w-full pl-8 p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ex: Feb 12, 2026"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Client Info */}
      <section className="mb-8 space-y-4">
        <h3 className="text-sm uppercase tracking-wider text-gray-500 font-semibold border-b pb-2 mb-4 flex items-center gap-2">
           <User className="w-4 h-4" /> Client Details
        </h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Client / Company Name</label>
            <input 
              type="text" 
              value={data.clientName}
              onChange={(e) => handleChange('clientName', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Address Line 1</label>
            <input 
              type="text" 
              value={data.clientAddress}
              onChange={(e) => handleChange('clientAddress', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Address Line 2 / City</label>
            <input 
              type="text" 
              value={data.clientCity}
              onChange={(e) => handleChange('clientCity', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>
      </section>

      {/* Items */}
      <section className="mb-8">
        <div className="flex justify-between items-center border-b pb-2 mb-4">
          <h3 className="text-sm uppercase tracking-wider text-gray-500 font-semibold">Items</h3>
          <button 
            onClick={addItem}
            className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 transition"
          >
            <Plus className="w-3 h-3" /> Add Item
          </button>
        </div>
        
        <div className="space-y-4">
          {data.items.map((item, index) => (
            <div key={item.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 relative group">
              <button 
                onClick={() => removeItem(item.id)}
                className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition p-1"
                title="Remove item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              
              <div className="grid grid-cols-1 gap-3">
                <input 
                  type="text" 
                  value={item.description}
                  onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                  placeholder="Item Name"
                  className="w-full p-1.5 bg-white border border-gray-300 rounded text-sm font-medium focus:ring-1 focus:ring-blue-500 outline-none"
                />
                <input 
                  type="text" 
                  value={item.subDescription}
                  onChange={(e) => handleItemChange(item.id, 'subDescription', e.target.value)}
                  placeholder="Description / Subtitle"
                  className="w-full p-1.5 bg-white border border-gray-300 rounded text-xs text-gray-600 focus:ring-1 focus:ring-blue-500 outline-none"
                />
                
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Qty</label>
                    <input 
                      type="text" 
                      value={item.quantity}
                      onChange={(e) => handleItemChange(item.id, 'quantity', e.target.value)}
                      placeholder="e.g 2 Days"
                      className="w-full p-1.5 bg-white border border-gray-300 rounded text-sm text-center focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Price</label>
                    <input 
                      type="number" 
                      value={item.price}
                      onChange={(e) => handleItemChange(item.id, 'price', Number(e.target.value))}
                      className="w-full p-1.5 bg-white border border-gray-300 rounded text-sm text-right focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Total (Edit)</label>
                    <input 
                      type="number" 
                      value={item.amount}
                      onChange={(e) => handleItemChange(item.id, 'amount', Number(e.target.value))}
                      className="w-full p-1.5 bg-blue-50 border border-blue-200 rounded text-sm text-right font-semibold text-blue-900 focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Payment Info */}
      <section className="mb-8 space-y-4">
        <h3 className="text-sm uppercase tracking-wider text-gray-500 font-semibold border-b pb-2 mb-4 flex items-center gap-2">
           <CreditCard className="w-4 h-4" /> Payment Details
        </h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Bank Name</label>
            <input 
              type="text" 
              value={data.bankName}
              onChange={(e) => handleChange('bankName', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
             <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Account Number</label>
              <input 
                type="text" 
                value={data.bankAccountNumber}
                onChange={(e) => handleChange('bankAccountNumber', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Account Holder</label>
              <input 
                type="text" 
                value={data.bankAccountName}
                onChange={(e) => handleChange('bankAccountName', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
        </div>
      </section>
      
      {/* Notes */}
      <section>
        <h3 className="text-sm uppercase tracking-wider text-gray-500 font-semibold border-b pb-2 mb-4">Terms & Notes</h3>
        <textarea 
          value={data.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          rows={6}
          className="w-full p-3 border border-gray-300 rounded text-xs leading-relaxed focus:ring-2 focus:ring-blue-500 outline-none resize-none"
        ></textarea>
      </section>

      <div className="h-20"></div> {/* Spacer for bottom scroll */}
    </div>
  );
};

export default InvoiceEditor;