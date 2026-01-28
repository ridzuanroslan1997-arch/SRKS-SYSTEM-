
import React, { useState, useMemo } from 'react';
import { 
  Users, Search, Filter, Download, GraduationCap, 
  Trophy, AlertCircle, CheckCircle2, XCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useData } from '../context/DataContext';

export const PKStudentMonitoring = () => {
  const { students } = useData(); // Menggunakan data sistem
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua');

  // Kira statistik kehadiran dinamik berdasarkan data context
  const studentStats = useMemo(() => {
    const stats = {
        y4: { active: 0, risky: 0 },
        y5: { active: 0, risky: 0 },
        y6: { active: 0, risky: 0 }
    };

    students.forEach(s => {
        const isRisky = (s.attendanceAverage || 0) < 50;
        if (s.class.includes('4')) {
            isRisky ? stats.y4.risky++ : stats.y4.active++;
        } else if (s.class.includes('5')) {
            isRisky ? stats.y5.risky++ : stats.y5.active++;
        } else if (s.class.includes('6')) {
            isRisky ? stats.y6.risky++ : stats.y6.active++;
        }
    });

    return [
        { name: 'Tahun 4', aktif: stats.y4.active, tidakAktif: stats.y4.risky },
        { name: 'Tahun 5', aktif: stats.y5.active, tidakAktif: stats.y5.risky },
        { name: 'Tahun 6', aktif: stats.y6.active, tidakAktif: stats.y6.risky },
    ];
  }, [students]);

  // Statistik Ringkas
  const totalStudents = students.length;
  const criticalStudents = students.filter(s => (s.attendanceAverage || 0) < 50).length;
  const excellentStudents = students.filter(s => (s.attendanceAverage || 0) >= 90).length;
  
  // Filtering Logic
  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase());
    const avg = s.attendanceAverage || 0;
    const matchesStatus = filterStatus === 'Semua' || 
      (filterStatus === 'Kritikal' && avg < 50) ||
      (filterStatus === 'Cemerlang' && avg >= 90);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Analisis Murid</h2>
          <p className="text-slate-500 font-medium">Pemantauan penyertaan dan pencapaian murid secara menyeluruh.</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all">
           <Download size={18} /> Eksport Data PAJSK
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
               <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><Users size={24}/></div>
               <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-1 rounded-full uppercase">Total</span>
            </div>
            <h3 className="text-3xl font-black text-slate-800">{totalStudents}</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Jumlah Murid Tahap 2</p>
         </div>
         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
               <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><CheckCircle2 size={24}/></div>
               <span className="text-[10px] font-black bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full uppercase">{Math.round((excellentStudents/totalStudents)*100)}%</span>
            </div>
            <h3 className="text-3xl font-black text-slate-800">{excellentStudents}</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Kehadiran Cemerlang ({'>'}90%)</p>
         </div>
         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
               <div className="p-3 bg-red-50 text-red-600 rounded-2xl"><XCircle size={24}/></div>
               <span className="text-[10px] font-black bg-red-100 text-red-700 px-2 py-1 rounded-full uppercase">Kritikal</span>
            </div>
            <h3 className="text-3xl font-black text-slate-800">{criticalStudents}</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Murid Cicir / Tidak Hadir</p>
         </div>
         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
               <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl"><Trophy size={24}/></div>
               <span className="text-[10px] font-black bg-amber-100 text-amber-700 px-2 py-1 rounded-full uppercase">Pencapaian</span>
            </div>
            <h3 className="text-3xl font-black text-slate-800">45</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Wakil Sekolah (Daerah+)</p>
         </div>
      </div>

      {/* Charts Section - Expanded to Full Width */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-6 text-lg">Penyertaan Mengikut Tahun</h3>
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentStats}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold', fill: '#64748b'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                    <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                    <Legend iconType="circle" />
                    <Bar dataKey="aktif" name="Aktif" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={50} />
                    <Bar dataKey="tidakAktif" name="Berisiko" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={50} />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Student List */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden min-h-[500px]">
         <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/30">
            <div className="flex items-center gap-3">
               <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><GraduationCap size={20} /></div>
               <h3 className="font-bold text-slate-800 text-lg">Senarai Induk Murid</h3>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
               <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input 
                     type="text" 
                     placeholder="Cari murid..." 
                     className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
               <button 
                  onClick={() => setFilterStatus(filterStatus === 'Semua' ? 'Kritikal' : 'Semua')}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-all ${filterStatus === 'Kritikal' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-white text-slate-600 border-slate-200'}`}
               >
                  <Filter size={16} /> {filterStatus === 'Kritikal' ? 'Tapis: Kritikal' : 'Tapis'}
               </button>
            </div>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                     <th className="p-6 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nama Murid</th>
                     <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit Uniform</th>
                     <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Kelab / Persatuan</th>
                     <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sukan</th>
                     <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Kehadiran</th>
                     <th className="p-6 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Status</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {filteredStudents.map((s) => (
                     <tr key={s.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="p-6 pl-8">
                           <div className="font-bold text-slate-800 text-sm">{s.name}</div>
                           <div className="text-[10px] text-slate-400 font-bold uppercase mt-1 flex items-center gap-2">
                              <span className="bg-slate-100 px-2 py-0.5 rounded">{s.class}</span>
                              <span>ID: {s.studentNo || s.id}</span>
                           </div>
                        </td>
                        <td className="p-6 text-xs font-bold text-slate-600">{s.uniform || '-'}</td>
                        <td className="p-6 text-xs font-bold text-slate-600">{s.club || '-'}</td>
                        <td className="p-6 text-xs font-bold text-slate-600">{s.sport || '-'}</td>
                        <td className="p-6 text-center">
                           <span className={`text-sm font-black ${(s.attendanceAverage || 0) >= 90 ? 'text-emerald-600' : (s.attendanceAverage || 0) < 50 ? 'text-red-600' : 'text-slate-700'}`}>
                              {s.attendanceAverage || 0}%
                           </span>
                        </td>
                        <td className="p-6 pr-8 text-right">
                           <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                              s.cocuStatus === 'Cemerlang' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                              s.cocuStatus === 'Kritikal' ? 'bg-red-50 text-red-700 border-red-100' :
                              'bg-blue-50 text-blue-700 border-blue-100'
                           }`}>
                              {s.cocuStatus === 'Kritikal' && <AlertCircle size={10} />}
                              {s.cocuStatus || 'Baik'}
                           </span>
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>
         {filteredStudents.length === 0 && (
            <div className="p-12 text-center text-slate-400 font-medium">
               Tiada rekod murid ditemui.
            </div>
         )}
      </div>
    </div>
  );
};
