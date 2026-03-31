import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Phone, 
  MapPin, 
  Smartphone, 
  AlertCircle, 
  Calendar, 
  ArrowRight, 
  CheckCircle2, 
  Copy, 
  RefreshCw, 
  Receipt, 
  Image as ImageIcon, 
  X, 
  ShieldCheck, 
  Barcode as BarcodeIcon,
  Plus,
  Cake
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../services/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const getOrdinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

export default function AddCustomer() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    customerName: '',
    phoneNumber: '',
    address: '',
    dob: '',
    mobileBrand: '',
    mobileModel: '',
    faultDescription: '',
    deviceImages: [] as string[]
  });

  const [loading, setLoading] = useState(false);
  const [generatedRID, setGeneratedRID] = useState<string | null>(null);
  const [recentCustomers, setRecentCustomers] = useState<any[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedPreviewImage, setSelectedPreviewImage] = useState<string | null>(null);
  const [totalVisits, setTotalVisits] = useState(0);
  const [customerHistory, setCustomerHistory] = useState<any[]>([]);

  const fetchRecentCustomers = async () => {
    try {
      const data = await api.customers.list();
      // Ensure deviceImages is parsed if it comes as a string
      const formatted = data.map((c: any) => ({
        ...c,
        deviceImages: typeof c.deviceImages === 'string' ? JSON.parse(c.deviceImages) : (c.deviceImages || [])
      }));
      setRecentCustomers(formatted.slice(0, 10));
    } catch (error) {
      console.error("Failed to fetch customers:", error);
    }
  };

  useEffect(() => {
    fetchRecentCustomers();
  }, []);

  useEffect(() => {
    const checkCustomerHistory = async () => {
      if (formData.phoneNumber.length >= 10) {
        try {
          const allBills = await api.bills.search(formData.phoneNumber);
          setTotalVisits(allBills.length);
          setCustomerHistory(allBills.slice(0, 3));
          
          if (allBills.length > 0 && !formData.customerName) {
            setFormData(prev => ({
              ...prev,
              customerName: allBills[0].customerName,
              address: prev.address || allBills[0].address || '',
              dob: prev.dob || allBills[0].dob || '',
            }));
          }
        } catch (error) {
          console.error("History fetch error:", error);
        }
      } else {
        setTotalVisits(0);
        setCustomerHistory([]);
      }
    };
    checkCustomerHistory();
  }, [formData.phoneNumber]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      // Basic size validation
      if (file.size > 1024 * 1024) {
        alert("Image too large. Please use images under 1MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          deviceImages: [...prev.deviceImages, reader.result as string].slice(0, 6)
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      deviceImages: prev.deviceImages.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const barcode = `RID${Math.floor(100000 + Math.random() * 900000)}`;
      
      const customerData = {
        ...formData,
        barcode
      };

      await api.customers.create(customerData);
      
      setGeneratedRID(barcode);
      fetchRecentCustomers(); // Refresh list after adding
      
      setFormData({
        customerName: '',
        phoneNumber: '',
        address: '',
        dob: '',
        mobileBrand: '',
        mobileModel: '',
        faultDescription: '',
        deviceImages: []
      });
    } catch (error) {
      alert(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const SuccessModal = () => (
    <div className="fixed inset-0 z-[300] bg-slate-900/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="bg-white rounded-[3rem] p-10 max-w-sm w-full text-center space-y-8 animate-in zoom-in-95 duration-500 shadow-2xl">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Customer Registered</h2>
          <p className="text-emerald-600 font-bold uppercase tracking-widest text-[10px] mt-2 italic text-center">Reference ID Generated</p>
        </div>
        
        <div className="p-8 bg-slate-50 rounded-3xl flex flex-col items-center justify-center gap-6 border border-slate-100">
           <div className="bg-white p-3 rounded-2xl shadow-xl">
             <QRCodeSVG value={generatedRID || ''} size={150} level="H" />
           </div>
           <p className="font-black text-slate-900 tracking-[0.2em] text-2xl uppercase italic">{generatedRID}</p>
        </div>

        <button 
          onClick={() => setGeneratedRID(null)}
          className="w-full py-5 bg-slate-900 text-white rounded-2xl font-bold uppercase tracking-widest text-sm hover:bg-emerald-600 transition-all italic"
        >
          Close & Return
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      {generatedRID && <SuccessModal />}
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">Add Customer</h1>
          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em] mt-3 italic">New Repair Registration</p>
        </div>
        {totalVisits > 0 && (
          <div className="flex items-center gap-4 px-6 py-4 bg-emerald-100 text-emerald-700 rounded-[2rem] border border-emerald-200 animate-in slide-in-from-right-8 shadow-xl shadow-emerald-500/10">
            <CheckCircle2 className="w-5 h-5" />
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest leading-none">Welcome Back!</p>
              <p className="text-lg font-black italic tracking-tighter uppercase leading-none mt-1">
                {getOrdinal(totalVisits + 1)} Visit
              </p>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <div className="card p-10 space-y-8 bg-white shadow-2xl rounded-[3rem] border-none">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4 border-b border-slate-50 pb-6 italic">
              <User className="w-5 h-5 text-emerald-600" />
              Customer Information
            </h2>
            
            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Customer Name</label>
                <div className="relative">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  <input
                    type="text"
                    required
                    placeholder="Name"
                    className="w-full pl-14 pr-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 uppercase italic tracking-tighter focus:ring-4 focus:ring-emerald-500/5 transition-all"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  <input
                    type="tel"
                    required
                    placeholder="10-Digit Number"
                    className="w-full pl-14 pr-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 tracking-[0.1em] focus:ring-4 focus:ring-emerald-500/5 transition-all"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic flex items-center gap-2">
                    <Cake className="w-3 h-3 text-pink-500" />
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 focus:ring-4 focus:ring-pink-500/5 transition-all uppercase text-xs"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                  />
                  <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest ml-4 italic mt-1">Used for birthday wishes</p>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Address</label>
                  <input
                    placeholder="City / Area"
                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 italic focus:ring-4 focus:ring-emerald-500/5 transition-all"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="card p-10 space-y-8 bg-white shadow-2xl rounded-[3rem] border-none">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4 border-b border-slate-50 pb-6 italic">
              <Smartphone className="w-5 h-5 text-emerald-600" />
              Device Condition
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Brand</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VIVO"
                  className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 uppercase italic tracking-tighter focus:ring-4 focus:ring-emerald-500/5 transition-all"
                  value={formData.mobileBrand}
                  onChange={(e) => setFormData({ ...formData, mobileBrand: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Model</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. V20"
                  className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 uppercase italic tracking-tighter focus:ring-4 focus:ring-emerald-500/5 transition-all"
                  value={formData.mobileModel}
                  onChange={(e) => setFormData({ ...formData, mobileModel: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Fault Description</label>
              <textarea
                required
                placeholder="Describe what's wrong..."
                rows={3}
                className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 italic focus:ring-4 focus:ring-emerald-500/5 transition-all"
                value={formData.faultDescription}
                onChange={(e) => setFormData({ ...formData, faultDescription: e.target.value })}
              />
            </div>
          </div>

          <div className="card p-8 space-y-6 bg-white shadow-2xl rounded-3xl border-none">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4 border-b border-slate-50 pb-4 italic">
              <ImageIcon className="w-5 h-5 text-emerald-600" />
              Device Images
            </h2>
            
            <div className="grid grid-cols-4 gap-4">
              {formData.deviceImages.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border border-slate-100 group">
                  <img 
                    src={img} 
                    alt="Device" 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform cursor-pointer"
                    onClick={() => setSelectedPreviewImage(img)}
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              
              {formData.deviceImages.length < 6 && (
                <label className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl hover:border-emerald-500 hover:bg-emerald-50 transition-all cursor-pointer group">
                  <ImageIcon className="w-6 h-6 text-slate-200 group-hover:text-emerald-500" />
                  <span className="text-[8px] font-black text-slate-300 group-hover:text-emerald-600 uppercase mt-2 tracking-widest">Add</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 text-white py-6 rounded-[2rem] font-black uppercase tracking-[0.3em] shadow-2xl hover:bg-emerald-600 hover:-translate-y-1 transition-all flex items-center justify-center gap-6 italic"
          >
            {loading ? (
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-400" />
            ) : (
              <>
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                Register Customer
                <ArrowRight className="w-6 h-6" />
              </>
            )}
          </button>
        </div>
      </form>

      <div className="space-y-8 mt-20">
        <h2 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Recent Registrations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentCustomers.map((customer) => (
            <div key={customer.id} className="card p-6 bg-white shadow-xl rounded-[2.5rem] border-none group hover:shadow-2xl transition-all">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-2xl bg-slate-900 text-emerald-400 flex items-center justify-center font-black text-lg italic">
                    {customer.customerName?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 uppercase italic tracking-tight">{customer.customerName}</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{customer.phoneNumber}</p>
                  </div>
                </div>
                <div className="text-right">
                   <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest italic">{customer.barcode}</p>
                   {customer.dob && new Date(customer.dob).getMonth() === new Date().getMonth() && new Date(customer.dob).getDate() === new Date().getDate() && (
                     <div className="mt-2 flex items-center justify-end gap-1 text-pink-600 animate-bounce">
                       <Cake className="w-3 h-3" />
                       <span className="text-[8px] font-black uppercase italic">Birthday!</span>
                     </div>
                   )}
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-tighter">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-500" />
                  {customer.mobileBrand} {customer.mobileModel}
                </div>
                {customer.deviceImages && customer.deviceImages.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                    {customer.deviceImages.map((img: string, i: number) => (
                      <img 
                        key={i} 
                        src={img} 
                        className="w-10 h-10 rounded-lg object-cover border border-slate-100 flex-shrink-0" 
                        alt="Preview"
                      />
                    ))}
                  </div>
                )}
                <p className="text-[11px] text-slate-400 font-medium italic line-clamp-1">{customer.faultDescription}</p>
              </div>

              <button
                onClick={() => navigate('/billing', { state: { customerData: customer } })}
                className="w-full py-4 bg-slate-50 text-slate-900 rounded-2xl hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-widest italic"
              >
                <Receipt className="w-4 h-4" />
                New Bill
              </button>
            </div>
          ))}
        </div>
        
        {recentCustomers.length === 0 && (
          <div className="p-12 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100 italic space-y-4">
            <User className="w-12 h-12 text-slate-200 mx-auto" />
            <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No recent registrations found.</p>
          </div>
        )}
      </div>

      {selectedPreviewImage && (
        <div className="fixed inset-0 z-[400] bg-slate-900/90 backdrop-blur-xl flex items-center justify-center p-8 animate-in fade-in" onClick={() => setSelectedPreviewImage(null)}>
          <img src={selectedPreviewImage} alt="Preview" className="max-w-full max-h-[80vh] object-contain rounded-3xl" />
        </div>
      )}
    </div>
  );
}
