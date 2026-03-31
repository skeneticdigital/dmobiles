import { useState, useEffect } from 'react';
import { 
  Trash2, 
  RotateCcw, 
  Receipt, 
  Package, 
  Search,
  AlertCircle,
  X
} from 'lucide-react';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ConfirmModal from '../components/ConfirmModal';
import { api } from '../services/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Trash() {
  const [bills, setBills] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'bills' | 'products'>('bills');
  const [searchTerm, setSearchTerm] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{id: string, type: 'bills' | 'products'} | null>(null);

  const fetchTrash = async () => {
    try {
      const [billsData, productsData] = await Promise.all([
        api.trash.bills(),
        api.trash.products()
      ]);
      setBills(billsData);
      setProducts(productsData);
      setLoading(false);
    } catch (error) {
      console.error("Fetch trash error:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrash();
  }, []);

  const handleRestore = async (id: string, type: 'bills' | 'products') => {
    try {
      await api.trash.restore(type === 'bills' ? 'bill' : 'product', id);
      fetchTrash();
    } catch (error) {
       console.error("Restore error:", error);
    }
  };

  const handlePermanentDelete = async (id: string, type: 'bills' | 'products') => {
    setItemToDelete({ id, type });
    setIsConfirmOpen(true);
  };

  const confirmPermanentDelete = async () => {
    if (!itemToDelete) return;
    try {
      await api.trash.permanent(itemToDelete.type === 'bills' ? 'bill' : 'product', itemToDelete.id);
      setItemToDelete(null);
      setIsConfirmOpen(false);
      fetchTrash();
    } catch (error) {
       console.error("Permanent delete error:", error);
    }
  };

  const filteredItems = (activeTab === 'bills' ? bills : products).filter(item => {
    const search = searchTerm.toLowerCase();
    if (activeTab === 'bills') {
      return item.customerName.toLowerCase().includes(search) || 
             item.billId.toLowerCase().includes(search) ||
             item.phoneNumber.includes(search);
    } else {
      return item.name.toLowerCase().includes(search) || 
             item.category.toLowerCase().includes(search);
    }
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Trash Bin</h1>
          <p className="text-slate-500">Restore or permanently delete items.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab('bills')}
          className={cn(
            "px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
            activeTab === 'bills' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
          )}
        >
          <Receipt className="w-4 h-4" />
          Bills ({bills.length})
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={cn(
            "px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
            activeTab === 'products' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
          )}
        >
          <Package className="w-4 h-4" />
          Products ({products.length})
        </button>
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={`Search deleted ${activeTab}...`}
            className="input pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Items List */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {activeTab === 'bills' ? 'Bill Info' : 'Product Info'}
                </th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Deleted At</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-all group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                        {activeTab === 'bills' ? <Receipt className="w-5 h-5 text-slate-400" /> : <Package className="w-5 h-5 text-slate-400" />}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {activeTab === 'bills' ? item.customerName : item.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {activeTab === 'bills' ? `#${item.billId}` : item.category}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-600">
                      {item.deletedAt ? format(new Date(item.deletedAt), 'dd MMM yyyy, hh:mm a') : 'N/A'}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleRestore(item.id, activeTab)}
                        className="btn bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border-none py-1.5 px-3 text-xs gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Restore
                      </button>
                      <button
                        onClick={() => handlePermanentDelete(item.id, activeTab)}
                        className="btn bg-red-50 text-red-600 hover:bg-red-100 border-none py-1.5 px-3 text-xs gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Forever
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredItems.length === 0 && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
                <Trash2 className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Trash is empty</h3>
              <p className="text-slate-500">Deleted items will appear here.</p>
            </div>
          )}
        </div>
      </div>

      {/* Warning */}
      <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-bold text-amber-900">About Trash Bin</p>
          <p className="text-sm text-amber-700">
            Items in the trash can be restored to their original lists. 
            Deleting an item forever will permanently remove it from the database.
          </p>
        </div>
      </div>

      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmPermanentDelete}
        title="Delete Permanently?"
        message={`Are you sure you want to PERMANENTLY delete this ${itemToDelete?.type === 'bills' ? 'bill' : 'product'}? This action cannot be undone.`}
        confirmText="Delete Permanently"
      />
    </div>
  );
}
