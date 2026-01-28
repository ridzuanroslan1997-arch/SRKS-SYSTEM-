
import React from 'react';
import { BarChart3, TrendingUp, Users, Award, Target, FileBarChart } from 'lucide-react';

export const SecretaryAnalytics = () => {
  return (
    <div className="space-y-8 animate-fade-in">
       <div>
          <h2 className="text-2xl font-bold text-slate-800">Analitik & Data</h2>
          <p className="text-slate-500 text-sm">Rumusan prestasi kokurikulum sekolah bagi sesi 2026/2027.</p>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <div className="p-2.5 w-fit rounded-xl bg-indigo-50 text-indigo-600 mb-4"><Users size={20}/></div>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Keahlian Aktif</p>
             <h3 className="text-2xl font-bold text-slate-800">98.2%</h3>
             <p className="text-[10px] text-green-600 font-bold mt-2">+2.4% vs tahun lepas</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <div className="p-2.5 w-fit rounded-xl bg-green-50 text-green-600 mb-4"><TrendingUp size={20}/></div>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Purata Kehadiran</p>
             <h3 className="text-2xl font-bold text-slate-800">88.5%</h3>
             <p className="text-[10px] text-indigo-600 font-bold mt-2">Tertinggi: Uniform</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <div className="p-2.5 w-fit rounded-xl bg-orange-50 text-orange-600 mb-4"><Award size={20}/></div>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Pencapaian (Zon+)</p>
             <h3 className="text-2xl font-bold text-slate-800">42</h3>
             <p className="text-[10px] text-slate-400 font-bold mt-2">Sukan & Permainan</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <div className="p-2.5 w-fit rounded-xl bg-purple-50 text-purple-600 mb-4"><Target size={20}/></div>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Kepatuhan Rekod</p>
             <h3 className="text-2xl font-bold text-slate-800">92%</h3>
             <p className="text-[10px] text-red-600 font-bold mt-2">8 unit tertunda</p>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm min-h-[400px] flex flex-col items-center justify-center">
             <BarChart3 size={48} className="text-slate-200 mb-4" />
             <p className="text-slate-400 font-bold text-sm uppercase">Graf Kehadiran Mengikut Kategori</p>
             <div className="mt-8 flex gap-6 items-end h-32">
                <div className="w-12 bg-indigo-500 rounded-t-lg h-[80%]"></div>
                <div className="w-12 bg-blue-500 rounded-t-lg h-[60%]"></div>
                <div className="w-12 bg-purple-500 rounded-t-lg h-[95%]"></div>
             </div>
             <div className="mt-4 flex gap-8 text-[10px] font-bold text-slate-400 uppercase">
                <span>Uniform</span>
                <span>Kelab</span>
                <span>Sukan</span>
             </div>
          </div>
          <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm min-h-[400px] flex flex-col">
             <h3 className="font-bold text-slate-800 mb-6">Analisis Unit Paling Aktif</h3>
             <div className="space-y-6">
                {[
                  { name: 'Pengakap', score: 98, color: 'bg-indigo-500' },
                  { name: 'KRS', score: 94, color: 'bg-blue-500' },
                  { name: 'Bola Sepak', score: 88, color: 'bg-green-500' },
                  { name: 'Catur', score: 82, color: 'bg-purple-500' },
                ].map(u => (
                  <div key={u.name} className="space-y-2">
                     <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-600">{u.name}</span>
                        <span className="text-slate-400">{u.score}%</span>
                     </div>
                     <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${u.color} rounded-full`} style={{width: `${u.score}%`}}></div>
                     </div>
                  </div>
                ))}
             </div>
          </div>
       </div>
    </div>
  );
};
