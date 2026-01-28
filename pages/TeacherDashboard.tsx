
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { 
  Users, 
  Calendar, 
  CheckCircle, 
  FileText, 
  ArrowUpRight,
  AlertCircle,
  ChevronRight,
  MapPin,
  BookOpen,
  Lock,
  ArrowRight,
  FolderOpen,
  Loader,
  Send,
  Bell
} from 'lucide-react';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export const TeacherDashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { activities, reports, reminders } = useData();
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Logic Workflow Stats (Locked for Teacher)
  const hasMembers = true; 
  const hasActivities = activities.length > 0;
  const completedAttendanceCount = activities.filter(a => a.attendanceStatus === 'Completed').length;
  const pendingAttendanceCount = activities.filter(a => a.attendanceStatus !== 'Completed').length;
  const hasGeneratedReports = reports.some(r => r.status === 'Ready' || r.status === 'Submitted');
  const hasSubmittedReports = reports.some(r => r.status === 'Submitted');

  // Filter reminders for this teacher (Mock: match "CIKGU AHMAD" or user name)
  const myReminders = reminders.filter(r => 
      // Simple match logic for demo. In real app, match by ID.
      user?.name && r.recipientName.toLowerCase().includes(user.name.split(' ')[0].toLowerCase())
      // Fallback for demo if name doesn't match exactly, show 'CIKGU AHMAD' reminders if user is Cikgu Ahmad
      || (user?.name === 'Cikgu Ahmad' && r.recipientName === 'CIKGU AHMAD')
  );

  const handleGenerateFullReport = async () => {
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    try {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.width;
        const pageHeight = doc.internal.pageSize.height;
        const addPageBorder = () => {
            doc.setLineWidth(1);
            doc.setDrawColor(0, 0, 0);
            doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
        };
        const addFooter = (pageNo: number) => {
            doc.setFontSize(8);
            doc.setFont("helvetica", "italic");
            doc.setTextColor(100);
            doc.text(`Buku Laporan Kokurikulum - Pengakap - Sesi 2026/2027 | Muka Surat ${pageNo}`, pageWidth / 2, pageHeight - 15, { align: "center" });
            doc.setTextColor(0);
        };
        const centerText = (text: string, y: number, size = 12, font = "bold") => {
            doc.setFont("helvetica", font);
            doc.setFontSize(size);
            doc.text(text, pageWidth / 2, y, { align: "center" });
        };

        addPageBorder();
        doc.setFillColor(240, 240, 240);
        doc.circle(pageWidth / 2, 60, 25, "F");
        centerText("SEKOLAH KEBANGSAAN RUMAH KEDAI (SRKS)", 110, 18);
        centerText("BUKU LAPORAN PENGURUSAN", 155, 24);
        centerText("SESI PERSEKOLAHAN 2026/2027", 220, 14);
        doc.text((user?.name || "CIKGU").toUpperCase(), pageWidth / 2, 258, { align: "center" });

        doc.addPage();
        addFooter(2);
        const activityRows = activities.map((act, idx) => [idx + 1, act.date, act.title, act.location, `${act.attendanceRate}%`]);
        autoTable(doc, {
            startY: 40,
            head: [['Bil', 'Tarikh', 'Aktiviti', 'Lokasi', 'Kehadiran']],
            body: activityRows,
            theme: 'grid',
            headStyles: { fillColor: [79, 70, 229] }
        });

        doc.save(`Buku_Laporan_Lengkap_Pengakap_2026.pdf`);
    } catch (error) {
        alert("Ralat semasa menjana buku laporan.");
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Selamat Pagi, {user?.name}!</h2>
           <p className="text-slate-500">Guru Penasihat <span className="font-semibold text-slate-700">Pengakap</span> • 2026/2027</p>
        </div>
        <button 
          onClick={handleGenerateFullReport}
          disabled={isGenerating}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-70"
        >
          {isGenerating ? <Loader size={18} className="animate-spin" /> : <BookOpen size={18} />}
          <span>Jana Buku Laporan</span>
        </button>
      </div>

      {/* --- NEW SECTION: ADMIN REMINDERS --- */}
      {myReminders.length > 0 && (
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Bell size={64} className="text-amber-600" />
              </div>
              <div className="relative z-10">
                  <h3 className="font-bold text-amber-900 mb-3 flex items-center gap-2">
                      <Bell size={18} className="animate-bounce" /> Peringatan Pentadbir (PK Ko)
                  </h3>
                  <div className="space-y-3">
                      {myReminders.map((rem) => (
                          <div key={rem.id} className="bg-white/60 p-3 rounded-xl border border-amber-200/50 flex gap-3 items-start backdrop-blur-sm">
                              <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${rem.priority === 'Urgent' ? 'bg-red-500 animate-pulse' : 'bg-amber-500'}`}></div>
                              <div className="flex-1">
                                  <p className="text-sm text-slate-700 font-medium leading-relaxed">{rem.message}</p>
                                  <p className="text-[10px] text-slate-400 mt-1 font-bold">{rem.dateSent}</p>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      )}

      {/* 6-STEP WORKFLOW - LOCKED */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center gap-3 mb-6">
             <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600"><ArrowRight size={24} /></div>
             <div>
                <h3 className="text-lg font-bold text-slate-800">Panduan Aliran Kerja</h3>
                <p className="text-sm text-slate-500">Ikuti 6 langkah ini untuk melengkapkan rekod unit.</p>
             </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { step: 1, id: 'my-units', label: 'Import Data', icon: hasMembers, color: 'bg-indigo-100 text-indigo-600', desc: 'Menu Unit Saya' },
                { step: 2, id: 'activities', label: 'Mohon Aktiviti', icon: hasActivities, color: 'bg-blue-100 text-blue-600', desc: 'Daftar di menu Aktiviti' },
                { step: 3, id: 'attendance', label: 'Rekod Hadir', icon: completedAttendanceCount > 0, color: 'bg-orange-100 text-orange-600', desc: 'Sahkan kehadiran' },
                { step: 4, id: 'reports', label: 'Jana Laporan', icon: hasGeneratedReports, color: 'bg-purple-100 text-purple-600', desc: 'Hasilkan fail PDF' },
                { step: 5, id: 'submit-report', label: 'Hantar Laporan', icon: hasSubmittedReports, color: 'bg-indigo-100 text-indigo-600', desc: 'Hantar ke SU Ko' },
                { step: 6, id: 'evidence', label: 'Semak Bukti', icon: false, color: 'bg-green-100 text-green-600', desc: 'Arkib fail unit' },
              ].map((item) => (
                <div 
                  key={item.step}
                  onClick={() => onNavigate(item.id)}
                  className="bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-white transition-all cursor-pointer group flex flex-col h-full"
                >
                    <div className="flex justify-between items-start mb-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${item.color}`}>{item.step}</div>
                        {item.icon ? <CheckCircle size={18} className="text-green-500" /> : <div className="w-4 h-4 rounded-full border-2 border-slate-300"></div>}
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm mb-1">{item.label}</h4>
                    <p className="text-[10px] text-slate-500 mt-auto">{item.desc}</p>
                </div>
              ))}
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
           <div className="p-6 border-b border-slate-50 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Status Aktiviti Unit</h3>
              <button onClick={() => onNavigate('activities')} className="text-xs font-bold text-indigo-600">Lihat Semua</button>
           </div>
           <div className="p-0 overflow-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50">
                    <tr>
                      <th className="p-4 text-xs font-bold text-slate-400 uppercase">Aktiviti</th>
                      <th className="p-4 text-xs font-bold text-slate-400 uppercase">Status</th>
                      <th className="p-4 text-xs font-bold text-slate-400 uppercase text-right">Tindakan</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                    {activities.slice(0, 5).map((act) => (
                    <tr key={act.id} className="hover:bg-slate-50">
                        <td className="p-4">
                          <div className="font-bold text-sm text-slate-800">{act.title}</div>
                          <div className="text-[10px] text-slate-400">{act.date} • {act.location}</div>
                        </td>
                        <td className="p-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${act.attendanceStatus === 'Completed' ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                {act.attendanceStatus === 'Completed' ? 'SELESAI' : 'BELUM MULA'}
                            </span>
                        </td>
                        <td className="p-4 text-right">
                            <button 
                                onClick={() => onNavigate(act.attendanceStatus === 'Completed' ? 'reports' : 'attendance')}
                                className="text-[10px] font-bold bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700"
                            >
                                {act.attendanceStatus === 'Completed' ? 'Buat Laporan' : 'Rekod Hadir'}
                            </button>
                        </td>
                    </tr>
                    ))}
                </tbody>
              </table>
           </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4">Ringkasan Laporan</h3>
            <div className="space-y-4">
                <div className="p-4 bg-indigo-50 rounded-xl">
                    <p className="text-xs font-bold text-indigo-600 uppercase">Jumlah Laporan</p>
                    <p className="text-3xl font-bold text-slate-800">{reports.length}</p>
                </div>
                <button onClick={() => onNavigate('submit-report')} className="w-full py-2.5 bg-indigo-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                    <Send size={16} /> Hantar Laporan
                </button>
                <button onClick={() => onNavigate('evidence')} className="w-full py-2.5 border border-slate-200 text-slate-600 font-bold text-sm rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2">
                    <FolderOpen size={16} /> Fail Bukti
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
