import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  Share2, 
  Smartphone, 
  User, 
  Phone, 
  MapPin, 
  AlertCircle, 
  DollarSign,
  CheckCircle2,
  Clock,
  MessageSquare,
  Trash2,
  Edit2,
  Save,
  X,
  Plus,
  ExternalLink,
  Image as ImageIcon,
  Cake
} from 'lucide-react';
import { format, isSameDay, parseISO } from 'date-fns';
import { QRCodeSVG } from 'qrcode.react';
import Barcode from 'react-barcode';
import { useReactToPrint } from 'react-to-print';
import { generateBillPDF, numberToWords } from '../utils/pdfGenerator';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ConfirmModal from '../components/ConfirmModal';
import { api } from '../services/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const getOrdinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

export default function BillDetail() {
  const { billId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [bill, setBill] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [settings, setSettings] = useState<any>({
    shopName: 'D mobiles',
    tagline: 'All Brand Mobiles Sale & Service',
    address: '#7, Kannamangalam Kootroad, Vellore Main Road, Arcot - 632 503',
    contact: '97907 77248',
    gstin: '33OLNPS8151N1ZZ',
    logoUrl: '',
    footerNote: 'Thank You - Visit Again'
  });
  const printRef = useRef<HTMLDivElement>(null);
  const barcodeRef = useRef<HTMLDivElement>(null);
  const sidebarBarcodeRef = useRef<HTMLDivElement>(null);
  const qrCodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchBillDetails = async () => {
      if (!billId) return;
      try {
        const data = await api.bills.get(billId);
        if (data) {
          setBill(data);
          setEditData(data);
          
          const searchParams = new URLSearchParams(location.search);
          if (searchParams.get('edit') === 'true') {
            setIsEditing(true);
          }
        } else {
          navigate('/bills');
        }
      } catch (error) {
        console.error("Bill fetch error:", error);
      }
    };

    const fetchSettings = async () => {
      try {
        const data = await api.settings.get();
        if (data && Object.keys(data).length > 0) {
          setSettings({
            shopName: data.businessName || 'D mobiles',
            tagline: data.tagline || 'All Brand Mobiles Sale & Service',
            address: data.address || '',
            contact: data.phone || '',
            gstin: data.gstin || '',
            logoUrl: data.logoUrl || '',
            footerNote: data.footerText || 'Thank You - Visit Again'
          });
        }
      } catch (error) {
        console.error("Settings fetch error:", error);
      }
    };

    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchBillDetails(), fetchSettings()]);
      setLoading(false);
    };

    loadData();
  }, [billId, navigate, location.search]);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: bill ? `Bill_${bill.billId}` : 'Bill',
  });

  const handleDownloadPDF = async () => {
    if (!bill) return;
    
    let barcodeImg: string | undefined;
    let qrCodeImg: string | undefined;

    // Capture Barcode
    if (barcodeRef.current) {
      const svg = barcodeRef.current.querySelector('svg');
      if (svg) {
        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        await new Promise((resolve) => {
          img.onload = () => {
            canvas.width = img.width * 4;
            canvas.height = img.height * 4;
            if (ctx) {
              ctx.fillStyle = 'white';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              barcodeImg = canvas.toDataURL('image/png');
            }
            resolve(null);
          };
          img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
        });
      }
    }

    // Capture QR Code
    if (qrCodeRef.current) {
      const svg = qrCodeRef.current.querySelector('svg');
      if (svg) {
        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        await new Promise((resolve) => {
          img.onload = () => {
            canvas.width = img.width * 4;
            canvas.height = img.height * 4;
            if (ctx) {
              ctx.fillStyle = 'white';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              qrCodeImg = canvas.toDataURL('image/png');
            }
            resolve(null);
          };
          img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
        });
      }
    }

    generateBillPDF(bill, barcodeImg, qrCodeImg, settings);
  };

  const handleDownloadBarcode = () => {
    const targetRef = sidebarBarcodeRef.current || barcodeRef.current;
    if (!targetRef) return;
    const img = targetRef.querySelector('img');
    if (!img) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    const scale = 4;
    canvas.width = img.naturalWidth * scale;
    canvas.height = img.naturalHeight * scale;
    if (ctx) {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pngUrl = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `Barcode_${bill.barcodeId || bill.billId}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  const handleUpdate = async () => {
    if (!billId) return;
    
    const totalAmount = editData.billType === 'Service' 
      ? Number(editData.repairCharge) 
      : (Number(editData.quantity) * Number(editData.unitPrice));

    const pendingAmount = Math.max(0, totalAmount - Number(editData.paidAmount));
    const status = Number(editData.paidAmount) >= totalAmount ? 'Paid' : (Number(editData.paidAmount) > 0 ? 'Partially Paid' : 'Pending');
    
    const updatedData = {
      ...editData,
      totalAmount,
      pendingAmount,
      status,
    };

    try {
      await api.bills.update(billId, updatedData);
      setBill(updatedData);
      setIsEditing(false);
      setToast({ message: 'Bill updated successfully!', type: 'success' });
      setTimeout(() => setToast(null), 3000);
    } catch (error) {
       alert(error instanceof Error ? error.message : "Update failed");
    }
  };

  const handleSendSMS = () => {
    const message = `Your mobile repair (${bill.mobileBrand} ${bill.mobileModel}) is completed. Please collect from Shop Pro. Bill ID: ${bill.billId}. Total: Rs.${bill.repairCharge}. Pending: Rs.${bill.pendingAmount}.`;
    setToast({ message: `SMS Sent to ${bill.phoneNumber}`, type: 'success' });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSendBirthdayWish = () => {
    const cleanPhone = bill.phoneNumber.replace(/\D/g, '');
    const fullPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const message = encodeURIComponent(`Happy Birthday ${bill.customerName}! 🎂✨ We wish you a wonderful year ahead. From D mobiles.`);
    window.open(`https://wa.me/${fullPhone}?text=${message}`, '_blank');
  };

  const isBirthdayToday = bill?.dob && format(new Date(), 'MM-dd') === bill.dob.slice(5);

  const handleDelete = async () => {
    setIsConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!billId || !bill) return;
    try {
      await api.bills.delete(bill.id);
      navigate('/bills');
    } catch (error) {
       alert(error instanceof Error ? error.message : "Delete failed");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  const scanUrl = `${window.location.origin}/scan/${bill.id}`;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link to="/bills" className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-all">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-slate-900">Bill Details</h1>
              {bill.visitCount > 1 && (
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest rounded-full border border-emerald-200">
                  Returning Customer ({getOrdinal(bill.visitCount)} Bill)
                </span>
              )}
            </div>
            <p className="text-slate-500">View and manage repair bill #{bill.billId}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={handlePrint} className="btn btn-secondary gap-2">
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button 
            onClick={handleDownloadPDF} 
            className="flex items-center gap-3 px-6 py-3 bg-emerald-600 text-white rounded-[1.2rem] font-black uppercase tracking-widest text-xs hover:bg-emerald-700 hover:scale-105 transition-all shadow-xl shadow-emerald-500/20 italic"
          >
            <Download className="w-5 h-5" />
            Download PDF
          </button>
          <button 
            onClick={handleSendSMS} 
            disabled={bill.repairStatus !== 'Completed'}
            className={cn(
              "btn gap-2",
              bill.repairStatus === 'Completed' ? "btn-primary" : "bg-slate-200 text-slate-400 cursor-not-allowed"
            )}
          >
            <MessageSquare className="w-4 h-4" />
            Send SMS
          </button>
          {bill.dob && (
            <button 
              onClick={handleSendBirthdayWish}
              className={cn(
                "btn gap-2",
                isBirthdayToday ? "bg-pink-600 text-white hover:bg-pink-700" : "btn-secondary"
              )}
            >
              <Cake className="w-4 h-4" />
              {isBirthdayToday ? 'Wish Birthday!' : 'Send Birthday Wish'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Bill Card for Display/Print */}
          <div className="bg-white shadow-2xl relative overflow-hidden print:shadow-none" ref={printRef} style={{ minHeight: '297mm' }}>
            {/* Dot Matrix Holes */}
            <div className="absolute left-0 top-0 bottom-0 w-8 flex flex-col justify-around items-center py-4 pointer-events-none border-r border-slate-100 bg-slate-50/50 print:bg-transparent">
              {Array.from({ length: 30 }).map((_, i) => (
                <div key={i} className="w-3 h-3 rounded-full border border-slate-200 bg-white" />
              ))}
            </div>
            <div className="absolute right-0 top-0 bottom-0 w-8 flex flex-col justify-around items-center py-4 pointer-events-none border-l border-slate-100 bg-slate-50/50 print:bg-transparent">
              {Array.from({ length: 30 }).map((_, i) => (
                <div key={i} className="w-3 h-3 rounded-full border border-slate-200 bg-white" />
              ))}
            </div>

            <div className="px-12 py-10 space-y-6 relative z-10">
              {/* Header Section */}
              <div className="border-2 border-slate-900 rounded-sm overflow-hidden">
                <div className="bg-white text-slate-900 py-6 px-4 flex justify-between items-center border-b-2 border-slate-900">
                  {settings.logoUrl && (
                    <div className="w-24 h-24 flex items-center justify-center bg-white shrink-0">
                      <img src={settings.logoUrl} alt="Logo" className="max-w-full max-h-full object-contain" />
                    </div>
                  )}
                  <div className="text-center flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest leading-none mb-1">{settings.tagline}</p>
                    <h2 className="text-4xl font-black tracking-tighter italic uppercase">{settings.shopName}</h2>
                    <p className="text-[10px] font-medium mt-1">{settings.address}</p>
                    <p className="text-[10px] font-bold mt-0.5">Contact: {settings.contact}</p>
                  </div>
                  <div className="text-right text-[10px] font-bold shrink-0">
                    <p>GSTIN : {settings.gstin}</p>
                    <p className="mt-1">ORIGINAL</p>
                  </div>
                </div>

                {/* Customer Details Section */}
                <div className="grid grid-cols-2 divide-x-2 divide-slate-900 border-t-2 border-slate-900 text-[11px]">
                  <div className="p-3 space-y-2">
                    <div className="flex">
                      <span className="w-24 font-bold">Customer Name:</span>
                      <span className="font-semibold">{bill.customerName}</span>
                    </div>
                    <div className="flex">
                      <span className="w-24 font-bold">Billing Address:</span>
                      <span className="flex-1">{bill.address || 'N/A'}</span>
                    </div>
                    {bill.dob && (
                      <div className="flex">
                        <span className="w-24 font-bold">Date of Birth:</span>
                        <span>{format(parseISO(bill.dob), 'dd/MM/yyyy')}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 space-y-2">
                    <div className="flex">
                      <span className="w-24 font-bold">Bill No:</span>
                      <span className="font-bold text-red-600">#{bill.billId}</span>
                    </div>
                    <div className="flex">
                      <span className="w-24 font-bold">Date:</span>
                      <span>{format(new Date(bill.createdAt), 'dd/MM/yyyy')}</span>
                    </div>
                    <div className="flex">
                      <span className="w-24 font-bold">Contact No:</span>
                      <span>{bill.phoneNumber}</span>
                    </div>
                  </div>
                </div>

                {/* Items Table */}
                <div className="border-t-2 border-red-600">
                  <table className="w-full text-[10px] border-collapse">
                    <thead>
                      <tr className="border-b-2 border-red-600 bg-red-50">
                        <th className="border-r-2 border-red-600 p-1 w-8 text-center">S.No</th>
                        <th className="border-r-2 border-red-600 p-1 w-20">Item Code</th>
                        <th className="border-r-2 border-red-600 p-1">Description</th>
                        <th className="border-r-2 border-red-600 p-1 w-20 text-right">Unit Price</th>
                        <th className="border-r-2 border-red-600 p-1 w-10 text-center">Qty</th>
                        <th className="border-r-2 border-red-600 p-1 w-20 text-right">Total</th>
                        <th className="border-r-2 border-red-600 p-1 w-20 text-right">GST</th>
                        <th className="p-1 w-24 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-red-100">
                      <tr className="h-64 align-top">
                        <td className="border-r-2 border-red-600 p-2 text-center">1</td>
                        <td className="border-r-2 border-red-600 p-2">{bill.billType === 'Sales' ? 'PROD-001' : 'SERV-001'}</td>
                        <td className="border-r-2 border-red-600 p-2">
                          <p className="font-bold">{bill.billType === 'Sales' ? bill.productName : `${bill.mobileBrand} ${bill.mobileModel}`}</p>
                          <p className="text-[9px] text-slate-500 mt-1">
                            {bill.billType === 'Sales' ? 'Product Sales' : `Fault: ${bill.faultDescription}`}
                          </p>
                        </td>
                        <td className="border-r-2 border-red-600 p-2 text-right">
                          ₹{bill.billType === 'Sales' ? bill.unitPrice : bill.repairCharge}
                        </td>
                        <td className="border-r-2 border-red-600 p-2 text-center">{bill.quantity || 1}</td>
                        <td className="border-r-2 border-red-600 p-2 text-right">
                          ₹{bill.billType === 'Sales' ? (Number(bill.quantity) * Number(bill.unitPrice)) : bill.repairCharge}
                        </td>
                        <td className="border-r-2 border-red-600 p-2 text-right">Included</td>
                        <td className="p-2 text-right font-bold">
                          ₹{bill.billType === 'Sales' ? (Number(bill.quantity) * Number(bill.unitPrice)) : bill.repairCharge}
                        </td>
                      </tr>
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-red-600 font-bold bg-red-50">
                        <td colSpan={5} className="p-2 text-right border-r-2 border-red-600">Total Amount:</td>
                        <td colSpan={3} className="p-2 text-right text-base">
                          ₹{bill.totalAmount}
                        </td>
                      </tr>
                      <tr className="border-t border-red-600 text-[9px]">
                        <td colSpan={5} className="p-2 border-r-2 border-red-600 italic">
                          Rupees: {numberToWords(bill.totalAmount)}
                        </td>
                        <td colSpan={3} className="p-2 text-right">
                          <p>Paid: ₹{bill.paidAmount}</p>
                          <p className="text-red-600">Balance: ₹{bill.pendingAmount}</p>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div className="text-center pt-8">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{settings.footerNote || 'Thank You - Visit Again'}</p>
                <p className="text-[8px] text-slate-300 mt-1">E.&O.E.</p>
              </div>

              <div className="flex justify-center items-center gap-8 pt-4">
                <div ref={barcodeRef} className="bg-white p-2 rounded-sm border border-slate-200">
                  <Barcode 
                    value={bill.barcodeId || bill.billId} 
                    width={1.2} 
                    height={40} 
                    fontSize={10}
                    margin={0}
                    displayValue={true}
                  />
                </div>
                <div ref={qrCodeRef} className="bg-white p-2 rounded-sm border border-slate-200">
                  <QRCodeSVG value={scanUrl} size={60} />
                </div>
              </div>
            </div>
          </div>

          {/* Device Condition Photos Section (INTERNAL REFERENCE) */}
          {bill.deviceImages && (() => {
            const images = typeof bill.deviceImages === 'string' ? JSON.parse(bill.deviceImages) : bill.deviceImages;
            return images.length > 0 && (
              <div className="card p-10 space-y-8 animate-in slide-in-from-bottom-8 duration-700">
                <div className="flex items-center justify-between border-b border-slate-50 pb-6">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter flex items-center gap-3">
                      <ImageIcon className="w-6 h-6 text-emerald-600" />
                      Device Condition Photos
                    </h3>
                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em] mt-1 italic">Internal Reference Media (Not Included in Bill)</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {images.map((img: string, i: number) => (
                    <div key={i} className="aspect-square rounded-[2rem] overflow-hidden border border-slate-100 shadow-xl group relative cursor-zoom-in" onClick={() => window.open(img, '_blank')}>
                       <img 
                        src={img} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                        alt={`Condition ${i+1}`} 
                      />
                      <div className="absolute inset-0 bg-emerald-500/0 group-hover:bg-emerald-500/10 transition-colors"></div>
                      <div className="absolute bottom-4 right-4 p-2 bg-white/90 backdrop-blur shadow-lg rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                        <ExternalLink className="w-4 h-4 text-emerald-600" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-6">
          <div className="card p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-emerald-600" />
              Barcode
            </h3>
              <div className="flex flex-col gap-3">
                <div ref={sidebarBarcodeRef} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-center">
                  <Barcode 
                    value={bill.barcodeId || bill.billId} 
                    width={1.5} 
                    height={50} 
                    fontSize={12}
                    background="transparent"
                    displayValue={false}
                    renderer="img"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={handleDownloadBarcode}
                    className="btn btn-secondary gap-2 text-xs"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                  <button 
                    onClick={() => {
                      const stickerImg = barcodeRef.current?.querySelector('img')?.src || '';
                      const printWindow = window.open('', '_blank', 'width=300,height=300');
                      if (printWindow) {
                        printWindow.document.write(`
                          <html>
                            <head>
                              <title>Print Barcode Sticker</title>
                              <style>
                                body { margin: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: sans-serif; }
                                .barcode-container { transform: scale(1.2); }
                                .bill-id { margin-top: 10px; font-weight: bold; font-size: 14px; letter-spacing: 2px; }
                                .device { font-size: 10px; margin-top: 4px; color: #666; text-transform: uppercase; }
                              </style>
                            </head>
                            <body>
                              <div class="barcode-container">
                                <img src="${stickerImg}" style="width: 200px;" />
                              </div>
                              <div class="device">${bill.mobileBrand} ${bill.mobileModel}</div>
                              <script>
                                window.onload = () => {
                                  window.print();
                                  setTimeout(() => window.close(), 500);
                                };
                              </script>
                            </body>
                          </html>
                        `);
                        printWindow.document.close();
                      }
                    }}
                    className="btn bg-slate-900 text-white hover:bg-slate-800 gap-2 text-xs"
                  >
                    <Printer className="w-4 h-4" />
                    Sticker
                  </button>
                </div>
              </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900">Manage Bill</h3>
              {!isEditing && (
                <button onClick={() => setIsEditing(true)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-600">
                  <Edit2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Customer Name</label>
                    <input 
                      type="text" 
                      className="input" 
                      value={editData.customerName || ''}
                      onChange={(e) => setEditData({...editData, customerName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Phone Number</label>
                    <input 
                      type="text" 
                      className="input" 
                      value={editData.phoneNumber || ''}
                      onChange={(e) => setEditData({...editData, phoneNumber: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase">Address</label>
                  <textarea 
                    className="input min-h-[60px]" 
                    value={editData.address || ''}
                    onChange={(e) => setEditData({...editData, address: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Date of Birth</label>
                    <input 
                      type="date" 
                      className="input" 
                      value={editData.dob ? format(parseISO(editData.dob), 'yyyy-MM-dd') : ''}
                      onChange={(e) => setEditData({...editData, dob: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Bill Type</label>
                    <select 
                      className="input"
                      value={editData.billType || 'Service'}
                      onChange={(e) => setEditData({...editData, billType: e.target.value})}
                    >
                      <option value="Service">Service Bill</option>
                      <option value="Sales">Sales Bill</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center justify-between">
                    Device Images (Up to 6)
                    <span className="text-[10px] lowercase text-slate-400 font-normal">Internal only - not for print</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(() => {
                      const imgs = typeof editData.deviceImages === 'string' ? JSON.parse(editData.deviceImages || '[]') : (editData.deviceImages || []);
                      return imgs.map((img: string, i: number) => (
                        <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-slate-100 group">
                          <img src={img} className="w-full h-full object-cover" alt="Condition" />
                          <button
                            type="button"
                            onClick={() => {
                              const newImgs = imgs.filter((_: any, idx: number) => idx !== i);
                              setEditData({...editData, deviceImages: newImgs});
                            }}
                            className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ));
                    })()}
                    {(typeof editData.deviceImages === 'string' ? JSON.parse(editData.deviceImages || '[]') : (editData.deviceImages || [])).length < 6 && (
                      <label className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 cursor-pointer transition-all">
                        <Plus className="w-4 h-4 text-slate-300" />
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          multiple
                          onChange={(e) => {
                            const files = e.target.files;
                            if (!files) return;
                            const currentImgs = typeof editData.deviceImages === 'string' ? JSON.parse(editData.deviceImages || '[]') : (editData.deviceImages || []);
                            
                            Array.from(files).forEach(file => {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                const newImgs = [...currentImgs, reader.result as string].slice(0, 6);
                                setEditData(prev => ({...prev, deviceImages: newImgs}));
                              };
                              reader.readAsDataURL(file);
                            });
                          }}
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase">Status</label>
                  <select 
                    className="input" 
                    value={editData.status || ''}
                    onChange={(e) => setEditData({...editData, status: e.target.value})}
                  >
                    <option value="Received">Received</option>
                    <option value="Repairing">Repairing</option>
                    <option value="Checking">Checking</option>
                    <option value="Completed">Completed</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>

                {editData.billType === 'Sales' ? (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase">Product Name</label>
                      <input 
                        type="text" 
                        className="input" 
                        value={editData.productName || ''}
                        onChange={(e) => setEditData({...editData, productName: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Qty</label>
                        <input 
                          type="number" 
                          className="input" 
                          value={editData.quantity || 1}
                          onChange={(e) => setEditData({...editData, quantity: Number(e.target.value)})}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Price</label>
                        <input 
                          type="number" 
                          className="input" 
                          value={editData.unitPrice || 0}
                          onChange={(e) => setEditData({...editData, unitPrice: Number(e.target.value)})}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Mobile Brand</label>
                        <input 
                          type="text" 
                          className="input" 
                          value={editData.mobileBrand || ''}
                          onChange={(e) => setEditData({...editData, mobileBrand: e.target.value})}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Mobile Model</label>
                        <input 
                          type="text" 
                          className="input" 
                          value={editData.mobileModel || ''}
                          onChange={(e) => setEditData({...editData, mobileModel: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase">Fault Description</label>
                      <input 
                        type="text" 
                        className="input" 
                        value={editData.faultDescription || ''}
                        onChange={(e) => setEditData({...editData, faultDescription: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Repair Charge</label>
                        <input 
                          type="number" 
                          className="input" 
                          value={editData.repairCharge || 0}
                          onChange={(e) => setEditData({...editData, repairCharge: Number(e.target.value)})}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase">Repair Status</label>
                        <select 
                          className="input"
                          value={editData.repairStatus}
                          onChange={(e) => setEditData({...editData, repairStatus: e.target.value})}
                        >
                          <option value="Received">Received</option>
                          <option value="Checking">Checking</option>
                          <option value="Repairing">Repairing</option>
                          <option value="Completed">Completed</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase">Paid Amount</label>
                  <input 
                    type="number" 
                    className="input" 
                    value={editData.paidAmount}
                    onChange={(e) => setEditData({...editData, paidAmount: Number(e.target.value)})}
                  />
                </div>
                
                <div className="flex gap-2 pt-2">
                  <button onClick={handleUpdate} className="flex-1 btn btn-primary gap-2">
                    <Save className="w-4 h-4" /> Save
                  </button>
                  <button onClick={() => setIsEditing(false)} className="btn btn-secondary p-2">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-sm text-slate-500">Total</span>
                  <span className="font-bold text-slate-900">
                    ₹{bill.totalAmount}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-sm text-slate-500">Paid</span>
                  <span className="font-bold text-emerald-600">₹{bill.paidAmount}</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-xl bg-red-50 border border-red-100">
                  <span className="text-sm text-red-600">Pending</span>
                  <span className="font-bold text-red-600">₹{bill.pendingAmount}</span>
                </div>
                
                <button 
                  onClick={handleDelete}
                  className="w-full btn bg-red-50 text-red-600 hover:bg-red-100 mt-4 gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Bill
                </button>
              </div>
            )}
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Share Status</h3>
            <p className="text-sm text-slate-500 mb-4">
              Share this link with the customer so they can track their repair status in real-time.
            </p>
            <div className="flex gap-2">
              <input 
                type="text" 
                readOnly 
                value={scanUrl}
                className="input text-xs bg-slate-50"
              />
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(scanUrl);
                  setToast({ message: 'Link copied to clipboard!', type: 'success' });
                  setTimeout(() => setToast(null), 3000);
                }}
                className="btn btn-secondary p-2"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className={cn(
          "fixed bottom-6 right-6 px-6 py-3 rounded-xl shadow-2xl z-50 animate-in fade-in slide-in-from-bottom-4",
          toast.type === 'success' ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
        )}>
          <div className="flex items-center gap-3">
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-bold">{toast.message}</span>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDelete}
        title="Move to Trash?"
        message="Are you sure you want to move this bill to the trash? You can restore it later from the Trash Bin."
        confirmText="Move to Trash"
      />
    </div>
  );
}
