import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Billing from './pages/Billing';
import BillList from './pages/BillList';
import BillDetail from './pages/BillDetail';
import AddCustomer from './pages/AddCustomer';
import Settings from './pages/Settings';
import AdminScan from './pages/AdminScan';
import Login from './pages/Login';
import PublicPortal from './pages/PublicPortal';
import Trash from './pages/Trash';
import ErrorBoundary from './components/ErrorBoundary';
import Sales from './pages/Sales';
import Scan from './pages/Scan';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for local admin login
    const localAdmin = localStorage.getItem('shoppro_admin_logged_in') === 'true';
    if (localAdmin) {
      setUser({ email: 'skeneticdigital@gmail.com', displayName: 'Admin' });
    } else {
      setUser(null);
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          {/* Public Scan Page */}
          <Route path="/scan/:billId" element={<Scan />} />
          <Route path="/portal" element={<PublicPortal />} />
          
          {/* Auth Routes */}
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
          
          {/* Protected Admin Routes */}
          <Route element={user ? <Layout user={user} /> : <Navigate to="/login" />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add-customer" element={<AddCustomer />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/bills" element={<BillList />} />
            <Route path="/bills/:billId" element={<BillDetail />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/scan-bill" element={<AdminScan />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/trash" element={<Trash />} />
          </Route>
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}
