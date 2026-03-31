import { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  Eye, 
  Phone, 
  Calendar,
  Download,
  CheckCircle2,
  Clock,
  AlertCircle,
  Barcode
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { generateBillPDF } from '../utils/pdfGenerator';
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

export default function BillList() {
  const navigate = useNavigate();
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [barcodeSearch, setBarcodeSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [billToDelete, setBillToDelete] = useState<string | null>(null);

  const fetchBills = async () => {
    try {
      const data = await api.bills.list();
      setBills(data);
      setLoading(false);
    } catch (error) {
       console.error("Fetch bills error:", error);
       setLoading(false);
    }
  };

  const handleBarcodeSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeSearch.trim()) return;

    try {
      const bill = await api.bills.barcode(barcodeSearch.trim());
      if (bill) {
        navigate(`/bills/${bill.id}`);
      } else {
        alert('No bill found with this barcode/ID');
        setBarcodeSearch('');
      }
    } catch (error) {
       console.error("Barcode lookup error:", error);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const handleDelete = async (id: string) => {
    setBillToDelete(id);
    setIsConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!billToDelete) return;
    try {
      await api.bills.delete(billToDelete);
      fetchBills(); // Refresh list
      setBillToDelete(null);
      setIsConfirmOpen(false);
    } catch (error) {
       alert(error instanceof Error ? error.message : "Delete failed");
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await api.bills.update(id, { repairStatus: newStatus });
      fetchBills(); // Refresh list
    } catch (error) {
       alert(error instanceof Error ? error.message : "Update failed");
    }
  };

  const filteredBills = bills.filter(bill => {
    if (bill.isDeleted) return false;

    const matchesSearch = 
      bill.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.phoneNumber.includes(searchTerm) ||
      bill.billId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (bill.barcodeId && bill.barcodeId.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'All' || bill.status === statusFilter;
    const matchesDate = !dateFilter || format(new Date(bill.createdAt), 'yyyy-MM-dd') === dateFilter;
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Paid': return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'Pending': return <AlertCircle className="w-4 h-4 text-amber-600" />;
      case 'Partially Paid': return <Clock className="w-4 h-4 text-blue-600" />;
      default: return null;
    }
  };

  const getRepairStatusColor = (status: string) => {
    switch (status) {
      case 'Received': return 'bg-slate-100 text-slate-600';
      case 'Checking': return 'bg-amber-100 text-amber-600';
      case 'Repairing': return 'bg-blue-100 text-blue-600';
      case 'Completed': return 'bg-emerald-100 text-emerald-600';
      case 'Delivered': return 'bg-purple-100 text-purple-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Manage Bills</h1>
          <p className="text-slate-500">View and manage all customer repair bills.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/scan-bill')}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
          >
            <Barcode className="w-5 h-5" />
            <span>Scan</span>
          </button>
          <Link
            to="/billing"
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Edit2 className="w-5 h-5" />
            <span>New Bill</span>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Name, Phone or Bill ID..."
            className="input pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="relative">
          <form onSubmit={handleBarcodeSearch} className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Barcode className="h-4 w-4 text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
            </div>
            <input
              type="text"
              value={barcodeSearch}
              onChange={(e) => setBarcodeSearch(e.target.value)}
              placeholder="Scan Barcode..."
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 w-full transition-all"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <div className="px-1.5 py-0.5 bg-slate-100 text-[10px] font-bold text-slate-400 rounded border border-slate-200">
                SCAN
              </div>
            </div>
          </form>
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <select
            className="input pl-10 appearance-none"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Partially Paid">Partially Paid</option>
          </select>
        </div>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="date"
            className="input pl-10"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </div>
      </div>

      {/* Bills Table/Cards */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Bill ID</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Item/Device</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Repair</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBills.map((bill) => (
                <tr key={bill.id} className="hover:bg-slate-50/50 transition-all group">
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-slate-900">{bill.billId}</span>
                    <p className="text-[10px] text-slate-400">{format(new Date(bill.createdAt), 'dd MMM yyyy')}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                      bill.billType === 'Sales' ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
                    )}>
                      {bill.billType || 'Service'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{bill.customerName}</p>
                      {bill.visitCount > 0 && (
                        <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 text-[8px] font-black uppercase tracking-widest rounded-md border border-emerald-200">
                          {getOrdinal(bill.visitCount)} Visit
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {bill.phoneNumber}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    {bill.billType === 'Sales' ? (
                      <>
                        <p className="text-sm font-medium text-slate-700">{bill.productName}</p>
                        <p className="text-xs text-slate-400">Qty: {bill.quantity}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-slate-700">{bill.mobileBrand} {bill.mobileModel}</p>
                        <p className="text-xs text-slate-400 truncate max-w-[150px]">{bill.faultDescription}</p>
                      </>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-900">
                      ₹{bill.totalAmount || (bill.billType === 'Sales' ? (bill.quantity * bill.unitPrice) : bill.repairCharge)}
                    </p>
                    {bill.pendingAmount > 0 && (
                      <p className="text-[10px] text-red-500 font-bold">Due: ₹{bill.pendingAmount}</p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5">
                      {getStatusIcon(bill.status)}
                      <span className={cn(
                        "text-xs font-bold",
                        bill.status === 'Paid' ? 'text-emerald-600' : 'text-amber-600'
                      )}>
                        {bill.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      className={cn(
                        "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full border-none focus:ring-0 cursor-pointer",
                        getRepairStatusColor(bill.repairStatus)
                      )}
                      value={bill.repairStatus}
                      onChange={(e) => handleUpdateStatus(bill.id, e.target.value)}
                    >
                      <option value="Received">Received</option>
                      <option value="Checking">Checking</option>
                      <option value="Repairing">Repairing</option>
                      <option value="Completed">Completed</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link 
                        to={`/bills/${bill.id}`}
                        className="p-2 rounded-lg hover:bg-emerald-50 text-emerald-600 transition-all"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link 
                        to={`/bills/${bill.id}?edit=true`}
                        className="p-2 rounded-lg hover:bg-amber-50 text-amber-600 transition-all"
                        title="Edit Bill"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button 
                        onClick={() => generateBillPDF(bill)}
                        className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-all"
                        title="Download PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(bill.id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-red-600 transition-all"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredBills.length === 0 && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
                <Search className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No bills found</h3>
              <p className="text-slate-500">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      </div>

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
