import React, { useState } from 'react';
import { Smartphone, LogIn, Mail, Lock, Eye, EyeOff, Wrench } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await api.auth.login({ username, password });
      if (result.token) {
        localStorage.setItem('shoppro_admin_logged_in', 'true');
        localStorage.setItem('shoppro_auth_token', result.token);
        window.location.href = '/'; // Force reload to pick up the change in App.tsx
      } else {
        setError('Invalid login response.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to login. Please check your credentials.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-4 bg-emerald-600 rounded-3xl shadow-xl shadow-emerald-200 mb-6">
            <Smartphone className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">D mobiles</h1>
          <p className="text-slate-500 font-medium">Mobile Repair Shop Management</p>
        </div>

        <div className="card p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Admin Login</h2>
          
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm font-medium border border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                <Mail className="w-3 h-3" /> Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input"
                placeholder="Admin"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                <Lock className="w-3 h-3" /> Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pr-12"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-emerald-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn btn-primary py-3 gap-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400 uppercase tracking-widest font-bold">
            Secure Admin Access Only
          </p>

          <div className="mt-8 pt-8 border-t border-slate-100">
            <Link 
              to="/portal" 
              className="flex items-center justify-center gap-3 py-4 px-6 bg-slate-900 rounded-2xl text-white font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
            >
              <Wrench className="w-5 h-5 text-emerald-400" />
              Technician Portal
            </Link>
            <p className="mt-4 text-center text-[10px] text-slate-400 uppercase tracking-widest font-bold">
              Public Access for Service Personnel
            </p>
          </div>
        </div>
        
        <p className="text-center mt-8 text-slate-400 text-sm">
          &copy; 2026 D mobiles.
        </p>
      </div>
    </div>
  );
}
