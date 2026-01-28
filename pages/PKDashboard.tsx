
import React from 'react';
import { 
  FileCheck, 
  AlertTriangle, 
  Users, 
  UserCheck, 
  ShieldCheck, 
  Inbox, 
  ArrowRight,
  TrendingUp,
  Clock,
  MoreVertical,
  CalendarCheck
} from 'lucide-react';

const KPICard = ({ title, value, subtitle, icon, color, trend }: any) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
    <div className={`absolute top-0 right-0 w-24 h-24 rounded-full -mr-8 -mt-8 opacity-10 group-hover:scale-110 transition-transform ${color.replace('text-', 'bg-')}`}></div>
    <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-2xl ${color.replace('text-', 'bg-').replace('600', '50')} ${color}`}>
                {icon}
            </div>
            {trend && <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">{trend}</span>}
        </div>
        <h3 className="text-3xl font-black text-slate-800 mb-1">{value}</h3>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title}</p>
        <p className="text-[10px] text-slate-400 mt-2 font-medium">{subtitle}</p>
    </div>
  </div>
);

export const PKDashboard = ({ onNavigate }: { onNavigate: (page: string) => void }) => {
  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Papan Pemuka PK</h2>
          <p className="text-slate-500 font-medium">Laporan Status Semasa & Kesediaan Audit Sekolah</p>
        </div>
        <div className="flex gap-3">
           <button onClick={() => onNavigate('compliance')} className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all text-sm flex items-center gap-2">
              <ShieldCheck size={18} /> Semak Audit
           </button>
           <button onClick={() => onNavigate('incoming')} className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all text-sm flex items-center gap-2">
              <Inbox size={18} /> Semak 3 Laporan Baru
           </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <KPICard 
            title="Laporan Menunggu" 
            value="3" 
            subtitle="Memerlukan kelulusan segera" 
            icon={<Inbox size={24} />} 
            color="text-indigo-600" 
         />
         <KPICard 
            title="Skor Audit Semasa" 
            value="85%" 
            subtitle="Peningkatan 5% dari bulan lepas" 
            icon={<ShieldCheck size={24} />} 
            color="text-emerald-600"
            trend="+5%"
         />
         <KPICard 
            title="Unit Tidak Patuh" 
            value="4" 
            subtitle="Unit berisiko tinggi (data tidak lengkap)" 
            icon={<AlertTriangle size={24} />} 
            color="text-red-600" 
         />
         <KPICard 
            title="Penglibatan Murid" 
            value="92.4%" 
            subtitle="Purata kehadiran keseluruhan sekolah" 
            icon={<Users size={24} />} 
            color="text-blue-600" 
         />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Main Panel: Incoming Reports */}
         <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
               <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><FileCheck size={20} /></div>
                  <h3 className="font-bold text-slate-800 text-lg">Laporan Perlu Disemak</h3>
               </div>
               <button onClick={() => onNavigate('incoming')} className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                  Lihat Semua <ArrowRight size={14} />
               </button>
            </div>
            <div className="flex-1 overflow-x-auto">
               <table className="w-full text-left">
                  <thead className="bg-white text-[10px] font-black text-slate-400 uppercase tracking-widest">
                     <tr>
                        <th className="p-6 pl-8">Perkara / Unit</th>
                        <th className="p-6">Dihantar Oleh</th>
                        <th className="p-6">Tarikh</th>
                        <th className="p-6 text-right pr-8">Tindakan</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                     {[
                        { title: 'Buku Laporan Bersepadu Okt 2026', from: 'SU Kokurikulum', date: '2 Jam Lepas', urgent: true },
                        { title: 'Laporan Kejohanan Catur MSSD', from: 'Kelab Catur', date: 'Semalam', urgent: false },
                        { title: 'Minit Mesyuarat Agung PIBG', from: 'SU PIBG', date: '20 Okt 2026', urgent: false },
                     ].map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => onNavigate('incoming')}>
                           <td className="p-6 pl-8">
                              <div className="flex items-center gap-3">
                                 {item.urgent && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>}
                                 <span className="font-bold text-slate-800 text-sm">{item.title}</span>
                              </div>
                           </td>
                           <td className="p-6">
                              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                 <UserCheck size={14} /> {item.from}
                              </div>
                           </td>
                           <td className="p-6">
                              <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded">{item.date}</span>
                           </td>
                           <td className="p-6 text-right pr-8">
                              <button className="text-xs font-bold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-lg hover:bg-indigo-600 hover:text-white transition-all">
                                 Semak
                              </button>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>

         {/* Side Panel: Compliance Alerts */}
         <div className="space-y-6">
            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
               <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <AlertTriangle size={20} className="text-amber-500" /> Peringatan Pematuhan
               </h3>
               <div className="space-y-4">
                  {[
                     { msg: 'Takwim Sekolah belum dikunci untuk penggal ini.', type: 'critical' },
                     { msg: '3 Unit belum menghantar laporan kehadiran bulan lepas.', type: 'warning' },
                     { msg: 'Analisis pencapaian sukan perlu disahkan sebelum Jumaat.', type: 'info' }
                  ].map((alert, i) => (
                     <div key={i} className={`p-4 rounded-2xl border ${
                        alert.type === 'critical' ? 'bg-red-50 border-red-100 text-red-800' :
                        alert.type === 'warning' ? 'bg-amber-50 border-amber-100 text-amber-800' :
                        'bg-blue-50 border-blue-100 text-blue-800'
                     }`}>
                        <p className="text-xs font-bold leading-relaxed">{alert.msg}</p>
                     </div>
                  ))}
               </div>
               <button onClick={() => onNavigate('compliance')} className="w-full mt-6 py-3 border-2 border-slate-100 rounded-xl text-xs font-bold text-slate-500 hover:border-slate-300 hover:text-slate-700 transition-all uppercase tracking-widest">
                  Lihat Senarai Semak Penuh
               </button>
            </div>

            <div className="bg-indigo-900 p-8 rounded-[2.5rem] text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
               <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                     <CalendarCheck size={24} className="text-indigo-300" />
                     <h3 className="font-bold text-lg">Takwim Sekolah</h3>
                  </div>
                  <p className="text-indigo-200 text-xs leading-relaxed mb-6 font-medium">
                     Pastikan semua tarikh aktiviti utama telah disahkan dan dikunci untuk mengelakkan percanggahan.
                  </p>
                  <button onClick={() => onNavigate('takwim')} className="w-full py-3 bg-white text-indigo-900 font-bold rounded-xl text-xs uppercase tracking-widest hover:bg-indigo-50 transition-all shadow-lg">
                     Urus Takwim
                  </button>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};
