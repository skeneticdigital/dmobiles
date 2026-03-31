import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Phone, 
  MapPin, 
  Smartphone, 
  AlertCircle, 
  DollarSign, 
  Save, 
  History,
  Calendar,
  Barcode,
  Search,
  X,
  Plus,
  CheckCircle2
} from 'lucide-react';
import { useLocation } from 'react-router-dom';

import { format } from 'date-fns';

interface BillHistory {
  id: string;
  billId: string;
  customerName: string;
  phoneNumber: string;
  address?: string;
  mobileBrand: string;
  mobileModel: string;
  repairCharge: number;
  status: string;
  createdAt: string;
}

const getOrdinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

export default function Billing() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [customerHistory, setCustomerHistory] = useState<BillHistory[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [totalVisits, setTotalVisits] = useState(0);
  
  const [formData, setFormData] = useState({
    customerName: '',
    phoneNumber: '',
    address: '',
    dob: '', 
    mobileBrand: '',
    mobileModel: '',
    faultDescription: '',
    repairCharge: 0,
    productName: '',
    quantity: 1,
    unitPrice: 0,
    paidAmount: 0,
    billType: 'Service', 
    barcodeId: '', 
    deviceImages: [] as string[]
  });

  // Calculations
  const totalAmount = formData.billType === 'Service' 
    ? formData.repairCharge 
    : formData.quantity * formData.unitPrice;
  
  const pendingAmount = totalAmount - formData.paidAmount;
  
  const status = pendingAmount <= 0 
    ? 'Paid' 
    : formData.paidAmount > 0 
      ? 'Partially Paid' 
      : 'Pending';

  // Handle data from AddCustomer page
  useEffect(() => {
    if (location.state && location.state.customerData) {
      const data = location.state.customerData;
      setFormData(prev => ({
        ...prev,
        customerName: data.customerName || '',
        phoneNumber: data.phoneNumber || '',
        address: data.address || '',
        dob: data.dob || '',
        mobileBrand: data.mobileBrand || '',
        mobileModel: data.mobileModel || '',
        faultDescription: data.faultDescription || '',
        barcodeId: data.barcode || '',
        deviceImages: data.deviceImages || []
      }));
    }
  }, [location.state]);

  const handleCustomerSearch = async (queryStr: string) => {
    setSearchQuery(queryStr);
    if (queryStr.length >= 3) {
      setIsSearching(true);
      try {
        const customers = await api.customers.list();
        // Manual filter for name/phone
        setSearchResults(customers.filter((c: any) => 
          c.customerName.toLowerCase().includes(queryStr.toLowerCase()) ||
          c.phoneNumber.includes(queryStr)
        ).slice(0, 5));
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsSearching(false);
      }
    } else {
      setSearchResults([]);
    }
  };

  const handlePhoneChange = async (e: React.ChangeEvent<HTMLInputElement>, skipNameFill = false) => {
    const phone = e.target.value;
    setFormData(prev => ({ ...prev, phoneNumber: phone }));
    
    if (phone.length >= 10) {
      try {
        const allBills = await api.bills.search(phone);
        
        setTotalVisits(allBills.length);
        setCustomerHistory(allBills.slice(0, 3));
        
        if (allBills.length > 0 && !skipNameFill) {
          const lastBill = allBills[0];
          setFormData(prev => ({
            ...prev,
            customerName: prev.customerName || lastBill.customerName,
            address: prev.address || lastBill.address || '',
            dob: prev.dob || lastBill.dob || '',
          }));
        }
      } catch (error) {
        console.error("History fetch error:", error);
      }
    } else {
      setCustomerHistory([]);
      setTotalVisits(0);
    }
  };

  const selectCustomer = (customer: any) => {
    setFormData(prev => ({
      ...prev,
      customerName: customer.customerName,
      phoneNumber: customer.phoneNumber,
      address: customer.address || '',
      dob: customer.dob || '',
      mobileBrand: customer.mobileBrand || '',
      mobileModel: customer.mobileModel || '',
      faultDescription: customer.faultDescription || '',
      barcodeId: customer.barcode || '',
      deviceImages: customer.deviceImages || []
    }));
    setSearchQuery('');
    setSearchResults([]);
    
    // Pass true to skip name fill
    handlePhoneChange({ target: { value: customer.phoneNumber } } as any, true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const dateStr = format(new Date(), 'yyMMdd');
      const randomSuffix = Math.random().toString(36).substring(2, 5).toUpperCase();
      const billId = `BILL-${dateStr}-${randomSuffix}`;
      const barcodeId = formData.barcodeId.trim() || `DMB-${dateStr}-${randomSuffix}`;
      
      const billData = {
        ...formData,
        billId,
        barcodeId,
        totalAmount,
        paidAmount: formData.paidAmount,
        pendingAmount,
        status: 'Received', 
        paymentStatus: status,
        repairStatus: 'Received',
        productName: formData.billType === 'Sales' ? formData.productName : `${formData.mobileBrand} ${formData.mobileModel}`,
      };
      
      const response = await api.bills.create(billData);
      
      // If it's a sales bill, also add it to the sales table for the report
      if (formData.billType === 'Sales') {
        try {
          await api.sales.create({
            productId: 0, // Manual sales bill
            productName: formData.productName,
            quantity: formData.quantity,
            totalPrice: totalAmount,
            date: format(new Date(), 'yyyy-MM-dd')
          });
        } catch (saleError) {
          console.error("Failed to record sale in report:", saleError);
          // We don't fail the whole bill if just the report record fails
        }
      }
      
      navigate(`/bills/${response.id}`);
    } catch (error) {
       alert(error instanceof Error ? error.message : "Bill generation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">New Repair</h1>
          <p className="text-slate-500">Create a new repair entry for a customer.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="btn btn-secondary gap-2"
          >
            <History className="w-5 h-5" />
            {showHistory ? 'Hide History' : 'Show History'}
          </button>
          {totalVisits > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-xl border border-emerald-200 animate-in zoom-in">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-xs font-black uppercase tracking-widest">
                Welcome Back! ({getOrdinal(totalVisits + 1)} Visit)
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="card p-8 space-y-6">
            {/* Bill Type Selection */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                <AlertCircle className="w-5 h-5 text-emerald-600" />
                Bill Category
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Select Bill Type</label>
                  <select
                    required
                    className="input"
                    value={formData.billType}
                    onChange={(e) => setFormData({ ...formData, billType: e.target.value })}
                  >
                    <option value="Service">Service Bill</option>
                    <option value="Sales">Sales Bill</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Customer Search Bar */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                <Search className="w-5 h-5 text-emerald-600" />
                Find Existing Customer
              </h2>
              <div className="relative">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by Name or Phone..."
                    className="input pl-10 h-12"
                    value={searchQuery}
                    onChange={(e) => handleCustomerSearch(e.target.value)}
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => { setSearchQuery(''); setSearchResults([]); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 rounded-full"
                    >
                      <X className="w-4 h-4 text-slate-400" />
                    </button>
                  )}
                </div>

                {/* Search Results Dropdown */}
                {searchResults.length > 0 && (
                  <div className="absolute z-50 left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2">
                    {searchResults.map((customer) => (
                      <button
                        key={customer.id}
                        type="button"
                        onClick={() => selectCustomer(customer)}
                        className="w-full text-left p-4 hover:bg-emerald-50 border-b border-slate-50 last:border-none transition-colors group"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-bold text-slate-900 group-hover:text-emerald-700">{customer.customerName}</p>
                            <p className="text-xs text-slate-500">{customer.phoneNumber}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{customer.barcode}</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {isSearching && (
                  <div className="absolute right-12 top-1/2 -translate-y-1/2">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-emerald-600 border-t-transparent"></div>
                  </div>
                )}
              </div>
            </div>

            {/* Customer Info */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                <User className="w-5 h-5 text-emerald-600" />
                Customer Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      placeholder="Enter 10 digit number"
                      className="input pl-10"
                      value={formData.phoneNumber}
                      onChange={handlePhoneChange}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Customer Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      className="input pl-10"
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Date of Birth (Optional)</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="date"
                      className="input pl-10"
                      value={formData.dob}
                      onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <textarea
                    placeholder="Customer Address"
                    rows={2}
                    className="input pl-10 pt-2"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Conditional Content Based on Bill Type */}
            {formData.billType === 'Service' ? (
              <>
                {/* Device Info */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <Smartphone className="w-5 h-5 text-emerald-600" />
                    Device Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Brand</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Samsung, iPhone"
                        className="input"
                        value={formData.mobileBrand}
                        onChange={(e) => setFormData({ ...formData, mobileBrand: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Model</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. S21 Ultra, 13 Pro"
                        className="input"
                        value={formData.mobileModel}
                        onChange={(e) => setFormData({ ...formData, mobileModel: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Fault Description</label>
                    <div className="relative">
                      <AlertCircle className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <textarea
                        required
                        placeholder="Describe the issue..."
                        rows={3}
                        className="input pl-10 pt-2"
                        value={formData.faultDescription}
                        onChange={(e) => setFormData({ ...formData, faultDescription: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Info (Service) */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <DollarSign className="w-5 h-5 text-emerald-600" />
                    Payment Details
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Repair Charge (₹)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        className="input"
                        value={formData.repairCharge}
                        onChange={(e) => setFormData({ ...formData, repairCharge: Number(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Paid Amount (₹)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        className="input"
                        value={formData.paidAmount}
                        onChange={(e) => setFormData({ ...formData, paidAmount: Number(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Sales Info */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <Smartphone className="w-5 h-5 text-emerald-600" />
                    Product Information
                  </h2>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Product Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tempered Glass, Charger"
                      className="input"
                      value={formData.productName}
                      onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Quantity</label>
                      <input
                        type="number"
                        required
                        min="1"
                        className="input"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Unit Price (₹)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        className="input"
                        value={formData.unitPrice}
                        onChange={(e) => setFormData({ ...formData, unitPrice: Number(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Info (Sales) */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <DollarSign className="w-5 h-5 text-emerald-600" />
                    Payment Details
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Total Amount (₹)</label>
                      <input
                        type="number"
                        readOnly
                        className="input bg-slate-50"
                        value={formData.quantity * formData.unitPrice}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Paid Amount (₹)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        className="input"
                        value={formData.paidAmount}
                        onChange={(e) => setFormData({ ...formData, paidAmount: Number(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}


            {/* Barcode Section (Common) */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Barcode className="w-5 h-5 text-emerald-600" />
                Barcode Identification
              </h2>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Barcode Number (Optional)</label>
                <div className="relative">
                  <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Scan or Enter Barcode... (Leave empty to auto-generate)"
                    className="input pl-10"
                    value={formData.barcodeId}
                    onChange={(e) => setFormData({ ...formData, barcodeId: e.target.value.toUpperCase() })}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn btn-primary py-4 text-lg gap-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
              ) : (
                <>
                  <Save className="w-6 h-6" />
                  Generate Bill
                </>
              )}
            </button>
          </form>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          {/* Summary Card */}
          <div className="card p-6 bg-emerald-900 text-white">
            <h3 className="text-emerald-200 text-xs font-bold uppercase tracking-widest mb-4">Bill Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-emerald-100/70">Total Charge</span>
                <span className="text-xl font-bold">₹{totalAmount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-emerald-100/70">Paid Amount</span>
                <span className="text-xl font-bold">₹{formData.paidAmount}</span>
              </div>
              <div className="h-px bg-emerald-800 my-2"></div>
              <div className="flex justify-between items-center">
                <span className="text-emerald-100 font-bold">Pending</span>
                <span className="text-2xl font-black text-emerald-400">₹{pendingAmount}</span>
              </div>
              <div className="mt-4 inline-block px-3 py-1 rounded-full bg-emerald-800 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                Status: {status}
              </div>
            </div>
          </div>

          {/* History Card */}
          {showHistory && (
            <div className="card p-6">
              <h3 className="text-slate-900 font-bold mb-4 flex items-center gap-2">
                <History className="w-4 h-4 text-emerald-600" />
                Customer History
              </h3>
              <div className="space-y-4">
                {customerHistory.length > 0 ? (
                  customerHistory.map((bill) => (
                    <div key={bill.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs font-bold text-slate-500">{bill.billId}</span>
                        <span className="text-[10px] text-slate-400">{format(new Date(bill.createdAt), 'dd MMM yyyy')}</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900">{bill.mobileBrand} {bill.mobileModel}</p>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-xs text-slate-500">₹{bill.repairCharge}</span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          bill.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {bill.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-slate-400 text-sm">
                    {formData.phoneNumber.length >= 10 ? 'No previous records found.' : 'Enter phone number to see history.'}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
