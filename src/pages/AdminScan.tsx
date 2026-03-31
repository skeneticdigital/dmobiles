import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { 
  Barcode, 
  Search, 
  AlertCircle, 
  Smartphone, 
  Wrench, 
  CheckCircle2, 
  Clock, 
  User,
  Phone,
  ExternalLink,
  RefreshCw,
  DollarSign,
  Image as ImageIcon
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { api } from '../services/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function AdminScan() {
  const [searchParams] = useSearchParams();
  const initialBarcode = searchParams.get('barcode');
  const [scanValue, setScanValue] = useState(initialBarcode || '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [scannedBill, setScannedBill] = useState<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleScan = useCallback(async (value: string) => {
    if (!value.trim()) return;

    setLoading(true);
    setError('');
    setScannedBill(null);
    setScanValue('');

    try {
      const data = await api.bills.barcode(value.trim());
      if (data) {
        setScannedBill(data);
        setScanValue('');
      } else {
        setError('Barcode not found. Please scan again.');
        setScanValue('');
      }
    } catch (err) {
      console.error("Scan error:", err);
      setError('An error occurred while searching.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialBarcode) {
      handleScan(initialBarcode);
    }
  }, [initialBarcode, handleScan]);

  useEffect(() => {
    const focusInput = () => inputRef.current?.focus();
    focusInput();
    window.addEventListener('click', focusInput);
    return () => window.removeEventListener('click', focusInput);
  }, []);

  const handleStatusUpdate = async (newStatus: string) => {
    if (!scannedBill) return;
    setUpdating(true);
    try {
      await api.bills.update(scannedBill.id, {
        ...scannedBill,
        repairStatus: newStatus,
        status: newStatus
      });
      setScannedBill({ ...scannedBill, status: newStatus, repairStatus: newStatus });
    } catch (error) {
      console.error("Status update error:", error);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 py-12 px-6 min-h-[80vh] flex flex-col items-center justify-center relative">
      {/* Passive Scanner Listener (Hidden Input) */}
      <input
        ref={inputRef}
        type="text"
        className="absolute opacity-0 pointer-events-none"
        value={scanValue}
        onChange={(e) => setScanValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            handleScan(scanValue);
          }
        }}
        autoFocus
      />

      {!scannedBill && (
        <div className="text-center space-y-8 animate-in fade-in zoom-in duration-700">
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full animate-pulse"></div>
            <div className="relative p-10 bg-slate-900 rounded-[3rem] text-white shadow-2xl">
              <Barcode className="w-20 h-20" />
            </div>
          </div>
          <div className="space-y-3">
            <h1 className="text-5xl font-black text-slate-900 tracking-tighter uppercase">Ready to Scan</h1>
            <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-xs animate-pulse">Use Barcode Machine Now</p>
          </div>
        </div>
      )}

      {error && (
        <div className="w-full max-w-md p-6 bg-red-50 border-2 border-red-100 rounded-3xl flex items-center justify-center gap-4 text-red-600 font-black uppercase tracking-widest animate-shake">
          <AlertCircle className="w-8 h-8" />
          {error}
        </div>
      )}

      {scannedBill && (
        <div className="w-full animate-in slide-in-from-bottom-8 fade-in duration-500">
          <div className="card overflow-hidden border-none shadow-2xl rounded-[3.5rem] bg-white">
            {/* Massive Fault Header */}
            <div className="bg-slate-900 p-16 text-white text-center space-y-6">
              <p className="text-emerald-400 text-xs font-black uppercase tracking-[0.5em]">Reported Fault</p>
              <h2 className="text-8xl font-black tracking-tighter leading-none">
                {scannedBill.billType === 'Sales' 
                  ? scannedBill.productName 
                  : (scannedBill.faultDescription || 'NO FAULT DESCRIPTION')}
              </h2>
              <div className="flex items-center justify-center gap-4 text-slate-400 font-bold text-2xl mt-8">
                <Smartphone className="w-8 h-8" />
                <span>{scannedBill.mobileBrand} {scannedBill.mobileModel}</span>
              </div>
            </div>

            <div className="p-12 bg-slate-50/50 space-y-12">
              {/* Status & Payment Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Status */}
                <div className="card p-8 bg-white border-none shadow-sm rounded-[2.5rem] flex flex-col items-center justify-center text-center">
                  <div className={cn(
                    "p-6 rounded-3xl mb-4",
                    (scannedBill.status || scannedBill.repairStatus) === 'Completed' ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-600"
                  )}>
                    {(scannedBill.status || scannedBill.repairStatus) === 'Completed' ? <CheckCircle2 className="w-10 h-10" /> : <Clock className="w-10 h-10" />}
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Current Status</p>
                  <p className="text-3xl font-black uppercase tracking-tighter">{scannedBill.status || scannedBill.repairStatus}</p>
                </div>

                {/* Customer */}
                <div className="card p-8 bg-white border-none shadow-sm rounded-[2.5rem] flex flex-col items-center justify-center text-center">
                  <div className="p-6 bg-indigo-50 text-indigo-600 rounded-3xl mb-4">
                    <User className="w-10 h-10" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Customer</p>
                  <p className="text-3xl font-black tracking-tighter">{scannedBill.customerName}</p>
                  <p className="text-sm font-bold text-slate-500 mt-1">{scannedBill.phoneNumber}</p>
                </div>

                {/* Amount */}
                <div className="card p-8 bg-white border-none shadow-sm rounded-[2.5rem] flex flex-col items-center justify-center text-center">
                  <div className="p-6 bg-emerald-50 text-emerald-600 rounded-3xl mb-4">
                    <DollarSign className="w-10 h-10" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Balance Due</p>
                  <p className="text-4xl font-black tracking-tighter text-red-600">₹{scannedBill.pendingAmount}</p>
                </div>
              </div>

              {/* Service Status Update */}
              <div className="card p-10 bg-white border-none shadow-sm rounded-[3rem]">
                <div className="flex items-center gap-3 text-slate-400 font-black text-xs uppercase tracking-[0.3em] mb-8 justify-center">
                  <RefreshCw className="w-5 h-5" /> Update Service Status
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  {['Received', 'Checking', 'Repairing', 'Completed', 'Delivered'].map((status) => (
                    <button
                      key={status}
                      disabled={updating}
                      onClick={() => handleStatusUpdate(status)}
                      className={cn(
                        "py-4 px-8 rounded-2xl text-xs font-black uppercase tracking-widest transition-all border-2 flex items-center gap-3",
                        (scannedBill.status === status || scannedBill.repairStatus === status)
                          ? "bg-emerald-600 border-emerald-600 text-white shadow-xl shadow-emerald-200 scale-105"
                          : "bg-white border-slate-100 text-slate-400 hover:border-emerald-200 hover:text-emerald-600"
                      )}
                    >
                      {status}
                      {(scannedBill.status === status || scannedBill.repairStatus === status) && <CheckCircle2 className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Device Images Section */}
              {scannedBill.deviceImages && (() => {
                const images = typeof scannedBill.deviceImages === 'string' ? JSON.parse(scannedBill.deviceImages) : scannedBill.deviceImages;
                return images.length > 0 && (
                  <div className="card p-10 bg-white border-none shadow-sm rounded-[3rem] space-y-8">
                    <div className="flex items-center gap-3 text-slate-400 font-black text-xs uppercase tracking-[0.3em] justify-center">
                      <ImageIcon className="w-5 h-5" /> Device Documentation
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                      {images.map((img: string, i: number) => (
                        <div key={i} className="aspect-square rounded-[2rem] overflow-hidden border border-slate-100 shadow-xl group relative cursor-pointer" onClick={() => window.open(img, '_blank')}>
                           <img src={img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Condition" />
                           <div className="absolute inset-0 bg-emerald-500/0 group-hover:bg-emerald-500/10 transition-colors"></div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Action Buttons */}
              <div className="flex flex-wrap justify-center gap-4">
                <button 
                  onClick={() => setScannedBill(null)}
                  className="btn bg-slate-900 text-white hover:bg-slate-800 px-10 py-5 rounded-2xl font-black uppercase tracking-widest flex items-center gap-3"
                >
                  <RefreshCw className="w-6 h-6" /> Scan Next
                </button>
                <Link 
                  to={`/bills/${scannedBill.id}`}
                  className="btn bg-white border-2 border-slate-200 text-slate-900 hover:bg-slate-50 px-10 py-5 rounded-2xl font-black uppercase tracking-widest flex items-center gap-3"
                >
                  <ExternalLink className="w-6 h-6" /> Full Details
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-6">
          <RefreshCw className="w-16 h-16 text-emerald-600 animate-spin" />
          <p className="text-slate-900 font-black uppercase tracking-[0.5em] animate-pulse">Searching Bill...</p>
        </div>
      )}
    </div>
  );
}
