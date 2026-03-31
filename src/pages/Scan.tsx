import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Smartphone, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  User,
  ShieldCheck,
  Package,
  Wrench,
  Truck,
  ArrowRight,
  ExternalLink,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { api } from '../services/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Scan() {
  const { billId } = useParams();
  const [bill, setBill] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Check if user is logged in as admin
    const checkAdmin = () => {
      const localAdmin = localStorage.getItem('shoppro_admin_logged_in') === 'true';
      setIsAdmin(localAdmin);
    };
    checkAdmin();

    const fetchBill = async () => {
      if (!billId) return;
      try {
        const data = await api.bills.barcode(billId);
        if (data) {
          setBill(data);
        } else {
          setError('Bill not found. Please check the QR code or Barcode.');
        }
      } catch (err: any) {
        console.error("Fetch bill error:", err);
        setError('Failed to fetch bill details. ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBill();
  }, [billId]);

  const maskName = (name: string) => {
    if (!name) return '';
    const parts = name.split(' ');
    return parts.map(p => p[0] + '*'.repeat(p.length - 1)).join(' ');
  };

  const getStatusStep = (status: string) => {
    const steps = ['Received', 'In Progress', 'Completed', 'Delivered'];
    return steps.indexOf(status);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="card max-w-md w-full p-8 text-center space-y-6">
          <div className="inline-flex p-4 bg-red-50 rounded-2xl">
            <AlertCircle className="w-12 h-12 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Oops!</h1>
          <p className="text-slate-500">{error}</p>
          <Link to="/login" className="btn btn-primary w-full py-3">Go to Login</Link>
        </div>
      </div>
    );
  }

  const currentStep = getStatusStep(bill.repairStatus);
  const steps = [
    { name: 'Received', icon: Package },
    { name: 'In Progress', icon: Wrench },
    { name: 'Completed', icon: CheckCircle2 },
    { name: 'Delivered', icon: Truck },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-3 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-200 mb-4">
            <Smartphone className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">SHOP PRO</h1>
          <p className="text-slate-500 font-medium">Repair Status Tracker</p>
        </div>

        <div className="card overflow-hidden">
          <div className={cn(
            "p-6 text-white text-center relative",
            bill.pendingAmount === 0 ? "bg-emerald-600" : "bg-red-600"
          )}>
            <div className="absolute top-4 right-4">
              {bill.pendingAmount === 0 ? (
                <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5 border border-white/30">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Fully Paid</span>
                </div>
              ) : (
                <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5 border border-white/30">
                  <Clock className="w-4 h-4 text-white" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Payment Pending</span>
                </div>
              )}
            </div>
            <p className="text-white/70 text-xs font-bold uppercase tracking-widest mb-1">Bill ID</p>
            <h2 className="text-3xl font-black">#{bill.billId}</h2>
          </div>
          
          <div className="p-8 space-y-8">
            {/* Payment Status Banner */}
            <div className={cn(
              "flex items-center justify-center gap-3 p-4 rounded-2xl border-2",
              bill.pendingAmount === 0 
                ? "bg-emerald-50 border-emerald-100 text-emerald-700" 
                : "bg-red-50 border-red-100 text-red-700"
            )}>
              {bill.pendingAmount === 0 ? (
                <>
                  <CheckCircle2 className="w-8 h-8" />
                  <div className="text-center">
                    <p className="text-lg font-black uppercase leading-none">PAID</p>
                    <p className="text-[10px] font-bold opacity-70 uppercase tracking-widest mt-1">Thank you for your payment!</p>
                  </div>
                </>
              ) : (
                <>
                  <AlertCircle className="w-8 h-8" />
                  <div className="text-center">
                    <p className="text-lg font-black uppercase leading-none">UNPAID</p>
                    <p className="text-[10px] font-bold opacity-70 uppercase tracking-widest mt-1">Please clear the balance of ₹{bill.pendingAmount}</p>
                  </div>
                </>
              )}
            </div>

            {/* Device & Fault Info - PROMINENT */}
            {bill.billType !== 'Sales' && (
              <div className="card p-8 bg-amber-50 border-2 border-amber-100 rounded-[2rem] space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-amber-700 font-black text-xs uppercase tracking-[0.2em]">
                    <div className="p-2 bg-amber-600 text-white rounded-xl">
                      <Wrench className="w-5 h-5" />
                    </div>
                    Reported Fault
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-amber-600/70 uppercase tracking-widest">Device</p>
                    <p className="text-sm font-black text-slate-900">{bill.mobileBrand} {bill.mobileModel}</p>
                  </div>
                </div>
                
                <p className="text-3xl font-black text-slate-900 leading-tight tracking-tight">
                  {bill.faultDescription || 'No fault description provided.'}
                </p>

                <div className="pt-4 border-t border-amber-200/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-bold text-slate-600">{maskName(bill.customerName)}</span>
                  </div>
                  {isAdmin && (
                    <Link 
                      to={`/bills/${bill.id}`}
                      className="flex items-center gap-1 text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:underline"
                    >
                      Admin View <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Progress Tracker */}
            <div className="space-y-6">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Repair Progress</p>
              <div className="relative flex justify-between items-start pt-4">
                {/* Progress Line */}
                <div className="absolute top-10 left-0 right-0 h-1 bg-slate-100 -z-0">
                  <div 
                    className="h-full bg-emerald-600 transition-all duration-1000"
                    style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
                  ></div>
                </div>

                {steps.map((step, i) => (
                  <div key={i} className="flex flex-col items-center gap-3 relative z-10 w-1/4">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500",
                      i <= currentStep ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200" : "bg-white text-slate-300 border-2 border-slate-100"
                    )}>
                      <step.icon className="w-6 h-6" />
                    </div>
                    <p className={cn(
                      "text-[10px] font-black uppercase tracking-wider text-center",
                      i <= currentStep ? "text-emerald-600" : "text-slate-300"
                    )}>
                      {step.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="h-px bg-slate-100"></div>

            {/* Device Images Section */}
            {bill.deviceImages && (() => {
              const images = typeof bill.deviceImages === 'string' ? JSON.parse(bill.deviceImages) : bill.deviceImages;
              return images.length > 0 && (
                <div className="space-y-4">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Device Condition Media</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {images.map((img: string, i: number) => (
                      <div key={i} className="aspect-square rounded-2xl overflow-hidden border-2 border-slate-100 shadow-sm transition-transform hover:scale-[1.02] cursor-pointer" onClick={() => window.open(img, '_blank')}>
                        <img src={img} className="w-full h-full object-cover" alt={`Device ${i+1}`} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="h-px bg-slate-100"></div>

            {/* Payment Summary */}
            <div className="bg-slate-50 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Total Charge</span>
                <span className="text-lg font-bold text-slate-900">₹{bill.repairCharge}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Paid Amount</span>
                <span className="text-lg font-bold text-emerald-600">₹{bill.paidAmount}</span>
              </div>
              <div className="h-px bg-slate-200"></div>
              <div className="flex justify-between items-center">
                <span className="text-slate-900 font-black">Balance Due</span>
                <span className="text-2xl font-black text-red-600">₹{bill.pendingAmount}</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest">
              <ShieldCheck className="w-4 h-4" />
              Secure Status Tracking
            </div>
          </div>
        </div>

        <div className="text-center space-y-4">
          <p className="text-slate-400 text-xs">
            &copy; 2026 Shop Pro. All rights reserved.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/login" className="text-emerald-600 text-xs font-bold uppercase tracking-widest hover:text-emerald-700">Admin Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
