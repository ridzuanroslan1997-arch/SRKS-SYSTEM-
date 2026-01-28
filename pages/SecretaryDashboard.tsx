
import React from 'react';
import { 
  School, 
  Clock, 
  FileCheck, 
  CalendarDays, 
  Users, 
  AlertCircle, 
  ChevronRight, 
  Plus, 
  UploadCloud, 
  FileText,
  MoreVertical,
  CheckCircle2,
  Timer,
  Inbox,
  Send,
  Zap,
  ArrowRight,
  ShieldCheck,
  Database
} from 'lucide-react';

const KPICard = ({ title, value, icon, color, trend, trendColor }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-2.5 rounded-xl ${color}`}>
        {icon}
      </div>
      {trend && (
        <span className={`text-[10px] font-bold ${trendColor} px-2 py-0.5 rounded-full bg-opacity-10`}>
          {trend}
        </span>
      )}
    </div>
    <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">{title}</p>
  </div>
);

export const SecretaryDashboard = ({ onNavigate }: { onNavigate: (page: string) => void }) => {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Menara Kawalan Kokurikulum</h2>
          <p className="text-slate-500 font-medium">SK Rumah Kedai • Pemantauan Masa Nyata Sesi 2026/2027</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => onNavigate('send-to-pk')} className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 rounded-xl text-sm font-bold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all group">
             <Send size={18} /> Bundel ke PK Ko <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KPICard title="Jumlah Unit" value="24" icon={<School size={20} />} color="bg-blue-50 text-blue-600" trend="Aktif" trendColor="text-blue-600" />
        <KPICard title="Inbox Baru" value="12" icon={<Inbox size={20} />} color="bg-orange-50 text-orange-600" trend="+4 Jam" trendColor="text-orange-600" />
        <KPICard title="Draf Minit" value="3" icon={<FileText size={20} />} color="bg-indigo-50 text-indigo-600" trend="Urus" trendColor="text-indigo-600" />
        <KPICard title="Acara Takwim" value="8" icon={<CalendarDays size={20} />} color="bg-purple-50 text-purple-600" />
        <KPICard title="Ahli Murid" value="1,120" icon={<Users size={20} />} color="bg-green-50 text-green-600" trend="98%" trendColor="text-green-600" />
        <KPICard title="Unit Kritikal" value="7" icon={<AlertCircle size={20} />} color="bg-red-50 text-red-600" trend="Perlu Tindakan" trendColor="text-red-600" />
      </div>

      {/* Workflow Guide (Pindahkan dari Help) */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
           <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
              <ShieldCheck size={20} className="text-indigo-600" /> Aliran Kerja Pengurusan
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: '1. Import Data', desc: 'Muat naik senarai induk murid dan agihan unit.', icon: Database, color: 'text-blue-600', bg: 'bg-blue-50', link: 'bulk-import' },
                { title: '2. Pantau Unit', desc: 'Pastikan guru mengisi kehadiran & aktiviti.', icon: FileText, color: 'text-orange-600', bg: 'bg-orange-50', link: 'overview' },
                { title: '3. Semak Laporan', desc: 'Sahkan atau pulangkan laporan di Peti Masuk.', icon: Inbox, color: 'text-purple-600', bg: 'bg-purple-50', link: 'submissions' },
                { title: '4. Hantar ke PK', desc: 'Bundel semua laporan menjadi satu fail PDF.', icon: Send, color: 'text-emerald-600', bg: 'bg-emerald-50', link: 'send-to-pk' },
              ].map((step, idx) => (
                <div 
                  key={idx} 
                  onClick={() => onNavigate(step.link)}
                  className="p-5 rounded-3xl border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all group cursor-pointer"
                >
                   <div className={`w-12 h-12 ${step.bg} ${step.color} rounded-2xl flex items-center justify-center mb-4`}>
                      <step.icon size={24} />
                   </div>
                   <h4 className="font-bold text-slate-800 text-sm mb-1 group-hover:text-indigo-600 transition-colors">{step.title}</h4>
                   <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
                </div>
              ))}
           </div>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Unit Status Table */}
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                 <div className="flex items-center gap-3">
                    <Zap className="text-amber-500" size={20} />
                    <h3 className="font-bold text-slate-800">Status Kesihatan Unit Semasa</h3>
                 </div>
                 <button onClick={() => onNavigate('overview')} className="text-xs font-bold text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg transition-all">Lihat Analisis Penuh</button>
              </div>
              <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                    <thead className="bg-white">
                       <tr>
                          <th className="p-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nama Unit</th>
                          <th className="p-6 text-[10px] font-bold text-slate-400 uppercase text-center tracking-widest">Hadir</th>
                          <th className="p-6 text-[10px] font-bold text-slate-400 uppercase text-center tracking-widest">Aktiviti</th>
                          <th className="p-6 text-[10px] font-bold text-slate-400 uppercase text-center tracking-widest">Laporan</th>
                          <th className="p-6 text-[10px] font-bold text-slate-400 uppercase text-right tracking-widest">Kemaskini</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                       {[
                         { name: 'Pengakap', cat: 'Uniform', att: 'Complete', act: 'Updated', rep: 'Accepted', last: '5m lepas' },
                         { name: 'Bola Sepak', cat: 'Sukan', att: 'Partial', act: 'Updated', rep: 'Not Yet', last: '2j lepas' },
                         { name: 'KRS', cat: 'Uniform', att: 'Complete', act: 'Updated', rep: 'Accepted', last: 'Semalam' },
                         { name: 'Kelab Robotik', cat: 'Kelab', att: 'Complete', act: 'Updated', rep: 'Submitted', last: 'Baru' },
                         { name: 'Persatuan Sains', cat: 'Kelab', att: 'Partial', act: 'Not Updated', rep: 'Not Yet', last: '3 hari' },
                         { name: 'Bola Jaring', cat: 'Sukan', att: 'Missing', act: 'Not Updated', rep: 'Needs Fix', last: '1 minggu' },
                       ].map((u, i) => (
                         <tr key={i} className="hover:bg-slate-50 transition-colors group">
                            <td className="p-6">
                               <div className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">{u.name}</div>
                               <div className="text-[10px] text-slate-400 font-bold uppercase">{u.cat}</div>
                            </td>
                            <td className="p-6 text-center">
                               <div className={`w-2.5 h-2.5 rounded-full mx-auto ${u.att === 'Complete' ? 'bg-green-500' : u.att === 'Partial' ? 'bg-orange-400' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]'}`}></div>
                            </td>
                            <td className="p-6 text-center">
                               <div className={`w-2.5 h-2.5 rounded-full mx-auto ${u.act === 'Updated' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                            </td>
                            <td className="p-6 text-center">
                               <div className={`w-2.5 h-2.5 rounded-full mx-auto ${u.rep === 'Accepted' ? 'bg-green-500' : u.rep === 'Submitted' ? 'bg-blue-500 animate-pulse' : 'bg-slate-200'}`}></div>
                            </td>
                            <td className="p-6 text-right">
                               <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded uppercase">{u.last}</span>
                            </td>
                         </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
              <div className="p-4 bg-slate-50 text-center">
                 <button onClick={() => onNavigate('overview')} className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors">Tunjukkan 18 Unit Lagi</button>
              </div>
           </div>

           {/* Report Inbox Widget */}
           <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                 <h3 className="font-bold text-slate-800 flex items-center gap-2"><Inbox size={18} className="text-indigo-500" /> Peti Masuk Baru</h3>
                 <button onClick={() => onNavigate('submissions')} className="text-xs font-bold text-indigo-600 hover:underline">Urus Laporan</button>
              </div>
              <div className="divide-y divide-slate-50">
                 {[
                   { unit: 'Tunas Puteri', user: 'Cikgu Aminah', time: '12:45 PM', status: 'New' },
                   { unit: 'Kelab Catur', user: 'Cikgu Jack', time: '10:30 AM', status: 'In Review' },
                 ].map((s, i) => (
                   <div key={i} className="flex items-center justify-between p-6 hover:bg-slate-50 transition-all cursor-pointer">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 font-bold shadow-inner">
                            {s.unit.charAt(0)}
                         </div>
                         <div>
                            <h4 className="font-bold text-slate-800 text-sm">{s.unit}</h4>
                            <p className="text-xs text-slate-400">{s.user} • {s.time}</p>
                         </div>
                      </div>
                      <span className="text-[10px] font-bold px-3 py-1 bg-blue-100 text-blue-700 rounded-full uppercase tracking-wider">{s.status}</span>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        {/* Right Section: Task Board & PK Bundle */}
        <div className="space-y-8">
           {/* Bundle to PK Card */}
           <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700"></div>
              <div className="relative z-10">
                 <div className="flex items-center gap-3 mb-6">
                    <CheckCircle2 size={28} />
                    <h3 className="text-xl font-bold">Pakej PK Kokurikulum</h3>
                 </div>
                 <p className="text-indigo-100 text-sm leading-relaxed mb-8">
                    Terdapat <span className="font-bold text-white">14 laporan unit</span> yang telah disahkan dan bersedia untuk dibundel menjadi fail rasmi sekolah.
                 </p>
                 <button 
                    onClick={() => onNavigate('send-to-pk')}
                    className="w-full py-4 bg-white text-indigo-600 font-bold text-sm rounded-2xl shadow-xl hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 transform active:scale-95"
                 >
                    Jana Pakej Sekarang
                 </button>
              </div>
           </div>

           {/* Takwim Quick Look */}
           <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="font-bold text-slate-800">Takwim Minggu Ini</h3>
                 <button onClick={() => onNavigate('calendar')} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400"><Plus size={18} /></button>
              </div>
              <div className="space-y-4">
                 {[
                   { title: 'Latihan Rumah Merah', time: 'Rabu, 14:30', cat: 'Sukan' },
                   { title: 'Mesyuarat Agung Unit', time: 'Sabtu, 08:00', cat: 'Sekolah' },
                   { title: 'Klinik Robotik Zon', time: 'Ahad, 09:00', cat: 'Kelab' },
                 ].map((e, i) => (
                   <div key={i} className="flex gap-4 border-l-4 border-indigo-500 pl-4 py-1">
                      <div className="flex-1">
                         <h4 className="text-sm font-bold text-slate-700">{e.title}</h4>
                         <p className="text-xs text-slate-400 flex items-center gap-1 mt-1"><Timer size={12} /> {e.time}</p>
                      </div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase mt-1">{e.cat}</span>
                   </div>
                 ))}
              </div>
           </div>

           {/* System Alerts */}
           <div className="bg-red-50 p-6 rounded-3xl border border-red-100">
              <h3 className="font-bold text-red-800 mb-4 flex items-center gap-2">
                 <AlertCircle size={18} /> Perhatian Segera
              </h3>
              <div className="space-y-3">
                 <div className="p-3 bg-white/50 rounded-xl border border-red-100">
                    <p className="text-xs font-bold text-red-700">Kehadiran Lewat</p>
                    <p className="text-[10px] text-red-600 mt-1">7 Unit belum merekod kehadiran bagi aktiviti 20/10/2026.</p>
                 </div>
                 <div className="p-3 bg-white/50 rounded-xl border border-red-100">
                    <p className="text-xs font-bold text-red-700">Minit Tergantung</p>
                    <p className="text-[10px] text-red-600 mt-1">Draf minit Mesyuarat Induk #3 perlu diselesaikan dalam 48 jam.</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
