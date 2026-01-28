import React, { useState } from 'react';
import { Search, Filter, Save, Check, X, Calendar, MapPin, Send, AlertCircle, ArrowLeft, CheckCircle, Lock, Clock, AlertTriangle } from 'lucide-react';
import { Activity } from '../types';
import { useData } from '../context/DataContext';

const MOCK_STUDENTS = Array.from({ length: 15 }).map((_, i) => ({
  id: `STU-${i}`,
  name: `Nama Murid ${i + 1}`,
  className: `6 ${['Mawar', 'Melur', 'Anggerik'][i % 3]}`,
  status: 'Present', // Default
  notes: ''
}));

export const Attendance = () => {
  const { activities, updateActivity } = useData(); // Use global data
  const [view, setView] = useState<'list' | 'record'>('list');
  const [students, setStudents] = useState(MOCK_STUDENTS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

  // Helper: Check if current activity is locked
  const isLocked = selectedActivity?.attendanceStatus === 'Completed';

  const handleSelectActivity = (activity: Activity) => {
      setSelectedActivity(activity);
      setView('record');
      // In real app, fetch students for this activity here
      // Reset students to default for demo simulation
      setStudents(MOCK_STUDENTS); 
  };

  const toggleStatus = (id: string) => {
    if (isLocked) return;
    setStudents(prev => prev.map(s => 
      s.id === id ? { ...s, status: s.status === 'Present' ? 'Absent' : 'Present' } : s
    ));
  };

  const markAll = (status: 'Present' | 'Absent') => {
    if (isLocked) return;
    setStudents(prev => prev.map(s => ({ ...s, status })));
  };

  const handleSaveDraft = async () => {
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    setIsSubmitting(false);
    alert('Draf kehadiran berjaya disimpan.');
  };

  // Trigger Modal
  const handleCompleteTrigger = () => {
    setShowConfirmModal(true);
  };

  // Actual Logic applied inside the modal
  const confirmSubmission = async () => {
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Update local activity state AND Global Context
    if (selectedActivity) {
        const calculatedRate = Math.round((students.filter(s => s.status === 'Present').length / students.length) * 100);
        
        const updatedActivity = { 
            ...selectedActivity, 
            attendanceStatus: 'Completed' as const,
            status: 'Completed' as const,
            attendanceRate: calculatedRate
        };

        // Call Global Update
        updateActivity(selectedActivity.id, {
           attendanceStatus: 'Completed',
           status: 'Completed',
           attendanceRate: calculatedRate
        });
        
        // Update local view immediately
        setSelectedActivity(updatedActivity);
    }

    setIsSubmitting(false);
    setShowConfirmModal(false);
  };

  // --- VIEW: LIST ---
  if (view === 'list') {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-800">Kehadiran</h2>
          <div className="flex gap-2">
            <div className="relative">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
               <input type="text" placeholder="Cari aktiviti..." className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-300 w-64" />
            </div>
            <button className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600">
               <Filter size={18} />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
           <table className="w-full text-left border-collapse">
               <thead>
                 <tr className="bg-slate-50/50">
                   <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Aktiviti</th>
                   <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Tarikh</th>
                   <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Status Kehadiran</th>
                   <th className="p-4 text-xs font-semibold text-slate-500 uppercase text-right">Tindakan</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {activities.map(act => (
                    <tr key={act.id} className="hover:bg-slate-50">
                       <td className="p-4">
                          <div className="font-bold text-slate-800">{act.title}</div>
                          <div className="text-xs text-slate-500 flex items-center gap-1 mt-1"><MapPin size={10}/> {act.location}</div>
                       </td>
                       <td className="p-4 text-sm text-slate-600">{act.date} • {act.time}</td>
                       <td className="p-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border ${
                             act.attendanceStatus === 'Completed' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}>
                             {act.attendanceStatus === 'Completed' ? <CheckCircle size={12}/> : <Clock size={12}/>}
                             {act.attendanceStatus === 'Completed' ? 'Selesai' : 'Belum Mula'}
                          </span>
                       </td>
                       <td className="p-4 text-right">
                          <button 
                            onClick={() => handleSelectActivity(act)} 
                            className={`text-sm font-medium px-4 py-2 rounded-lg transition-colors ${
                                act.attendanceStatus === 'Completed' 
                                ? 'text-slate-600 hover:bg-slate-100' 
                                : 'text-indigo-600 hover:bg-indigo-50'
                            }`}
                          >
                             {act.attendanceStatus === 'Completed' ? 'Lihat Rekod' : 'Rekod Kehadiran'}
                          </button>
                       </td>
                    </tr>
                  ))}
               </tbody>
           </table>
        </div>
      </div>
    );
  }

  // --- VIEW: RECORD ---
  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => setView('list')} className="p-2 hover:bg-white rounded-full transition-colors text-slate-500">
             <ArrowLeft size={20} />
          </button>
          <div>
             <h2 className="text-2xl font-bold text-slate-800">
                {isLocked ? 'Lihat Kehadiran' : 'Merekod Kehadiran'}
             </h2>
             <p className="text-slate-500 text-sm">{selectedActivity?.title} • {selectedActivity?.date}</p>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-2">
           {isLocked ? (
             <span className="px-4 py-2 bg-green-50 text-green-700 border border-green-200 rounded-xl font-medium flex items-center gap-2 cursor-not-allowed">
                <Lock size={18} /> Rekod Selesai & Dikunci
             </span>
           ) : (
             <>
                <button 
                  onClick={handleSaveDraft}
                  disabled={isSubmitting}
                  className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl font-medium hover:bg-slate-50 transition-all flex items-center gap-2"
                >
                  <Save size={18} /> Simpan Draf
                </button>
                <button 
                  onClick={handleCompleteTrigger}
                  disabled={isSubmitting}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-medium shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-70"
                >
                  <CheckCircle size={18} /> Selesai & Sahkan
                </button>
             </>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Summary */}
        <div className="lg:col-span-1 space-y-6">
           <div className={`p-6 rounded-2xl border ${isLocked ? 'bg-green-50 border-green-200' : 'bg-indigo-50 border-indigo-100'}`}>
              <h3 className={`font-bold mb-4 ${isLocked ? 'text-green-900' : 'text-indigo-900'}`}>Ringkasan Semasa</h3>
              <div className="space-y-3">
                 <div className="flex items-center justify-between text-sm">
                    <span className={isLocked ? 'text-slate-600' : 'text-indigo-700'}>Jumlah Murid</span>
                    <span className="font-bold bg-white px-2 py-0.5 rounded shadow-sm">{students.length}</span>
                 </div>
                 <div className="w-full h-px bg-slate-200"></div>
                 <div className="flex items-center justify-between text-sm">
                    <span className="text-green-700 font-medium">Hadir</span>
                    <span className="font-bold text-green-700">{students.filter(s => s.status === 'Present').length}</span>
                 </div>
                 <div className="flex items-center justify-between text-sm">
                    <span className="text-red-600 font-medium">Tidak Hadir</span>
                    <span className="font-bold text-red-600">{students.filter(s => s.status === 'Absent').length}</span>
                 </div>
              </div>
           </div>
           
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h4 className="font-bold text-slate-800 text-sm mb-2 flex items-center gap-2">
                 <AlertCircle size={16} className="text-slate-400" />
                 Status: {isLocked ? <span className="text-green-600 font-bold">Selesai</span> : <span className="text-orange-600 font-bold">Sedang Disunting</span>}
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                 {isLocked 
                    ? "Rekod kehadiran telah dimuktamadkan dan disahkan. Tiada perubahan dibenarkan."
                    : "Sila pastikan semua murid dikira. Tekan butang 'Selesai & Sahkan' untuk mengunci rekod kehadiran ini."
                 }
              </p>
           </div>
        </div>

        {/* Right: Student List */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[600px]">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-2xl">
             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Cari murid..." 
                  className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-300 w-64"
                />
             </div>
             {!isLocked && (
               <div className="flex gap-2">
                 <button onClick={() => markAll('Present')} className="text-xs font-semibold text-green-600 bg-green-50 px-3 py-2 rounded-lg hover:bg-green-100">Tanda Semua Hadir</button>
                 <button onClick={() => markAll('Absent')} className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-2 rounded-lg hover:bg-red-100">Tanda Semua Tidak Hadir</button>
               </div>
             )}
          </div>

          <div className="flex-1 overflow-auto p-2">
            <table className="w-full text-left border-collapse">
               <thead className="sticky top-0 bg-white z-10 shadow-sm">
                 <tr>
                   <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Maklumat Murid</th>
                   <th className="p-4 text-xs font-semibold text-slate-500 uppercase text-center">Status</th>
                   <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Sebab (Jika Tidak Hadir)</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                 {students.map((student) => (
                   <tr key={student.id} className="hover:bg-slate-50 group">
                     <td className="p-4">
                       <div className="font-medium text-slate-800">{student.name}</div>
                       <div className="text-xs text-slate-400">{student.id} • {student.className}</div>
                     </td>
                     <td className="p-4 text-center">
                       <button 
                         onClick={() => toggleStatus(student.id)}
                         disabled={isLocked}
                         className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                           student.status === 'Present' 
                             ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                             : 'bg-red-100 text-red-700 hover:bg-red-200'
                         } ${isLocked ? 'opacity-100 cursor-default' : 'cursor-pointer'}`}
                       >
                         {student.status === 'Present' ? <Check size={14} /> : <X size={14} />}
                         {student.status === 'Present' ? 'Hadir' : 'Tidak Hadir'}
                       </button>
                     </td>
                     <td className="p-4">
                       {student.status === 'Absent' && (
                         <select 
                            disabled={isLocked}
                            className={`w-full text-sm border-slate-200 rounded-lg p-2 bg-white focus:ring-2 focus:ring-indigo-100 outline-none ${isLocked ? 'bg-slate-50 text-slate-500' : ''}`}
                         >
                           <option>Sakit / Cuti Sakit (MC)</option>
                           <option>Aktiviti Sekolah</option>
                           <option>Urusan Keluarga</option>
                           <option>Ponteng</option>
                           <option>Lain-lain</option>
                         </select>
                       )}
                     </td>
                   </tr>
                 ))}
               </tbody>
            </table>
          </div>
          
          <div className="p-4 border-t border-slate-100 text-xs text-slate-400 flex justify-between">
            <span>Menunjukkan 15 murid</span>
            <span>Halaman 1 dari 1</span>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
           <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-slide-up border-t-4 border-indigo-600">
              <div className="p-6 text-center">
                 <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mx-auto mb-4">
                    <Send size={32} />
                 </div>
                 <h3 className="text-xl font-bold text-slate-800 mb-2">Sahkan Kehadiran?</h3>
                 <p className="text-slate-500 text-sm leading-relaxed mb-6">
                    Anda akan mengesahkan rekod kehadiran untuk <span className="font-bold text-slate-800">{students.filter(s => s.status === 'Present').length} murid</span>.
                    <br/><br/>
                    <span className="text-orange-600 font-semibold text-xs bg-orange-50 px-2 py-1 rounded">AMARAN: Rekod tidak boleh diubah selepas ini.</span>
                 </p>
                 
                 <div className="flex gap-3">
                    <button 
                      onClick={() => setShowConfirmModal(false)}
                      disabled={isSubmitting}
                      className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                    >
                       Batal
                    </button>
                    <button 
                      onClick={confirmSubmission}
                      disabled={isSubmitting}
                      className="flex-1 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
                    >
                       {isSubmitting ? 'Memproses...' : 'Ya, Sahkan'}
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};