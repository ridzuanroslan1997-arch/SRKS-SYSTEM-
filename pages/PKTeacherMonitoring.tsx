
import React, { useState, useMemo } from 'react';
import { 
  UserCheck, Search, Filter, Mail, Briefcase, 
  CheckCircle, Clock, AlertTriangle, FileText, Send, X
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { Reminder } from '../types';

export const PKTeacherMonitoring = () => {
  const { units, activities, addReminder } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  
  // State untuk Modal Peringatan
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetTeacher, setTargetTeacher] = useState<{name: string, id: string} | null>(null);
  const [reminderMessage, setReminderMessage] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);

  // Proses data untuk mendapatkan statistik per guru
  const teacherPerformance = useMemo(() => {
    // 1. Dapatkan senarai guru unik
    const teachers = Array.from(new Set(units.map(u => u.advisor)));

    return teachers.map((teacherName, index) => {
        // Cari unit di bawah guru ini
        const teacherUnits = units.filter(u => u.advisor === teacherName);
        const unitIds = teacherUnits.map(u => u.id);

        // Cari aktiviti untuk unit-unit ini
        const teacherActivities = activities.filter(a => unitIds.includes(a.unitId));
        const completedActivities = teacherActivities.filter(a => a.status === 'Completed' || a.status === 'Submitted');
        
        // Kira Aktiviti Terakhir
        const sortedActivities = [...teacherActivities].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const lastActive = sortedActivities.length > 0 ? sortedActivities[0].date : 'Tiada Rekod';

        // Kira Kadar Pelaporan (Completed / Total)
        const reportRate = teacherActivities.length > 0 
            ? Math.round((completedActivities.length / teacherActivities.length) * 100) 
            : 0;

        // Kira Purata Kehadiran (Average of attendanceRate from completed activities)
        const totalAttendance = completedActivities.reduce((sum, act) => sum + (act.attendanceRate || 0), 0);
        const attendanceRate = completedActivities.length > 0 
            ? Math.round(totalAttendance / completedActivities.length) 
            : 0;

        // Tentukan Status
        let status = 'Sederhana';
        if (reportRate >= 80 && attendanceRate >= 80) status = 'Cemerlang';
        else if (reportRate >= 60 && attendanceRate >= 60) status = 'Baik';
        else if (reportRate < 40 || attendanceRate < 40) status = 'Perlu Pantau';

        return {
            id: `T${index}`,
            name: teacherName,
            units: teacherUnits.length,
            reportRate,
            attendanceRate,
            status,
            lastActive,
            unitNames: teacherUnits.map(u => u.name).join(', ')
        };
    });
  }, [units, activities]);

  const filteredTeachers = teacherPerformance.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Cemerlang': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Baik': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Sederhana': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Perlu Pantau': return 'bg-red-50 text-red-700 border-red-100 animate-pulse';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  // KPI calculations based on real data
  const totalTeachers = teacherPerformance.length;
  const avgReportRate = totalTeachers > 0 ? Math.round(teacherPerformance.reduce((acc, t) => acc + t.reportRate, 0) / totalTeachers) : 0;
  const teachersNeedingAttention = teacherPerformance.filter(t => t.status === 'Perlu Pantau').length;

  // Function to open modal
  const openReminderModal = (teacher: {name: string, id: string}) => {
      setTargetTeacher(teacher);
      setReminderMessage('');
      setIsUrgent(false);
      setIsModalOpen(true);
  };

  // Function to send reminder
  const handleSendReminder = () => {
      if (!targetTeacher || !reminderMessage.trim()) return;

      const newReminder: Reminder = {
          id: `REM-${Date.now()}`,
          recipientName: targetTeacher.name,
          message: reminderMessage,
          dateSent: new Date().toISOString().split('T')[0],
          isRead: false,
          priority: isUrgent ? 'Urgent' : 'Normal'
      };

      addReminder(newReminder);
      
      setIsModalOpen(false);
      alert(`Peringatan telah dihantar kepada ${targetTeacher.name}`);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12 relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Prestasi Guru Penasihat</h2>
          <p className="text-slate-500 font-medium">Analisis masa nyata beban tugas dan kepatuhan pelaporan guru.</p>
        </div>
        {/* Butang Nudge Umum dibuang, diganti dengan tindakan spesifik dalam jadual */}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
               <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl"><UserCheck size={24}/></div>
               <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Jumlah Guru</p>
                  <h3 className="text-2xl font-black text-slate-800">{totalTeachers}</h3>
               </div>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
               <div className="bg-indigo-600 h-full w-[100%]"></div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2 font-bold text-right">Data Unit Semasa</p>
         </div>

         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
               <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><FileText size={24}/></div>
               <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Purata Pelaporan</p>
                  <h3 className="text-2xl font-black text-slate-800">{avgReportRate}%</h3>
               </div>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
               <div className="bg-blue-600 h-full" style={{width: `${avgReportRate}%`}}></div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2 font-bold text-right">Keseluruhan Unit</p>
         </div>

         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
               <div className="p-3 bg-red-50 text-red-600 rounded-2xl"><AlertTriangle size={24}/></div>
               <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Isu Kepatuhan</p>
                  <h3 className="text-2xl font-black text-slate-800">{teachersNeedingAttention}</h3>
               </div>
            </div>
            <p className="text-xs font-medium text-slate-500 leading-tight">Guru memerlukan tindakan susulan (Kadar Laporan/Kehadiran {'<'} 40%).</p>
         </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden min-h-[500px]">
         <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/30">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
               <Briefcase size={20} className="text-slate-400"/> Senarai Tugas & Prestasi
            </h3>
            <div className="relative w-full md:w-72">
               <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
               <input 
                  type="text" 
                  placeholder="Cari nama guru..." 
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
               />
            </div>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                     <th className="p-6 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nama Guru</th>
                     <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Beban Tugas</th>
                     <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Prestasi Laporan</th>
                     <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Status</th>
                     <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right pr-8">Tindakan</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {filteredTeachers.map((t) => (
                     <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="p-6 pl-8">
                           <div className="font-bold text-slate-800 text-sm">{t.name}</div>
                           <div className="text-[10px] text-slate-400 font-bold uppercase mt-1 flex items-center gap-1">
                              <Clock size={10} /> Aktif: {t.lastActive}
                           </div>
                           <div className="text-[9px] text-indigo-400 mt-1 truncate max-w-[200px] font-semibold">{t.unitNames}</div>
                        </td>
                        <td className="p-6 text-center">
                           <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-black text-xs">
                              {t.units}
                           </span>
                        </td>
                        <td className="p-6">
                           <div className="w-full max-w-[120px]">
                              <div className="flex justify-between text-[10px] font-bold mb-1">
                                 <span>Siap</span>
                                 <span className={t.reportRate < 50 ? 'text-red-600' : 'text-emerald-600'}>{t.reportRate}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                 <div 
                                    className={`h-full rounded-full ${t.reportRate >= 80 ? 'bg-emerald-500' : t.reportRate >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} 
                                    style={{width: `${t.reportRate}%`}}
                                 ></div>
                              </div>
                           </div>
                        </td>
                        <td className="p-6 text-right">
                           <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${getStatusBadge(t.status)}`}>
                              {t.status}
                           </span>
                        </td>
                        <td className="p-6 text-right pr-8">
                           <button 
                             onClick={() => openReminderModal({ name: t.name, id: t.id })}
                             className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 p-2 rounded-xl transition-all"
                             title="Hantar Peringatan"
                           >
                              <Mail size={18} />
                           </button>
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>

      {/* --- MODAL SEND REMINDER --- */}
      {isModalOpen && targetTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-fade-in p-4">
           <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-slide-up border-2 border-slate-100">
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                 <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Mail size={20} className="text-indigo-600"/> Peringatan Guru
                 </h3>
                 <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-800 transition-colors">
                    <X size={20} />
                 </button>
              </div>
              
              <div className="p-6 space-y-4">
                 <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                    <p className="text-xs text-indigo-600 font-medium">Kepada:</p>
                    <p className="font-bold text-indigo-900 text-sm">{targetTeacher.name}</p>
                 </div>

                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Mesej Peringatan</label>
                    <textarea 
                       className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 resize-none h-32"
                       placeholder="Contoh: Sila hantar laporan aktiviti Pengakap untuk bulan Oktober selewat-lewatnya Jumaat ini."
                       value={reminderMessage}
                       onChange={(e) => setReminderMessage(e.target.value)}
                    ></textarea>
                 </div>

                 <div className="flex items-center gap-2">
                    <input 
                       type="checkbox" 
                       id="urgent" 
                       className="rounded text-red-500 focus:ring-red-500"
                       checked={isUrgent}
                       onChange={(e) => setIsUrgent(e.target.checked)}
                    />
                    <label htmlFor="urgent" className="text-xs font-bold text-red-600 cursor-pointer">Tandakan sebagai Penting (Urgent)</label>
                 </div>

                 <div className="pt-2 flex gap-3">
                    <button 
                       onClick={() => setIsModalOpen(false)}
                       className="flex-1 py-2.5 bg-slate-100 text-slate-600 font-bold rounded-xl text-sm hover:bg-slate-200 transition-colors"
                    >
                       Batal
                    </button>
                    <button 
                       onClick={handleSendReminder}
                       disabled={!reminderMessage.trim()}
                       className="flex-1 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-sm hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                       <Send size={16} /> Hantar
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};
