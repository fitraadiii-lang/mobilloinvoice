import React, { useState, useEffect } from 'react';
import InvoiceEditor from './components/InvoiceEditor';
import InvoicePreview from './components/InvoicePreview';
import { INITIAL_INVOICE } from './constants';
import { InvoiceData } from './types';
import { Download, LayoutTemplate, MessageCircle, Mail, Loader2, FileCode } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const LOGO_STORAGE_KEY = 'mobillo_company_logo_v1';

const App: React.FC = () => {
  // Initialize state function to check localStorage first
  const [data, setData] = useState<InvoiceData>(() => {
    try {
      const savedData = localStorage.getItem('mobillo_invoice_data');
      if (savedData) {
        const parsed = JSON.parse(savedData);
        // Merge with INITIAL_INVOICE to ensure all keys exist even if older version
        return {
          ...INITIAL_INVOICE,
          ...parsed
        };
      }

      // Fallback for older version that only saved logo
      const savedLogo = localStorage.getItem(LOGO_STORAGE_KEY);
      if (savedLogo) {
        return {
          ...INITIAL_INVOICE,
          companyLogo: savedLogo
        };
      }
    } catch (e) {
      console.warn("Error loading data from storage", e);
    }
    return INITIAL_INVOICE;
  });

  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [isGenerating, setIsGenerating] = useState(false);

  // Effect to save entire data to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('mobillo_invoice_data', JSON.stringify(data));
      // Also keep saving logo to the separate key for backward compatibility/redundancy
      if (data.companyLogo) {
        localStorage.setItem(LOGO_STORAGE_KEY, data.companyLogo);
      } else {
        localStorage.removeItem(LOGO_STORAGE_KEY);
      }
    } catch (e) {
      console.warn("Storage quota limit reached. Data may not be fully saved.");
    }
  }, [data]);

  const handleDownloadHTML = async () => {
    // Pastikan kita berada di tab Preview agar elemen ada di DOM
    if (activeTab !== 'preview') {
      setActiveTab('preview');
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    try {
      const sourceElement = document.getElementById('invoice-preview-content');
      if (!sourceElement) throw new Error("Elemen invoice tidak ditemukan");

      // Ambil HTML dari komponen invoice
      const invoiceHtml = sourceElement.outerHTML;

      // Buat struktur file HTML lengkap dengan Tailwind CSS via CDN
      const fullHtml = `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${data.invoiceNumber}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Inter', sans-serif;
      background-color: #f3f4f6;
      display: flex;
      justify-content: center;
      padding: 40px 20px;
      min-height: 100vh;
    }
    /* Pastikan tampilan cetak bersih */
    @media print {
      body {
        background-color: white;
        padding: 0;
      }
      #invoice-preview-content {
        box-shadow: none;
        margin: 0;
        width: 100%;
      }
    }
  </style>
</head>
<body>
  ${invoiceHtml}
</body>
</html>`;

      // Buat Blob dan Link Download
      const blob = new Blob([fullHtml], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${data.invoiceNumber}.html`; // Penamaan file sesuai request
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error("Gagal menyimpan HTML:", error);
      alert("Maaf, terjadi kesalahan saat menyimpan HTML.");
    }
  };

  const handleDownloadPDF = async () => {
    setIsGenerating(true);
    
    // Pastikan kita berada di tab Preview agar elemen ada di DOM
    if (activeTab !== 'preview') {
      setActiveTab('preview');
      // Tunggu sebentar agar render selesai
      await new Promise(resolve => setTimeout(resolve, 500));
    } else {
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    try {
      const sourceElement = document.getElementById('invoice-preview-content');
      if (!sourceElement) throw new Error("Elemen invoice tidak ditemukan");

      // TEKNIK CLONING:
      // Kita duplikasi elemen invoice agar bisa dimanipulasi tanpa merusak tampilan layar
      const clone = sourceElement.cloneNode(true) as HTMLElement;

      // Hapus class yang bisa mengganggu layout saat capture
      clone.classList.remove('shadow-2xl', 'mx-auto', 'my-8');
      clone.style.margin = '0';
      clone.style.boxShadow = 'none';
      clone.style.transform = 'none'; // Reset transform jika ada

      // Buat container sementara yang tidak terlihat di layar tapi memiliki ukuran A4 penuh
      const container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.top = '-10000px'; // Sembunyikan jauh di atas
      container.style.left = '0';
      container.style.zIndex = '-1000';
      container.style.width = '210mm'; // Paksa lebar A4
      container.style.height = 'auto'; // Biarkan tinggi menyesuaikan
      
      // Masukkan clone ke container
      container.appendChild(clone);
      document.body.appendChild(container);

      // Capture dengan html2canvas pada elemen CLONE
      // OPTIMASI UKURAN FILE:
      // 1. Scale diturunkan ke 2 (cukup untuk cetak standar, jauh lebih kecil dari 3)
      // 2. Format akan diubah ke JPEG nanti
      const canvas = await html2canvas(clone, {
        scale: 2, 
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff', // Penting agar JPEG tidak hitam backgroundnya
        windowWidth: 794, // Lebar A4 dalam pixel (96 DPI)
      });

      // Bersihkan container sementara
      document.body.removeChild(container);

      // Konversi ke JPEG dengan kompresi 0.8 (80% Quality)
      // Ini akan mengurangi ukuran file secara signifikan dibanding PNG
      const imgData = canvas.toDataURL('image/jpeg', 0.8);
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = 210;
      const pdfHeight = 297;
      
      const imgProps = pdf.getImageProperties(imgData);
      
      // Hitung rasio untuk memastikan konten muat dalam satu halaman A4
      // Kita ambil rasio terkecil antara lebar dan tinggi agar tidak ada yang terpotong
      const widthRatio = pdfWidth / imgProps.width;
      const heightRatio = pdfHeight / imgProps.height;
      const ratio = Math.min(widthRatio, heightRatio);
      
      const finalWidth = imgProps.width * ratio;
      const finalHeight = imgProps.height * ratio;

      // Pusatkan konten secara horizontal jika perlu (biasanya widthRatio yang dipakai jadi full width)
      const x = (pdfWidth - finalWidth) / 2;
      const y = 0; // Mulai dari atas

      // Gunakan format JPEG di PDF
      pdf.addImage(imgData, 'JPEG', x, y, finalWidth, finalHeight);

      // Simpan File
      // Ubah penamaan file hanya menjadi nomor invoice saja
      const filename = `${data.invoiceNumber}.pdf`;
      pdf.save(filename);

    } catch (error) {
      console.error("Gagal membuat PDF:", error);
      alert("Maaf, terjadi kesalahan saat membuat PDF.");
    } finally {
      setIsGenerating(false);
    }
  };

  const calculateTotal = () => {
    return data.items.reduce((acc, item) => acc + (item.amount || 0), 0);
  };

  const handleWhatsApp = () => {
    const total = calculateTotal();
    const formattedTotal = new Intl.NumberFormat('id-ID').format(total);
    
    const text = `Halo Saya Admin Finance Mobillo, Berikut adalah lampiran Invoice #${data.invoiceNumber}. *Total: IDR ${formattedTotal}* (Mohon cek lampiran PDF)`;
    
    const encodedText = encodeURIComponent(text);
    const whatsappUrl = `https://wa.me/6283838535153?text=${encodedText}`;
    
    alert("⚠️ INFO PENTING WHATSAPP ⚠️\n\nKarena kebijakan keamanan WhatsApp, website TIDAK BOLEH melampirkan file PDF secara otomatis.\n\nLangkah selanjutnya:\n1. WhatsApp akan terbuka dengan pesan pengantar.\n2. Silakan klik tombol 'Lampirkan' (Attach) di WhatsApp.\n3. Pilih file PDF Invoice yang baru saja Anda download.");
    
    window.open(whatsappUrl, '_blank');
  };

  const handleGmail = () => {
    const total = calculateTotal();
    const formattedTotal = new Intl.NumberFormat('id-ID').format(total);

    const subject = `Invoice #${data.invoiceNumber} - ${data.clientName}`;
    const body = `Halo Saya Admin Finance Mobillo,\n\nBerikut adalah lampiran Invoice #${data.invoiceNumber}.\n\nTotal: IDR ${formattedTotal}\nJatuh Tempo: ${data.dueDate}\n\n(Mohon cek lampiran PDF)\n\nTerima kasih.`;
    
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    window.open(gmailUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-neutral-100 flex flex-col h-screen overflow-hidden print:h-auto print:overflow-visible print:block print:bg-white">
      {/* Navigation Bar - Hidden on print */}
      <nav className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 shrink-0 z-50 print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shrink-0">
            <LayoutTemplate className="w-5 h-5" />
          </div>
          <h1 className="font-bold text-gray-800 text-lg tracking-tight hidden sm:block">Mobillo <span className="text-blue-600">Manager</span></h1>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Tombol WhatsApp */}
          <button 
            onClick={handleWhatsApp}
            className="flex items-center gap-2 px-3 py-2 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg shadow-sm transition-all active:scale-95 text-sm"
            title="Kirim ke WhatsApp (Download PDF dulu)"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="hidden md:inline">WhatsApp</span>
          </button>

          {/* Tombol Gmail */}
          <button 
            onClick={handleGmail}
            className="flex items-center gap-2 px-3 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg shadow-sm transition-all active:scale-95 text-sm"
            title="Kirim via Gmail (Download PDF dulu)"
          >
            <Mail className="w-4 h-4" />
            <span className="hidden md:inline">Gmail</span>
          </button>

          <div className="w-px h-6 bg-gray-300 mx-1 hidden sm:block"></div>

          {/* Tombol Save HTML */}
          <button 
            onClick={handleDownloadHTML}
            className="flex items-center gap-2 px-3 py-2 bg-gray-700 hover:bg-gray-800 text-white font-medium rounded-lg shadow-sm transition-all active:scale-95 text-sm"
            title="Download sebagai file HTML (Ringan & Tajam)"
          >
            <FileCode className="w-4 h-4" />
            <span className="hidden lg:inline">HTML</span>
          </button>

          {/* Tombol Save PDF */}
          <button 
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className={`flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition-all active:scale-95 text-sm ${isGenerating ? 'opacity-70 cursor-wait' : ''}`}
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">{isGenerating ? 'Creating PDF...' : 'PDF'}</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden relative print:overflow-visible print:h-auto print:block">
        
        {/* Editor Sidebar - Responsive: Hidden on mobile unless active, ALWAYS hidden on print */}
        <div className={`
          absolute inset-0 z-20 bg-white md:relative md:w-[400px] lg:w-[450px] md:block border-r border-gray-200 transition-transform duration-300 print:hidden
          ${activeTab === 'edit' ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <InvoiceEditor data={data} onChange={setData} />
        </div>

        {/* Preview Area - Force visibility and reset positioning during print */}
        <div className={`
          flex-1 bg-neutral-100 overflow-auto flex justify-center p-8 transition-opacity duration-300
          print:p-0 print:m-0 print:overflow-visible print:bg-white print:w-full print:h-auto print:block print:opacity-100 print:static
          ${activeTab === 'preview' ? 'opacity-100 z-20' : 'opacity-0 md:opacity-100 z-10'}
          md:relative md:opacity-100 md:z-0
        `}>
          {/* Scaling container - disabled on print */}
          <div className="scale-[0.6] sm:scale-[0.7] md:scale-[0.65] lg:scale-[0.8] xl:scale-[0.9] 2xl:scale-100 origin-top transition-transform duration-300 ease-out print:scale-100 print:transform-none print:w-full print:h-auto">
            <InvoicePreview data={data} />
          </div>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 bg-white rounded-full shadow-xl border border-gray-200 p-1 flex gap-1 z-50 print:hidden">
        <button 
          onClick={() => setActiveTab('edit')}
          className={`px-6 py-2.5 rounded-full text-sm font-bold transition-colors ${activeTab === 'edit' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          Editor
        </button>
        <button 
          onClick={() => setActiveTab('preview')}
          className={`px-6 py-2.5 rounded-full text-sm font-bold transition-colors ${activeTab === 'preview' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          Preview
        </button>
      </div>
    </div>
  );
};

export default App;