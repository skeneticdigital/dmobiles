import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  ShoppingCart, 
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter
} from 'lucide-react';
import { format, startOfDay, endOfDay, startOfMonth, endOfMonth, subDays } from 'date-fns';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../services/api';

interface Sale {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  date: string;
  createdAt: string;
}

export default function Sales() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [stats, setStats] = useState({
    dailyTotal: 0,
    monthlyTotal: 0,
    dailyCount: 0,
  });
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const salesData = await api.sales.list() as Sale[];
        setSales(salesData);
        
        // Calculate Stats
        const today = dateFilter;
        const normalizedTodaySales = salesData.map(s => {
          // Use format(new Date(...)) to respect local timezone instead of toISOString() which shifts to UTC
          return {
            ...s,
            dateOnly: format(new Date(s.date), 'yyyy-MM-dd')
          };
        });
        
        const todaySales = normalizedTodaySales.filter(s => s.dateOnly === today);
        const dailyTotal = todaySales.reduce((sum, s) => sum + Number(s.totalPrice), 0);
        
        const currentMonth = format(new Date(dateFilter), 'yyyy-MM');
        const monthlySales = normalizedTodaySales.filter(s => s.dateOnly.startsWith(currentMonth));
        const monthlyTotal = monthlySales.reduce((sum, s) => sum + s.totalPrice, 0);

        setStats({
          dailyTotal,
          monthlyTotal,
          dailyCount: todaySales.length,
        });

        // Chart Data (last 14 days)
        const last14Days = Array.from({ length: 14 }, (_, i) => {
          const d = subDays(new Date(dateFilter), 13 - i);
          const dateStr = format(d, 'yyyy-MM-dd');
          const daySales = normalizedTodaySales.filter(s => s.dateOnly === dateStr);
          return {
            name: format(d, 'dd MMM'),
            total: daySales.reduce((sum, s) => sum + s.totalPrice, 0),
          };
        });
        setChartData(last14Days);
        setLoading(false);
      } catch (error) {
        console.error("Fetch sales error:", error);
        setLoading(false);
      }
    };

    fetchSales();
  }, [dateFilter]);

  const filteredSales = sales.map(s => {
    return {
      ...s,
      dateOnly: format(new Date(s.date), 'yyyy-MM-dd')
    };
  }).filter(s => s.dateOnly === dateFilter);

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
          <h1 className="text-3xl font-bold text-slate-900">Sales Report</h1>
          <p className="text-slate-500">Track daily and monthly product sales performance.</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
          <button 
            onClick={() => {
              const d = new Date(dateFilter);
              d.setDate(d.getDate() - 1);
              setDateFilter(format(d, 'yyyy-MM-dd'));
            }}
            className="p-2 rounded-xl hover:bg-slate-50 text-slate-600"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 px-4 font-bold text-slate-900">
            <Calendar className="w-4 h-4 text-emerald-600" />
            {format(new Date(dateFilter), 'dd MMMM yyyy')}
          </div>
          <button 
            onClick={() => {
              const d = new Date(dateFilter);
              d.setDate(d.getDate() + 1);
              setDateFilter(format(d, 'yyyy-MM-dd'));
            }}
            className="p-2 rounded-xl hover:bg-slate-50 text-slate-600"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="card p-6 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-emerald-50">
            <DollarSign className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Daily Sales</p>
            <p className="text-2xl font-bold text-slate-900">₹{stats.dailyTotal.toLocaleString()}</p>
          </div>
        </div>
        <div className="card p-6 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-blue-50">
            <ShoppingCart className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Items Sold Today</p>
            <p className="text-2xl font-bold text-slate-900">{stats.dailyCount}</p>
          </div>
        </div>
        <div className="card p-6 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-purple-50">
            <TrendingUp className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Monthly Revenue</p>
            <p className="text-2xl font-bold text-slate-900">₹{stats.monthlyTotal.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales Chart */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              Sales Trend
            </h2>
            <p className="text-sm text-slate-500">Last 14 Days</p>
          </div>
          <div className="h-[300px] w-full relative">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(val) => [`₹${val}`, 'Sales']}
                />
                <Area 
                  type="monotone" 
                  dataKey="total" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorTotal)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Sales List */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-emerald-600" />
            Daily Sales List
          </h2>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredSales.map((sale) => (
              <div key={sale.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                <div>
                  <p className="text-sm font-bold text-slate-900">{sale.productName}</p>
                  <p className="text-xs text-slate-500">Qty: {sale.quantity} · {format(new Date(sale.createdAt), 'hh:mm a')}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-emerald-600">₹{sale.totalPrice}</p>
                </div>
              </div>
            ))}
            {filteredSales.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm font-medium">No sales recorded for this date.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
