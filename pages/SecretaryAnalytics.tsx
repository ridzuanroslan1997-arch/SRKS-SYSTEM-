
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';
import { TrendingUp, Users, Award, Target, FileBarChart, Download, Calendar } from 'lucide-react';

const ATTENDANCE_DATA = [
  { name: 'Jan', uniform: 85, club: 78, sport: 82 },
  { name: 'Feb', uniform: 88, club: 80, sport: 85 },
  { name: 'Mac', uniform: 92, club: 82, sport: 89 },
  { name: 'Apr', uniform: 90, club: 85, sport: 92 },
  { name: 'Mei', uniform: 94, club: 88, sport: 90 },
  { name: 'Jun', uniform: 95, club: 86, sport: 94 },
];

const UNIT_DISTRIBUTION = [
  { name: 'Uniform', value: 8, color: '#4f46e5' },
  { name: 'Kelab', value: 10, color: '#10b981' },
  { name: 'Sukan', value: 6, color: '#f59e0b' },
];

const COMPLETION_RATE = [
  { name: 'Hadir', value: 92 },
  { name: 'Aktiviti', value: 88 },
  { name: 'Laporan', value: 75 },
  { name: 'Minit', value: 60 },
];

export const SecretaryAnalytics = () => {
  return (
    <div className="space-y-8 animate-fade-in pb-10">
       <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Analitik Kokurikulum Sekolah</h2>
            <p className="text-slate-500 text-sm">Prestasi keseluruhan sesi akademik 2026/2027.</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50">
             <Download size={18} /> Eksport Laporan Penuh
          </button>
       </div>

       {/* Top KPI row */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <div className="p-2.5 w-fit rounded-xl bg-indigo-50 text-indigo-600 mb-4"><Users size={20}/></div>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Ahli Aktif</p>
             <h3 className="text-2xl font-bold text-slate-800">1,120</h3>
             <p className="text-[10px] text-green-600 font-bold mt-2">98% daripada jumlah murid</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <div className="p-2.5 w-fit rounded-xl bg-green-50 text-green-600 mb-4"><TrendingUp size={20}/></div>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Purata Kehadiran</p>
             <h3 className="text-2xl font-bold text-slate-800">89.4%</h3>
             <p className="text-[10px] text-indigo-600 font-bold mt-2">+3.2% berbanding bulan lepas</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <div className="p-2.5 w-fit rounded-xl bg-orange-50 text-orange-600 mb-4"><Award size={20}/></div>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Sijil Dijana</p>
             <h3 className="text-2xl font-bold text-slate-800">452</h3>
             <p className="text-[10px] text-slate-400 font-bold mt-2">Pencapaian Peringkat Daerah+</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
             <div className="p-2.5 w-fit rounded-xl bg-purple-50 text-purple-600 mb-4"><Target size={20}/></div>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Kepatuhan Rekod</p>
             <h3 className="text-2xl font-bold text-slate-800">72%</h3>
             <p className="text-[10px] text-red-600 font-bold mt-2">6 unit memerlukan tindakan</p>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart: Attendance Trends */}
          <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
             <div className="flex justify-between items-center mb-8">
                <h3 className="font-bold text-slate-800">Trend Kehadiran Mengikut Kategori</h3>
                <div className="flex gap-4">
                   <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-indigo-600 rounded-full"></div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Uniform</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Kelab</span>
                   </div>
                </div>
             </div>
             <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={ATTENDANCE_DATA}>
                      <defs>
                         <linearGradient id="colorUniform" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                         </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                      <Tooltip 
                         contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                      />
                      <Area type="monotone" dataKey="uniform" stroke="#4f46e5" fillOpacity={1} fill="url(#colorUniform)" strokeWidth={3} />
                      <Area type="monotone" dataKey="sport" stroke="#10b981" fillOpacity={0} strokeWidth={3} strokeDasharray="5 5" />
                   </AreaChart>
                </ResponsiveContainer>
             </div>
          </div>

          {/* Side Chart: Unit Distribution */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center">
             <h3 className="font-bold text-slate-800 w-full mb-8">Pembahagian Unit</h3>
             <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                      <Pie
                         data={UNIT_DISTRIBUTION}
                         innerRadius={60}
                         outerRadius={80}
                         paddingAngle={5}
                         dataKey="value"
                      >
                         {UNIT_DISTRIBUTION.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                         ))}
                      </Pie>
                      <Tooltip />
                   </PieChart>
                </ResponsiveContainer>
             </div>
             <div className="space-y-3 w-full mt-6">
                {UNIT_DISTRIBUTION.map((item, idx) => (
                   <div key={idx} className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-2">
                         <div className="w-2 h-2 rounded-full" style={{backgroundColor: item.color}}></div>
                         <span className="text-slate-600 font-medium">{item.name}</span>
                      </div>
                      <span className="font-bold text-slate-800">{item.value} Unit</span>
                   </div>
                ))}
             </div>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Detailed Statistics Table */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
             <h3 className="font-bold text-slate-800 mb-6">Unit Paling Aktif (Top 5)</h3>
             <div className="space-y-6">
                {[
                  { name: 'Pengakap', progress: 98, color: 'bg-indigo-600' },
                  { name: 'Kelab Robotik', progress: 94, color: 'bg-emerald-500' },
                  { name: 'Bola Sepak', progress: 89, color: 'bg-amber-500' },
                  { name: 'Persatuan Sains', progress: 85, color: 'bg-blue-500' },
                  { name: 'KRS', progress: 82, color: 'bg-indigo-400' },
                ].map((unit, i) => (
                  <div key={i} className="space-y-2">
                     <div className="flex justify-between items-end">
                        <span className="text-sm font-bold text-slate-700">{unit.name}</span>
                        <span className="text-xs font-bold text-slate-400">{unit.progress}%</span>
                     </div>
                     <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${unit.color} rounded-full transition-all duration-1000`} style={{width: `${unit.progress}%`}}></div>
                     </div>
                  </div>
                ))}
             </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
             <h3 className="font-bold text-slate-800 mb-6">Status Pengisian Data</h3>
             <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={COMPLETION_RATE}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold'}} />
                      <YAxis axisLine={false} tickLine={false} hide />
                      <Tooltip />
                      <Bar dataKey="value" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={40} />
                   </BarChart>
                </ResponsiveContainer>
             </div>
             <p className="text-[10px] text-slate-400 font-bold uppercase text-center mt-4 tracking-widest">Peratusan Unit Yang Selesai Mengisi</p>
          </div>
       </div>
    </div>
  );
};
