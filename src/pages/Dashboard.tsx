import { useEffect, useState } from 'react';
import { 
  Users, 
  Receipt, 
  DollarSign, 
  Clock, 
  TrendingUp, 
  AlertCircle,
  ChevronRight,
  Plus,
  Search,
  Cake,
  MessageCircle
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { format, startOfDay, endOfDay } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { api } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBills: 0,
    totalIncome: 0,
    totalPending: 0,
    todayBills: 0,
    todayIncome: 0,
  });
  const [recentBills, setRecentBills] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [todayBirthdays, setTodayBirthdays] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [barcodeSearch, setBarcodeSearch] = useState('');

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

  const fetchData = async () => {
    try {
      // 1. Fetch Bills
      const bills = await api.bills.list();
      setRecentBills(bills.slice(0, 5));

      // 2. Fetch Customers for birthdays
      const customers = await api.customers.list();
      const todayMonthDay = format(new Date(), 'MM-dd');
      const birthdays = customers.filter((c: any) => {
        if (!c.dob) return false;
        return c.dob.slice(5) === todayMonthDay;
      });
      setTodayBirthdays(birthdays);

      // 3. Fetch Products for low stock
      const products = await api.products.list();
      setLowStockProducts(products.filter((p: any) => p.stock < 5));

      // 4. Calculate Stats
      const totalIncome = bills.reduce((sum: number, b: any) => sum + (Number(b.paidAmount) || 0), 0);
      const totalPending = bills.reduce((sum: number, b: any) => sum + (Number(b.pendingAmount) || 0), 0);
      
      const today = new Date();
      const todayStart = startOfDay(today);
      const todayEnd = endOfDay(today);
      
      const todayBillsList = bills.filter((b: any) => {
        const date = new Date(b.createdAt);
        return date >= todayStart && date <= todayEnd;
      });
      
      const todayIncome = todayBillsList.reduce((sum: number, b: any) => sum + (Number(b.paidAmount) || 0), 0);

      setStats({
        totalBills: bills.length,
        totalIncome,
        totalPending,
        todayBills: todayBillsList.length,
        todayIncome,
      });

      // 5. Chart Data
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const start = startOfDay(d);
        const end = endOfDay(d);
        const dayBills = bills.filter((b: any) => {
          const date = new Date(b.createdAt);
          return date >= start && date <= end;
        });
        return {
          name: format(d, 'EEE'),
          income: dayBills.reduce((sum: number, b: any) => sum + (Number(b.paidAmount) || 0), 0),
        };
      });
      setChartData(last7Days);

    } catch (error) {
       console.error("Dashboard fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const statCards = [
    { title: 'Total Bills', value: stats.totalBills, icon: Receipt, color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'Total Income', value: `₹${stats.totalIncome.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { title: 'Total Pending', value: `₹${stats.totalPending.toLocaleString()}`, icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
    { title: 'Today Bills', value: stats.todayBills, icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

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
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500">Welcome back to Shop Pro Admin Panel.</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Barcode Scanner Input */}
          <form onSubmit={handleBarcodeSearch} className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
            </div>
            <input
              type="text"
              value={barcodeSearch}
              onChange={(e) => setBarcodeSearch(e.target.value)}
              placeholder="Scan Barcode..."
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 w-64 transition-all"
              autoFocus
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <div className="px-1.5 py-0.5 bg-slate-100 text-[10px] font-bold text-slate-400 rounded border border-slate-200">
                ENTER
              </div>
            </div>
          </form>

          <Link to="/billing" className="btn btn-primary gap-2">
            <Plus className="w-5 h-5" />
            New Repair
          </Link>
        </div>
      </div>

      {/* Alerts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Alerts */}
        {lowStockProducts.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 animate-in fade-in slide-in-from-top-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Low Stock Alerts</h2>
                  <p className="text-sm text-slate-500">Items running low on stock.</p>
                </div>
              </div>
              <Link to="/inventory" className="text-sm font-bold text-amber-600 hover:text-amber-700">Manage</Link>
            </div>
            <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2">
              {lowStockProducts.map((product) => (
                <div key={product.id} className="bg-white p-3 rounded-xl border border-amber-100 flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-900 truncate">{product.name}</p>
                  <p className="text-sm font-black text-amber-600">{product.stock}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Today's Birthdays */}
        {todayBirthdays.length > 0 && (
          <div className="bg-pink-50 border border-pink-200 rounded-3xl p-6 animate-in fade-in slide-in-from-top-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-pink-100 rounded-xl">
                  <Cake className="w-5 h-5 text-pink-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Today's Birthdays</h2>
                  <p className="text-sm text-slate-500">Wish your customers a happy birthday!</p>
                </div>
              </div>
            </div>
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {todayBirthdays.map((customer) => (
                <div 
                  key={customer.id} 
                  className="bg-white p-4 rounded-2xl border border-pink-100 flex items-center justify-between hover:shadow-lg hover:border-pink-300 transition-all group"
                >
                  <div className="flex-1">
                    <p className="text-sm font-black text-slate-900 uppercase italic tracking-tight">{customer.customerName}</p>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{customer.phoneNumber}</p>
                    {customer.mobileBrand && (
                      <p className="text-[9px] text-pink-600 font-bold uppercase mt-1 italic">{customer.mobileBrand} User</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        const cleanPhone = customer.phoneNumber.replace(/\D/g, '');
                        const fullPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
                        const message = encodeURIComponent(`Happy Birthday ${customer.customerName}! 🎂✨ We wish you a wonderful year ahead. From D mobiles.`);
                        window.open(`https://wa.me/${fullPhone}?text=${message}`, '_blank');
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Wish
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => (
          <div key={i} className="card p-6 flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${card.bg}`}>
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{card.title}</p>
              <p className="text-2xl font-bold text-slate-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Income Chart */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              Weekly Income
            </h2>
            <p className="text-sm text-slate-500">Last 7 Days</p>
          </div>
          <div className="h-[300px] w-full relative">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(val) => [`₹${val}`, 'Income']}
                />
                <Bar dataKey="income" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 6 ? '#059669' : '#10b981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Bills */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-900">Recent Bills</h2>
            <Link to="/bills" className="text-sm font-medium text-emerald-600 hover:text-emerald-700">View All</Link>
          </div>
          <div className="space-y-4">
            {recentBills.map((bill) => (
              <Link 
                key={bill.id} 
                to={`/bills/${bill.id}`}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100"
              >
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs">
                  {bill.customerName[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{bill.customerName}</p>
                  <p className="text-xs text-slate-500 truncate">{bill.mobileBrand} {bill.mobileModel}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900">₹{bill.repairCharge}</p>
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${
                    bill.status === 'Paid' ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {bill.status}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300" />
              </Link>
            ))}
            {recentBills.length === 0 && (
              <div className="text-center py-8 text-slate-400">
                No bills found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
