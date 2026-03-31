import { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Globe, 
  Hash, 
  FileText, 
  Image as ImageIcon, 
  Save, 
  RefreshCw, 
  CheckCircle2, 
  X,
  Smartphone,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    shopName: 'D Mobiles',
    tagline: 'All Brand Mobiles Sale & Service',
    address: '#7, Kannamangalam Kootroad, Vellore Main Road, Arcot - 632 503',
    contact: '97907 77248',
    gstin: '33OLNPS8151N1ZZ',
    footerNote: 'Thank You - Visit Again',
    logoUrl: '' as string
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await api.settings.get();
        if (data && Object.keys(data).length > 0) {
          setFormData({
            shopName: data.businessName || 'D Mobiles',
            tagline: data.tagline || 'All Brand Mobiles Sale & Service',
            address: data.address || '',
            contact: data.phone || '',
            gstin: data.gstin || '',
            footerNote: data.footerText || 'Thank You - Visit Again',
            logoUrl: data.logoUrl || ''
          });
        }
        setLoading(false);
        setError(null);
      } catch (err) {
        console.error("Settings fetch error:", err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Logo too large. Please use an image under 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, logoUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.settings.update({
        businessName: formData.shopName,
        tagline: formData.tagline,
        address: formData.address,
        phone: formData.contact,
        gstin: formData.gstin,
        footerText: formData.footerNote,
        logoUrl: formData.logoUrl
      });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
       alert(error instanceof Error ? error.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <RefreshCw className="w-8 h-8 animate-spin text-emerald-600" />
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest animate-pulse">Synchronizing Registry...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto mt-20 p-10 bg-white rounded-[3rem] shadow-2xl border-none space-y-8 text-center animate-in zoom-in-95">
        <div className="w-20 h-20 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto">
          <AlertCircle className="w-10 h-10" />
        </div>
        <div className="space-y-4">
          <h2 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Configuration Error</h2>
          <p className="text-sm text-slate-500 font-medium italic">{error}</p>
        </div>
        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-left space-y-4">
          <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Suggested Solution
          </h4>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            This usually happens when <strong>Firestore Security Rules</strong> are not updated. 
            Please ensure you have copied the rules from <code className="bg-slate-200 px-1 rounded">firestore.rules</code> 
            into your Firebase Console's "Rules" tab.
          </p>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="w-full py-5 bg-slate-900 text-white rounded-2xl font-bold uppercase tracking-widest text-sm hover:bg-emerald-600 transition-all italic flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Shop Settings</h1>
          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em] mt-2 italic">Global Business Configuration</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Identity & Logo */}
          <div className="card p-8 bg-white shadow-2xl rounded-[2.5rem] border-none space-y-8">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4 border-b border-slate-50 pb-4 italic">
              <Building2 className="w-5 h-5 text-emerald-600" />
              Shop Identity
            </h2>

            <div className="space-y-6">
              <div className="flex flex-col items-center gap-4 py-8 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-100 group relative">
                {formData.logoUrl ? (
                  <div className="relative group/logo">
                    <img src={formData.logoUrl} alt="Shop Logo" className="w-32 h-32 object-contain rounded-2xl" />
                    <button 
                      type="button" 
                      onClick={() => setFormData({...formData, logoUrl: ''})}
                      className="absolute -top-2 -right-2 p-1.5 bg-red-600 text-white rounded-full opacity-0 group-hover/logo:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="w-32 h-32 bg-white rounded-2xl flex items-center justify-center shadow-xl">
                    <Smartphone className="w-12 h-12 text-slate-200" />
                  </div>
                )}
                <label className="px-6 py-2 bg-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg hover:bg-emerald-600 hover:text-white transition-all cursor-pointer border border-slate-100">
                  {formData.logoUrl ? 'Change Logo' : 'Upload Logo'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
                </label>
                <p className="text-[8px] text-slate-300 font-bold uppercase tracking-widest mt-2 italic">Recommended: 512x512 Transparent PNG</p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Shop Name</label>
                <input
                  type="text"
                  required
                  placeholder="Business Name"
                  className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 uppercase italic tracking-tighter focus:ring-4 focus:ring-emerald-500/5 transition-all shadow-inner"
                  value={formData.shopName}
                  onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Tagline / Slogan</label>
                <input
                  type="text"
                  placeholder="Business Tagline"
                  className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 italic tracking-tight focus:ring-4 focus:ring-emerald-500/5 transition-all shadow-inner"
                  value={formData.tagline}
                  onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Contact & Legal */}
          <div className="card p-8 bg-white shadow-2xl rounded-[2.5rem] border-none space-y-8">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4 border-b border-slate-50 pb-4 italic">
              <Phone className="w-5 h-5 text-emerald-600" />
              Contact & Regional
            </h2>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Contact Number</label>
                <div className="relative">
                  <Phone className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  <input
                    type="text"
                    required
                    placeholder="Mobile / Phone"
                    className="w-full pl-14 pr-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 tracking-widest focus:ring-4 focus:ring-emerald-500/5 transition-all shadow-inner"
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">GSTIN Number</label>
                <div className="relative">
                  <Hash className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  <input
                    type="text"
                    placeholder="Legal Tax ID"
                    className="w-full pl-14 pr-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 uppercase tracking-widest focus:ring-4 focus:ring-emerald-500/5 transition-all shadow-inner"
                    value={formData.gstin}
                    onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Shop Address</label>
                <div className="relative">
                  <MapPin className="absolute left-5 top-5 w-4 h-4 text-slate-300" />
                  <textarea
                    required
                    placeholder="Physical Address"
                    rows={3}
                    className="w-full pl-14 pr-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 italic tracking-tight focus:ring-4 focus:ring-emerald-500/5 transition-all shadow-inner"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bill Customization */}
        <div className="card p-8 bg-white shadow-2xl rounded-[2.5rem] border-none space-y-6">
          <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-4 border-b border-slate-50 pb-4 italic">
            <FileText className="w-5 h-5 text-emerald-600" />
            Billing Personalization
          </h2>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 italic">Footer Note (e.g. Terms & Condition)</label>
            <textarea
              required
              placeholder="Footer text shown on the bill..."
              rows={2}
              className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-900 italic focus:ring-4 focus:ring-emerald-500/5 transition-all shadow-inner"
              value={formData.footerNote}
              onChange={(e) => setFormData({ ...formData, footerNote: e.target.value })}
            />
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="submit"
            disabled={saving}
            className="px-12 py-5 bg-slate-900 text-white rounded-[1.8rem] font-black uppercase tracking-[0.3em] shadow-2xl hover:bg-emerald-600 hover:-translate-y-1 transition-all flex items-center gap-6 italic"
          >
            {saving ? (
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-400" />
            ) : (
              <>
                <Save className="w-6 h-6 text-emerald-400" />
                Commit Configuration
              </>
            )}
          </button>
        </div>
      </form>

      {/* Persistence Indicator */}
      {showSuccess && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-8 py-4 rounded-3xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-bottom-10">
          <CheckCircle2 className="w-6 h-6" />
          <span className="font-black uppercase tracking-widest text-xs italic">Registry Sync Successful</span>
        </div>
      )}
    </div>
  );
}
