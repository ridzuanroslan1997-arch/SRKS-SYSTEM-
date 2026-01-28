
import React, { useState } from 'react';
import { 
  School, Search, Filter, ChevronRight, Activity, Users, 
  FileText, CheckCircle, AlertCircle, Clock, MoreHorizontal,
  ArrowUpRight, Download, Printer, X, Calendar, TrendingUp,
  AlertTriangle, MessageSquare, ShieldCheck, MapPin, Loader
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const SecretaryUnitOverview = () => {
  const { activities } = useData(); 
  const [activeCategory, setActiveCategory] = useState<'Semua' | 'Uniform' | 'Club' | 'Sport'>('Semua');
  const [selectedUnit, setSelectedUnit] = useState<any | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const mockUnits = [
    { id: 'U1', name: 'Pengakap', category: 'Uniform', advisor: 'Cikgu Ahmad', members: 45, status: { att: 'Complete', act: 'Updated', min: 'Available', rep: 'Accepted' }, health: 100 },
    { id: 'U2', name: 'Bola Sepak', category: 'Sport', advisor: 'Cikgu Rizal', members: 22, status: { att: 'Partial', act: 'Updated', min: 'Missing', rep: 'Not Yet' }, health: 65 },
    { id: 'U3', name: 'KRS', category: 'Uniform', advisor: 'Cikgu Aminah', members: 38, status: { att: 'Complete', act: 'Updated', min: 'Available', rep: 'Submitted' }, health: 90 },
    { id: 'U4', name: 'Kelab Catur', category: 'Club', advisor: 'Cikgu Jack', members: 18, status: { att: 'Missing', act: 'Not Updated', min: 'Missing', rep: 'Needs Fix' }, health: 20 },
    { id: 'U5', name: 'Persatuan Sains', category: 'Club', advisor: 'Cikgu Siti', members: 30, status: { att: 'Complete', act: 'Updated', min: 'Available', rep: 'Accepted' }, health: 100 },
    { id: 'U6', name: 'Bola Jaring', category: 'Sport', advisor: 'Cikgu Nora', members: 20, status: { att: 'Partial', act: 'Updated', min: 'Missing', rep: 'Not Yet' }, health: 55 },
    { id: 'U7', name: 'Bulan Sabit Merah', category: 'Uniform', advisor: 'Cikgu Azman', members: 40, status: { att: 'Complete', act: 'Updated', min: 'Available', rep: 'Accepted' }, health: 100 },
    { id: 'U8', name: 'Kelab Robotik', category: 'Club', advisor: 'Cikgu Lee', members: 15, status: { att: 'Complete', act: 'Updated', min: 'Missing', rep: 'Submitted' }, health: 75 },
  ];

  const filteredUnits = activeCategory === 'Semua' 
    ? mockUnits 
    : mockUnits.filter(u => u.category === activeCategory);

  const getUnitActivities = (unitId: string) => {
    return activities
      .filter(act => act.unitId === unitId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) 
      .slice(0, 5); 
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Complete': case 'Updated': case 'Available': case 'Accepted': return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]';
      case 'Partial': case 'Submitted': return 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]';
      case 'Missing': case 'Not Updated': return 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]';
      case 'Needs Fix': return 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]';
      default: return 'bg-slate-300';
    }
  };

  const getStatusLabel = (key: string, val: string) => {
      if (val === 'Complete' || val === 'Updated' || val === 'Available' || val === 'Accepted') return { text: 'Selesai', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle };
      if (val === 'Partial' || val === 'Submitted') return { text: 'Dalam Proses', color: 'text-blue-600', bg: 'bg-blue-50', icon: Clock };
      if (val === 'Needs Fix') return { text: 'Perlu Baiki', color: 'text-amber-600', bg: 'bg-amber-50', icon: AlertTriangle };
      return { text: 'Tiada / Gagal', color: 'text-red-600', bg: 'bg-red-50', icon: AlertCircle };
  };

  // --- PDF GENERATION LOGIC ---
  const generateSchoolSummaryPDF = async () => {
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const today = new Date().toLocaleDateString('ms-MY', { day: '2-digit', month: 'long', year: 'numeric' });

    // 1. Header Sekolah
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("SEKOLAH KEBANGSAAN RUMAH KEDAI (SRKS)", pageWidth / 2, 20, { align: "center" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("LAPORAN RUMUSAN STATUS UNIT KOKURIKULUM", pageWidth / 2, 26, { align: "center" });
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text(`Tarikh Cetakan: ${today}`, pageWidth / 2, 31, { align: "center" });
    doc.setTextColor(0);
    doc.setLineWidth(0.5);
    doc.line(20, 35, pageWidth - 20, 35);

    // 2. Statistik Ringkas
    const totalMembers = mockUnits.reduce((acc, u) => acc + u.members, 0);
    const avgHealth = Math.round(mockUnits.reduce((acc, u) => acc + u.health, 0) / mockUnits.length);
    const criticalUnits = mockUnits.filter(u => u.health < 50).length;

    doc.setFillColor(245, 247, 250);
    doc.roundedRect(20, 40, pageWidth - 40, 25, 3, 3, 'F');
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("RUMUSAN EKSEKUTIF", 25, 48);
    
    doc.setFont("helvetica", "normal");
    doc.text(`Jumlah Unit Berdaftar: ${mockUnits.length}`, 25, 55);
    doc.text(`Jumlah Keahlian Murid: ${totalMembers}`, 25, 60);
    
    doc.text(`Purata Skor Kesihatan: ${avgHealth}%`, 100, 55);
    doc.text(`Unit Kritikal (Perlu Tindakan): ${criticalUnits}`, 100, 60);

    // 3. Jadual Data
    const tableRows = mockUnits.map((u, i) => [
       i + 1,
       u.name,
       u.category.toUpperCase(),
       u.advisor,
       u.members,
       `${u.health}%`,
       u.health >= 80 ? 'Cemerlang' : u.health >= 50 ? 'Sederhana' : 'Kritikal'
    ]);

    autoTable(doc, {
       startY: 75,
       head: [['Bil', 'Nama Unit', 'Kategori', 'Guru Penasihat', 'Ahli', 'Skor', 'Status']],
       body: tableRows,
       theme: 'grid',
       headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' }, // Indigo color
       styles: { fontSize: 9, cellPadding: 3 },
       columnStyles: {
          0: { halign: 'center', cellWidth: 10 },
          4: { halign: 'center' },
          5: { halign: 'center', fontStyle: 'bold' },
       },
       didParseCell: (data) => {
          // Color coding for Status column
          if (data.section === 'body' && data.column.index === 6) {
             const val = data.cell.raw;
             if (val === 'Cemerlang') data.cell.styles.textColor = [22, 163, 74]; // Green
             else if (val === 'Sederhana') data.cell.styles.textColor = [217, 119, 6]; // Amber
             else data.cell.styles.textColor = [220, 38, 38]; // Red
          }
       }
    });

    // 4. Footer
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text("Dijana secara automatik oleh Sistem Pengurusan Kokurikulum SRKS", 20, doc.internal.pageSize.height - 10);
        doc.text(`Muka Surat ${i} dari ${totalPages}`, pageWidth - 20, doc.internal.pageSize.height - 10, { align: "right" });
    }

    doc.save(`Rumusan_Status_Unit_SRKS_${today.replace(/\s/g, '_')}.pdf`);
    setIsGenerating(false);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Pemantauan Unit</h2>
          <p className="text-slate-500 font-medium">Pengawasan keseluruhan 24 unit kokurikulum aktif.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={generateSchoolSummaryPDF}
            disabled={isGenerating}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 rounded-xl text-sm font-bold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
             {isGenerating ? <Loader size={18} className="animate-spin" /> : <Download size={18} />}
             {isGenerating ? 'Menjana PDF...' : 'Jana Rumusan Sekolah'}
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-4 p-1.5 bg-slate-100 w-fit rounded-2xl border border-slate-200 shadow-inner">
        {['Semua', 'Uniform', 'Club', 'Sport'].map(cat => (
          <button 
            key={cat}
            onClick={() => setActiveCategory(cat as any)}
            className={`px-6 py-2 text-xs font-bold rounded-xl transition-all ${activeCategory === cat ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {cat.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Health Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {filteredUnits.map((u) => (
            <div 
              key={u.id} 
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group relative overflow-hidden flex flex-col"
            >
               <div className={`absolute top-0 right-0 w-2 h-full ${u.health > 80 ? 'bg-emerald-500' : u.health > 50 ? 'bg-amber-500' : 'bg-red-500'}`}></div>
               <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-700 font-bold text-lg shadow-inner group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                     {u.name.charAt(0)}
                  </div>
                  <button className="text-slate-300 hover:text-slate-600"><MoreHorizontal size={20}/></button>
               </div>
               
               <h3 className="font-bold text-slate-800 text-lg mb-1">{u.name}</h3>
               <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-4">{u.advisor}</p>
               
               <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                     <span>Hadir</span>
                     <span>Aktiviti</span>
                     <span>Laporan</span>
                  </div>
                  <div className="flex gap-4 justify-between px-2">
                     <div className={`w-3 h-3 rounded-full ${getStatusColor(u.status.att)}`}></div>
                     <div className={`w-3 h-3 rounded-full ${getStatusColor(u.status.act)}`}></div>
                     <div className={`w-3 h-3 rounded-full ${getStatusColor(u.status.rep)}`}></div>
                  </div>
               </div>

               <div className="pt-4 border-t border-slate-50 flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-1.5">
                     <Users size={14} className="text-slate-400" />
                     <span className="text-xs font-bold text-slate-600">{u.members} Ahli</span>
                  </div>
                  {/* Butiran Button - Now Functional */}
                  <button 
                    onClick={() => setSelectedUnit(u)}
                    className="flex items-center gap-1 text-indigo-600 font-bold text-xs hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors"
                  >
                     Butiran <ArrowUpRight size={14} />
                  </button>
               </div>
            </div>
         ))}
      </div>

      {/* Health Legend */}
      <div className="bg-indigo-50/50 p-6 rounded-3xl border border-indigo-100 flex flex-wrap gap-8 items-center justify-center">
         <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
            <span className="text-xs font-bold text-slate-600 uppercase">Lengkap / Disahkan</span>
         </div>
         <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-xs font-bold text-slate-600 uppercase">Sedang Disemak</span>
         </div>
         <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
            <span className="text-xs font-bold text-slate-600 uppercase">Memerlukan Pembetulan</span>
         </div>
         <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-xs font-bold text-slate-600 uppercase">Data Hilang / Kritikal</span>
         </div>
      </div>

      {/* --- MODAL BUTIRAN UNIT --- */}
      {selectedUnit && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
           <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
              
              {/* Modal Header */}
              <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex justify-between items-center shrink-0">
                 <div className="flex items-center gap-5">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg ${selectedUnit.health > 80 ? 'bg-emerald-500' : selectedUnit.health > 50 ? 'bg-amber-500' : 'bg-red-500'}`}>
                        {selectedUnit.name.charAt(0)}
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">{selectedUnit.name}</h3>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1 flex items-center gap-2">
                           <School size={14} className="text-indigo-500" /> {selectedUnit.category} &bull; 
                           <span className="text-indigo-600">{selectedUnit.advisor}</span>
                        </p>
                    </div>
                 </div>
                 <button onClick={() => setSelectedUnit(null)} className="p-3 bg-white rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-200 transition-all shadow-sm border border-slate-200">
                    <X size={24} />
                 </button>
              </div>

              {/* Modal Body */}
              <div className="p-8 overflow-y-auto space-y-8">
                 
                 {/* Top Stats Row */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-5 bg-indigo-50 rounded-3xl border border-indigo-100 flex items-center gap-4">
                       <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm"><Users size={24}/></div>
                       <div>
                          <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Keahlian</p>
                          <p className="text-2xl font-black text-slate-800">{selectedUnit.members}</p>
                       </div>
                    </div>
                    <div className="p-5 bg-emerald-50 rounded-3xl border border-emerald-100 flex items-center gap-4">
                       <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm"><TrendingUp size={24}/></div>
                       <div>
                          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Skor Kesihatan</p>
                          <p className="text-2xl font-black text-slate-800">{selectedUnit.health}%</p>
                       </div>
                    </div>
                    <div className="p-5 bg-blue-50 rounded-3xl border border-blue-100 flex items-center gap-4">
                       <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm"><Calendar size={24}/></div>
                       <div>
                          <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Aktiviti Terakhir</p>
                          <p className="text-xs font-bold text-slate-700 leading-tight">
                             {getUnitActivities(selectedUnit.id)[0]?.date || 'Tiada'}
                          </p>
                       </div>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Compliance Checklist */}
                    <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
                       <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                          <ShieldCheck size={20} className="text-indigo-600" /> Semakan Pematuhan
                       </h4>
                       <div className="space-y-4">
                          {[
                            { label: 'Rekod Kehadiran Murid', key: 'att' },
                            { label: 'Laporan Aktiviti Mingguan', key: 'act' },
                            { label: 'Minit Mesyuarat Agung', key: 'min' },
                            { label: 'Laporan Tahunan', key: 'rep' },
                          ].map((item, idx) => {
                             const status = getStatusLabel(item.key, selectedUnit.status[item.key]);
                             return (
                                <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                                   <span className="text-sm font-bold text-slate-600">{item.label}</span>
                                   <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${status.bg} ${status.color}`}>
                                      <status.icon size={14} />
                                      <span className="text-[10px] font-black uppercase tracking-wide">{status.text}</span>
                                   </div>
                                </div>
                             )
                          })}
                       </div>
                    </div>

                    {/* Recent History Log - SYNCED WITH DATA CONTEXT */}
                    <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
                       <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                          <Activity size={20} className="text-orange-500" /> Sejarah Aktiviti
                       </h4>
                       <div className="relative pl-6 border-l-2 border-slate-200 ml-2 space-y-8">
                          {getUnitActivities(selectedUnit.id).length > 0 ? (
                             getUnitActivities(selectedUnit.id).map((act, i) => (
                                <div key={i} className="relative">
                                   <div className="absolute -left-[31px] top-1 w-4 h-4 bg-indigo-600 rounded-full border-4 border-white shadow-sm ring-1 ring-indigo-100"></div>
                                   <div>
                                      <h5 className="text-sm font-bold text-slate-800">{act.title}</h5>
                                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1 flex items-center gap-1">
                                         <Clock size={10} /> {act.date} &bull; {act.status === 'Completed' ? 'Selesai' : act.status}
                                      </p>
                                      {act.location && (
                                         <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                                            <MapPin size={10} /> {act.location}
                                         </p>
                                      )}
                                   </div>
                                </div>
                             ))
                          ) : (
                             <div className="text-center py-8 text-slate-400">
                                <p className="text-xs italic">Tiada rekod aktiviti terkini direkodkan oleh guru penasihat.</p>
                             </div>
                          )}
                       </div>
                    </div>
                 </div>
              </div>

              {/* Modal Footer */}
              <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex gap-4 shrink-0 justify-end">
                 <button onClick={() => setSelectedUnit(null)} className="px-8 py-4 bg-white border border-slate-200 text-slate-600 font-bold rounded-2xl hover:bg-slate-100 transition-all uppercase text-xs tracking-widest shadow-sm">
                    Tutup
                 </button>
              </div>

           </div>
        </div>
      )}
    </div>
  );
};
