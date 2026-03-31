import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Barcode, 
  Search, 
  AlertCircle, 
  Smartphone, 
  Wrench, 
  CheckCircle2, 
  Clock, 
  RefreshCw,
  ShieldCheck,
  Package,
  Truck
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { api } from '../services/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function PublicPortal() {
  const [scanValue, setScanValue] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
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
      } else {
        setError('Invalid Barcode. Please scan the sticker on the device.');
      }
    } catch (err) {
      console.error("Scan error:", err);
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const focusInput = () => inputRef.current?.focus();
    focusInput();
    window.addEventListener('click', focusInput);
    return () => window.removeEventListener('click', focusInput);
  }, []);

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleScan(scanValue);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Received': return <Package className="w-8 h-8" />;
      case 'Repairing': 
      case 'Checking': return <Wrench className="w-8 h-8" />;
      case 'Completed': return <CheckCircle2 className="w-8 h-8" />;
      case 'Delivered': return <Truck className="w-8 h-8" />;
      default: return <Clock className="w-8 h-8" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-12 flex flex-col items-center justify-center overflow-hidden">
      {/* Hidden Input for Barcode Scanner (Acts as Keyboard) */}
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

      <div className="max-w-5xl w-full space-y-12 relative">
        
        {/* Background Glows */}
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full"></div>

        {!scannedBill ? (
          <div className="text-center space-y-12 animate-in fade-in zoom-in duration-1000">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full animate-pulse"></div>
              <div className="relative p-12 bg-slate-900/50 border-2 border-slate-800 rounded-[3rem] shadow-2xl">
                <RefreshCw className="w-24 h-24 text-emerald-500 animate-[spin_4s_linear_infinite]" />
              </div>
            </div>
            
            <div className="space-y-4">
              <h1 className="text-6xl font-black tracking-tighter uppercase text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-500">
                System Ready
              </h1>
              <p className="text-emerald-500 font-black tracking-[0.5em] text-sm uppercase animate-pulse">
                Waiting for Device Scan...
              </p>
            </div>

            <div className="flex justify-center gap-12 opacity-20">
              <div className="flex flex-col items-center gap-3">
                <Barcode className="w-10 h-10" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Scanner Active</span>
              </div>
              <div className="flex flex-col items-center gap-3">
                <Wrench className="w-10 h-10" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Auto-Detect Fault</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="animate-in slide-in-from-bottom-12 fade-in duration-700">
            <div className="bg-slate-900/50 border-2 border-slate-800 rounded-[4rem] overflow-hidden shadow-2xl backdrop-blur-xl">
              
              {/* Fault Display - MASSIVE */}
              <div className="p-16 text-center space-y-8 border-b border-slate-800">
                <div className="inline-flex items-center gap-3 px-6 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 font-black text-xs uppercase tracking-[0.3em]">
                  <AlertCircle className="w-4 h-4" /> Reported Fault
                </div>
                <h2 className="text-8xl font-black tracking-tighter leading-none text-white">
                  {scannedBill.faultDescription || 'NO FAULT LISTED'}
                </h2>
              </div>

              {/* Device Info - PROMINENT */}
              <div className="p-16 grid grid-cols-1 md:grid-cols-2 gap-16 bg-slate-900/30">
                <div className="space-y-6">
                  <p className="text-slate-500 font-black text-xs uppercase tracking-widest">Device Details</p>
                  <div className="space-y-2">
                    <p className="text-7xl font-black tracking-tighter text-emerald-500">{scannedBill.mobileBrand}</p>
                    <p className="text-4xl font-bold text-white/80">{scannedBill.mobileModel}</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <p className="text-slate-500 font-black text-xs uppercase tracking-widest">Service Status</p>
                  <div className="flex items-center gap-8">
                    <div className="p-8 bg-white/5 border-2 border-white/10 rounded-[2.5rem] text-white">
                      {getStatusIcon(scannedBill.status || scannedBill.repairStatus)}
                    </div>
                    <div>
                      <p className="text-6xl font-black uppercase tracking-tighter text-white">
                        {scannedBill.status || scannedBill.repairStatus}
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-emerald-500/60 font-bold uppercase tracking-widest text-[10px]">
                        <ShieldCheck className="w-4 h-4" /> Verified Repair ID: {scannedBill.billId}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Device Images Gallery */}
              {scannedBill.deviceImages && (() => {
                const images = typeof scannedBill.deviceImages === 'string' ? JSON.parse(scannedBill.deviceImages) : scannedBill.deviceImages;
                return images.length > 0 && (
                  <div className="p-16 border-t border-slate-800 space-y-8">
                    <p className="text-slate-500 font-black text-xs uppercase tracking-[0.4em] text-center italic">Service Documentation Media</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                      {images.map((img: string, i: number) => (
                        <div key={i} className="aspect-square rounded-[2rem] overflow-hidden border-2 border-slate-800 shadow-2xl relative group cursor-pointer" onClick={() => window.open(img, '_blank')}>
                           <img src={img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Condition" />
                           <div className="absolute inset-0 bg-emerald-500/0 group-hover:bg-emerald-500/10 transition-colors"></div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Reset Action */}
              <div className="p-10 bg-black/20 flex justify-center">
                <button 
                  onClick={() => setScannedBill(null)}
                  className="group flex items-center gap-4 text-slate-500 font-black uppercase tracking-[0.3em] text-xs hover:text-white transition-all"
                >
                  <div className="p-3 bg-slate-800 rounded-2xl group-hover:rotate-180 transition-transform duration-500">
                    <RefreshCw className="w-5 h-5" />
                  </div>
                  Scan Next Device
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center pt-12 opacity-20">
          <p className="text-white text-[10px] font-black uppercase tracking-[1em]">D Mobiles &bull; Technician Interface</p>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-6">
          <RefreshCw className="w-20 h-20 text-emerald-500 animate-spin" />
          <p className="text-emerald-500 font-black uppercase tracking-[0.5em] animate-pulse">Searching Database...</p>
        </div>
      )}
    </div>
  );
}
