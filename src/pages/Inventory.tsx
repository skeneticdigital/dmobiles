import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  ShoppingCart, 
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  X,
  Save,
  Minus,
  Check,
  CheckCircle2
} from 'lucide-react';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ConfirmModal from '../components/ConfirmModal';
import { api } from '../services/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Inventory() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [sellQuantity, setSellQuantity] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: 0,
    stock: 0,
    description: ''
  });

  const fetchProducts = async () => {
    try {
      const data = await api.products.list();
      setProducts(data);
      setLoading(false);
    } catch (error) {
      console.error("Fetch products error:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (selectedProduct) {
        await api.products.update(selectedProduct.id, formData);
        setToast({ message: 'Product updated successfully!', type: 'success' });
      } else {
        await api.products.create(formData);
        setToast({ message: 'Product added successfully!', type: 'success' });
      }
      setIsModalOpen(false);
      resetForm();
      fetchProducts(); // Refresh list
      setTimeout(() => setToast(null), 3000);
    } catch (error) {
      setToast({ message: 'Failed to save product. Please try again.', type: 'error' });
      setTimeout(() => setToast(null), 3000);
      console.error("Save product error:", error);
    }
  };

  const handleDelete = async (id: string) => {
    setProductToDelete(id);
    setIsConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await api.products.delete(productToDelete);
      fetchProducts(); // Refresh list
      setProductToDelete(null);
      setIsConfirmOpen(false);
    } catch (error) {
      console.error("Delete product error:", error);
    }
  };

  const handleSell = async () => {
    if (!selectedProduct || sellQuantity > selectedProduct.stock) return;
    
    try {
      const totalPrice = selectedProduct.price * sellQuantity;
      const saleData = {
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        quantity: sellQuantity,
        totalPrice,
        date: format(new Date(), 'yyyy-MM-dd'),
      };
      
      // Add sale record
      await api.sales.create(saleData);
      
      // Update stock
      await api.products.update(selectedProduct.id, {
        ...selectedProduct,
        stock: selectedProduct.stock - sellQuantity
      });
      
      fetchProducts(); // Refresh list
      setIsSellModalOpen(false);
      setSellQuantity(1);
      setSelectedProduct(null);
      setToast({ message: 'Sale recorded successfully!', type: 'success' });
      setTimeout(() => setToast(null), 3000);
    } catch (error) {
      console.error("Sale error:", error);
      setToast({ message: 'Failed to record sale.', type: 'error' });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', category: '', price: 0, stock: 0, description: '' });
    setSelectedProduct(null);
  };

  const filteredProducts = products.filter(p => {
    if (p.isDeleted) return false;
    return p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           p.category.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Stats Summary
  const activeProducts = products.filter(p => !p.isDeleted);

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
          <h1 className="text-3xl font-bold text-slate-900">Inventory</h1>
          <p className="text-slate-500">Manage products, accessories and spare parts.</p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="btn btn-primary gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Product
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="card p-6 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-blue-50">
            <Package className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Products</p>
            <p className="text-2xl font-bold text-slate-900">{activeProducts.length}</p>
          </div>
        </div>
        <div className="card p-6 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-amber-50">
            <AlertTriangle className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Low Stock</p>
            <p className="text-2xl font-bold text-slate-900">{activeProducts.filter(p => p.stock < 5).length}</p>
          </div>
        </div>
        <div className="card p-6 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-emerald-50">
            <TrendingUp className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Value</p>
            <p className="text-2xl font-bold text-slate-900">₹{activeProducts.reduce((sum, p) => sum + (p.price * p.stock), 0).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card p-4 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search products..."
            className="input pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <div key={product.id} className="card group hover:border-emerald-200 transition-all">
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div className="bg-slate-100 p-2 rounded-xl group-hover:bg-emerald-50 transition-all">
                  <Package className="w-6 h-6 text-slate-600 group-hover:text-emerald-600" />
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={() => { setSelectedProduct(product); setFormData(product); setIsModalOpen(true); }}
                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(product.id)}
                    className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div>
                <h3 className="font-bold text-slate-900 truncate">{product.name}</h3>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{product.category}</p>
              </div>

              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Price</p>
                  <p className="text-xl font-black text-slate-900">₹{product.price}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Stock</p>
                  <p className={cn(
                    "text-lg font-black",
                    product.stock < 5 ? "text-amber-600" : "text-slate-900"
                  )}>{product.stock}</p>
                </div>
              </div>

              <button 
                onClick={() => { setSelectedProduct(product); setIsSellModalOpen(true); }}
                disabled={product.stock === 0}
                className="w-full btn btn-primary gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                Sell Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="card w-full max-w-md p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">{selectedProduct ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-lg hover:bg-slate-100">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Product Name</label>
                <input 
                  required 
                  className="input" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Category</label>
                <input 
                  required 
                  className="input" 
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Price (₹)</label>
                  <input 
                    type="number" 
                    required 
                    className="input" 
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Initial Stock</label>
                  <input 
                    type="number" 
                    required 
                    className="input" 
                    value={formData.stock}
                    onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Description</label>
                <textarea 
                  className="input" 
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>
              <button type="submit" className="w-full btn btn-primary py-3 gap-2">
                <Save className="w-5 h-5" />
                {selectedProduct ? 'Update Product' : 'Save Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Sell Modal */}
      {isSellModalOpen && selectedProduct && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="card w-full max-w-sm p-8 space-y-6">
            <div className="text-center">
              <div className="inline-flex p-4 bg-emerald-50 rounded-2xl mb-4">
                <ShoppingCart className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Sell Product</h2>
              <p className="text-slate-500">{selectedProduct.name}</p>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-center gap-6">
                <button 
                  onClick={() => setSellQuantity(Math.max(1, sellQuantity - 1))}
                  className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-all"
                >
                  <Minus className="w-6 h-6 text-slate-600" />
                </button>
                <span className="text-4xl font-black text-slate-900">{sellQuantity}</span>
                <button 
                  onClick={() => setSellQuantity(Math.min(selectedProduct.stock, sellQuantity + 1))}
                  className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-all"
                >
                  <Plus className="w-6 h-6 text-slate-600" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Unit Price</span>
                  <span className="font-bold text-slate-900">₹{selectedProduct.price}</span>
                </div>
                <div className="flex justify-between text-lg">
                  <span className="font-bold text-slate-900">Total Amount</span>
                  <span className="font-black text-emerald-600">₹{selectedProduct.price * sellQuantity}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setIsSellModalOpen(false)}
                  className="flex-1 btn btn-secondary py-3"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSell}
                  className="flex-[2] btn btn-primary py-3 gap-2"
                >
                  <Check className="w-5 h-5" />
                  Confirm Sale
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDelete}
        title="Move to Trash?"
        message="Are you sure you want to move this product to the trash? You can restore it later from the Trash Bin."
        confirmText="Move to Trash"
      />

      {toast && (
        <div className={cn(
          "fixed bottom-6 right-6 px-6 py-3 rounded-xl shadow-2xl z-[200] animate-in fade-in slide-in-from-bottom-4",
          toast.type === 'success' ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
        )}>
          <div className="flex items-center gap-3">
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            <span className="font-bold">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
