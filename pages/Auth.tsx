import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { ArrowRight, CheckCircle, AlertTriangle } from 'lucide-react';

export const Login = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('teacher@moe.edu.my');
  const [role, setRole] = useState<UserRole>(UserRole.TEACHER);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await login(email, role);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-3xl shadow-xl shadow-slate-200/50">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl mx-auto flex items-center justify-center text-white font-bold text-xl mb-4 shadow-lg shadow-indigo-200">S</div>
          <h1 className="text-2xl font-bold text-slate-800">Selamat Kembali</h1>
          <p className="text-slate-500">Log masuk ke Sistem Kokurikulum SRKS</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Alamat Emel</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50/50 outline-none transition-all text-slate-700"
              placeholder="nama@sekolah.edu.my"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Peranan (Demo)</label>
            <select 
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none text-slate-700"
            >
              <option value={UserRole.TEACHER}>Guru Penasihat</option>
              <option value={UserRole.SECRETARY}>Setiausaha</option>
              <option value={UserRole.PK_KO}>PK Kokurikulum</option>
              <option value={UserRole.ADMIN}>Admin</option>
            </select>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
               <input type="checkbox" className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
               Ingat saya
            </label>
            <a href="#" className="text-indigo-600 font-medium hover:underline">Lupa kata laluan?</a>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading ? 'Sedang Log Masuk...' : <>Log Masuk <ArrowRight size={20} /></>}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-slate-500">
          Belum ada akaun? <span className="text-indigo-600 font-medium cursor-pointer">Daftar Sekolah</span>
        </div>
      </div>
    </div>
  );
};