
import React, { useState, useEffect } from 'react';
import { 
  ClipboardList, Plus, Search, FileText, CheckCircle2, 
  Clock, Eye, Download, MoreVertical, User, MapPin, 
  X, Save, Trash2, Edit3, Users, MessageSquare, ListTodo,
  FileCheck, Printer, Loader, AlertTriangle
} from 'lucide-react';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

interface ActionItem {
  task: string;
  pic: string;
  deadline: string;
}

interface MeetingMinutesData {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  chairperson: string;
  secretary: string;
  attendance: string;
  agenda: string;
  discussion: string;
  actionItems: ActionItem[];
  status: 'Draft' | 'Submitted' | 'Approved';
}

const INITIAL_MINUTES: MeetingMinutesData[] = [
  { 
    id: '1', 
    title: 'Mesyuarat Jawatankuasa Kokurikulum Bil 1/2026', 
    date: '2026-01-15', 
    time: '14:30', 
    chairperson: 'Encik Yusof (PK Ko)', 
    secretary: 'Puan Sarah',
    location: 'Bilik Wawasan',
    attendance: 'Cikgu Ahmad, Cikgu Jack, Cikgu Rizal, Cikgu Siti, Cikgu Aminah',
    agenda: '1. Ucapan Pengerusi\n2. Pengesahan Minit Lepas\n3. Perancangan Aktiviti Tahunan\n4. Hal-hal Lain',
    discussion: 'Pengerusi membincangkan tarikh Hari Sukan Negara yang perlu diselaraskan dengan takwim daerah. Cikgu Jack mencadangkan penambahan unit Robotik.',
    actionItems: [
      { task: 'Menyediakan kertas kerja Robotik', pic: 'Cikgu Jack', deadline: '2026-02-01' },
      { task: 'Menempah padang untuk Hari Sukan', pic: 'Cikgu Rizal', deadline: '2026-01-30' }
    ],
    status: 'Approved' 
  },
  { 
    id: '2', 
    title: 'Mesyuarat Pemantauan Unit Uniform', 
    date: '2026-02-05', 
    time: '14:00', 
    chairperson: 'Puan Sarah (SU Ko)', 
    secretary: 'Cikgu Aminah',
    location: 'Bilik Gerakan',
    attendance: 'Semua Ketua Unit Uniform',
    agenda: '1. Status Kehadiran Pelajar\n2. Pengurusan Fail Unit',
    discussion: 'Kebanyakan unit telah mencapai 90% kehadiran. Isu fail unit yang tidak lengkap perlu diselesaikan segera.',
    actionItems: [
      { task: 'Kemaskini fail unit uniform', pic: 'Semua Ketua Unit', deadline: '2026-02-15' }
    ],
    status: 'Draft' 
  }
];

export const SecretaryMinutes = () => {
  const [minutesList, setMinutesList] = useState<MeetingMinutesData[]>(() => {
    const saved = localStorage.getItem('srks_minutes_data');
    return saved ? JSON.parse(saved) : INITIAL_MINUTES;
  });

  const [activeTab, setActiveTab] = useState<'all' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<MeetingMinutesData | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<MeetingMinutesData | null>(null);
  
  // Form state
  const [formData, setFormData] = useState<MeetingMinutesData>({
    id: '',
    title: '',
    date: '',
    time: '',
    location: '',
    chairperson: '',
    secretary: '',
    attendance: '',
    agenda: '',
    discussion: '',
    actionItems: [],
    status: 'Draft'
  });

  useEffect(() => {
    localStorage.setItem('srks_minutes_data', JSON.stringify(minutesList));
  }, [minutesList]);

  const handleOpenCreate = () => {
    setSelectedItem(null);
    setFormData({
      id: Date.now().toString(),
      title: '',
      date: new Date().toISOString().split('T')[0],
      time: '14:00',
      location: '',
      chairperson: '',
      secretary: '',
      attendance: '',
      agenda: '',
      discussion: '',
      actionItems: [],
      status: 'Draft'
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: MeetingMinutesData) => {
    setSelectedItem(item);
    setFormData({ ...item });
    setIsFormOpen(true);
  };

  const handleOpenView = (item: MeetingMinutesData) => {
    setSelectedItem(item);
    setIsViewOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItem) {
      setMinutesList(prev => prev.map(m => m.id === formData.id ? formData : m));
    } else {
      setMinutesList(prev => [formData, ...prev]);
    }
    setIsFormOpen(false);
    alert('Minit mesyuarat telah berjaya disimpan.');
  };

  const confirmDelete = () => {
    if (deleteCandidate) {
      setMinutesList(prev => prev.filter(m => m.id !== deleteCandidate.id));
      setDeleteCandidate(null);
    }
  };

  const addActionItem = () => {
    setFormData(prev => ({
      ...prev,
      actionItems: [...prev.actionItems, { task: '', pic: '', deadline: '' }]
    }));
  };

  const removeActionItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      actionItems: prev.actionItems.filter((_, i) => i !== index)
    }));
  };

  const updateActionItem = (index: number, field: keyof ActionItem, value: string) => {
    const updated = [...formData.actionItems];
    updated[index][field] = value;
    setFormData(prev => ({ ...prev, actionItems: updated }));
  };

  const handleDownloadPDF = async (item: MeetingMinutesData) => {
    setIsDownloading(item.id);
    await new Promise(resolve => setTimeout(resolve, 1000));

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // Header Sekolah
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("SEKOLAH KEBANGSAAN RUMAH KEDAI (SRKS)", pageWidth / 2, 20, { align: "center" });
    doc.setFontSize(11);
    doc.text("MINIT MESYUARAT KOKURIKULUM", pageWidth / 2, 27, { align: "center" });
    doc.setLineWidth(0.5);
    doc.line(20, 32, pageWidth - 20, 32);

    // Tajuk & Info Asas
    doc.setFontSize(12);
    doc.text(item.title.toUpperCase(), 20, 45);
    
    autoTable(doc, {
      startY: 50,
      body: [
        ["Tarikh", item.date],
        ["Masa", item.time],
        ["Tempat", item.location],
        ["Pengerusi", item.chairperson],
        ["Setiausaha", item.secretary]
      ],
      theme: 'plain',
      styles: { fontSize: 10, cellPadding: 2 },
      columnStyles: { 0: { fontStyle: 'bold', width: 40 } }
    });

    let currentY = (doc as any).lastAutoTable.finalY + 10;

    // Kehadiran
    doc.setFont("helvetica", "bold");
    doc.text("1.0 KEHADIRAN", 20, currentY);
    currentY += 7;
    doc.setFont("helvetica", "normal");
    const splitAttendance = doc.splitTextToSize(item.attendance, pageWidth - 40);
    doc.text(splitAttendance, 20, currentY);
    currentY += (splitAttendance.length * 5) + 10;

    // Agenda
    doc.setFont("helvetica", "bold");
    doc.text("2.0 AGENDA MESYUARAT", 20, currentY);
    currentY += 7;
    doc.setFont("helvetica", "normal");
    const splitAgenda = doc.splitTextToSize(item.agenda, pageWidth - 40);
    doc.text(splitAgenda, 20, currentY);
    currentY += (splitAgenda.length * 5) + 10;

    // Perbincangan
    doc.setFont("helvetica", "bold");
    doc.text("3.0 PERKARA BERBANGKIT / PERBINCANGAN", 20, currentY);
    currentY += 7;
    doc.setFont("helvetica", "normal");
    const splitDisc = doc.splitTextToSize(item.discussion, pageWidth - 40);
    doc.text(splitDisc, 20, currentY);
    currentY += (splitDisc.length * 5) + 10;

    // Tindakan
    if (item.actionItems.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.text("4.0 TINDAKAN / KEPUTUSAN", 20, currentY);
      autoTable(doc, {
        startY: currentY + 5,
        head: [['Bil', 'Perkara/Tindakan', 'Tindakan Oleh', 'Tarikh Akhir']],
        body: item.actionItems.map((ai, idx) => [idx + 1, ai.task, ai.pic, ai.deadline]),
        theme: 'grid',
        headStyles: { fillColor: [79, 70, 229] },
        styles: { fontSize: 9 }
      });
    }

    doc.save(`Minit_${item.title.replace(/\s+/g, '_')}.pdf`);
    setIsDownloading(null);
  };

  const filteredList = minutesList.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'all' || m.status === 'Draft';
    return matchesSearch && matchesTab;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Minit Mesyuarat Kokurikulum</h2>
          <p className="text-slate-500 text-sm">Pengurusan rekod mesyuarat jawatankuasa sekolah secara sistematik.</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center gap-2 transform active:scale-95"
        >
          <Plus size={18} /> Minit Baru
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
        <div className="p-4 border-b border-slate-50 flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50/50">
           <div className="flex bg-white p-1 rounded-lg border border-slate-200">
              <button 
                onClick={() => setActiveTab('all')} 
                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${activeTab === 'all' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-indigo-600'}`}
              >
                SEMUA
              </button>
              <button 
                onClick={() => setActiveTab('draft')} 
                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${activeTab === 'draft' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-indigo-600'}`}
              >
                DRAF
              </button>
           </div>
           <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Cari tajuk mesyuarat..." 
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-300 transition-all" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
           </div>
        </div>

        <div className="flex-1 overflow-x-auto">
           <table className="w-full text-left">
              <thead className="bg-slate-50/30">
                 <tr>
                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Perincian Mesyuarat</th>
                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pengerusi</th>
                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Status</th>
                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Tindakan</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                 {filteredList.length === 0 ? (
                   <tr>
                     <td colSpan={4} className="p-20 text-center text-slate-400">
                        <FileText size={48} className="mx-auto mb-4 opacity-10" />
                        <p>Tiada rekod minit mesyuarat dijumpai.</p>
                     </td>
                   </tr>
                 ) : (
                   filteredList.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/50 transition-colors group">
                       <td className="p-4">
                          <div className="font-bold text-slate-700 text-sm mb-1 group-hover:text-indigo-600 transition-colors">{m.title}</div>
                          <div className="flex items-center gap-3">
                             <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider"><Clock size={12}/> {m.date}</div>
                             <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider"><MapPin size={12}/> {m.location}</div>
                          </div>
                       </td>
                       <td className="p-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                             <User size={14} className="text-slate-400" /> {m.chairperson}
                          </div>
                       </td>
                       <td className="p-4 text-center">
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                            m.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 
                            m.status === 'Submitted' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}>
                             {m.status === 'Approved' ? 'Sah' : m.status === 'Submitted' ? 'Menunggu' : 'Draf'}
                          </span>
                       </td>
                       <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                             <button 
                               onClick={() => handleOpenView(m)} 
                               className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" 
                               title="Lihat"
                             >
                                <Eye size={16} />
                             </button>
                             <button 
                               onClick={() => handleOpenEdit(m)}
                               className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                               title="Sunting"
                             >
                                <Edit3 size={16} />
                             </button>
                             <button 
                               onClick={() => handleDownloadPDF(m)}
                               disabled={isDownloading === m.id}
                               className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all disabled:opacity-50" 
                               title="Muat Turun PDF"
                             >
                                {isDownloading === m.id ? <Loader size={16} className="animate-spin" /> : <Download size={16} />}
                             </button>
                             <button 
                               onClick={() => setDeleteCandidate(m)}
                               className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                               title="Hapus"
                             >
                                <Trash2 size={16} />
                             </button>
                          </div>
                       </td>
                    </tr>
                   ))
                 )}
              </tbody>
           </table>
        </div>
      </div>

      {/* --- CREATE / EDIT FORM MODAL --- */}
      {isFormOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
           <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
              <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg">
                          <ClipboardList size={24} />
                      </div>
                      <div>
                          <h3 className="text-xl font-bold text-slate-800">{selectedItem ? 'Sunting Minit Mesyuarat' : 'Minit Mesyuarat Baru'}</h3>
                          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Format Standard SRKS</p>
                      </div>
                  </div>
                  <button onClick={() => setIsFormOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400">
                      <X size={24} />
                  </button>
              </div>

              <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-8 space-y-6">
                  {/* Section 1: Header Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all md:col-span-2">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tajuk Mesyuarat</label>
                          <input 
                            required
                            type="text" 
                            className="w-full bg-transparent outline-none text-black font-bold text-lg placeholder-slate-300"
                            placeholder="cth: Mesyuarat Jawatankuasa Kokurikulum Bil 2/2026"
                            value={formData.title}
                            onChange={e => setFormData({...formData, title: e.target.value})}
                          />
                      </div>
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tarikh</label>
                          <input 
                            required
                            type="date" 
                            className="w-full bg-transparent outline-none text-black font-semibold"
                            value={formData.date}
                            onChange={e => setFormData({...formData, date: e.target.value})}
                          />
                      </div>
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tempat</label>
                          <input 
                            required
                            type="text" 
                            className="w-full bg-transparent outline-none text-black font-semibold"
                            placeholder="cth: Bilik Wawasan"
                            value={formData.location}
                            onChange={e => setFormData({...formData, location: e.target.value})}
                          />
                      </div>
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Pengerusi</label>
                          <input 
                            required
                            type="text" 
                            className="w-full bg-transparent outline-none text-black font-semibold"
                            placeholder="cth: Encik Yusof bin Abu"
                            value={formData.chairperson}
                            onChange={e => setFormData({...formData, chairperson: e.target.value})}
                          />
                      </div>
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Setiausaha</label>
                          <input 
                            required
                            type="text" 
                            className="w-full bg-transparent outline-none text-black font-semibold"
                            placeholder="cth: Puan Sarah binti Ali"
                            value={formData.secretary}
                            onChange={e => setFormData({...formData, secretary: e.target.value})}
                          />
                      </div>
                  </div>

                  {/* Section 2: Attendance & Agenda */}
                  <div className="space-y-4">
                      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                          <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                             <Users size={14} className="text-indigo-500" /> Senarai Kehadiran
                          </label>
                          <textarea 
                            rows={3}
                            className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-100 transition-all text-black"
                            placeholder="Senaraikan nama ahli yang hadir (pisahkan dengan koma)..."
                            value={formData.attendance}
                            onChange={e => setFormData({...formData, attendance: e.target.value})}
                          />
                      </div>
                      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                          <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                             <ListTodo size={14} className="text-blue-500" /> Agenda Mesyuarat
                          </label>
                          <textarea 
                            rows={4}
                            className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-mono text-black"
                            placeholder="1. Ucapan Pengerusi&#10;2. Pengesahan Minit&#10;3. ..."
                            value={formData.agenda}
                            onChange={e => setFormData({...formData, agenda: e.target.value})}
                          />
                      </div>
                      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                          <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                             <MessageSquare size={14} className="text-purple-500" /> Perbincangan / Perkara Berbangkit
                          </label>
                          <textarea 
                            rows={6}
                            className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-100 transition-all leading-relaxed text-black"
                            placeholder="Catatkan intipati perbincangan di sini..."
                            value={formData.discussion}
                            onChange={e => setFormData({...formData, discussion: e.target.value})}
                          />
                      </div>
                  </div>

                  {/* Section 3: Action Items */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                      <div className="flex justify-between items-center mb-6">
                        <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <FileCheck size={14} className="text-emerald-500" /> Tindakan & Keputusan
                        </label>
                        <button 
                          type="button" 
                          onClick={addActionItem}
                          className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors flex items-center gap-1"
                        >
                          <Plus size={14} /> Tambah Tindakan
                        </button>
                      </div>

                      <div className="space-y-3">
                        {formData.actionItems.map((ai, idx) => (
                          <div key={idx} className="flex gap-3 p-4 bg-slate-50 rounded-2xl group border border-transparent hover:border-emerald-100 transition-all">
                             <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div>
                                   <input 
                                     placeholder="Perkara/Tindakan"
                                     className="w-full bg-transparent border-b border-slate-200 focus:border-indigo-500 outline-none py-1 text-sm font-bold text-black"
                                     value={ai.task}
                                     onChange={e => updateActionItem(idx, 'task', e.target.value)}
                                   />
                                </div>
                                <div>
                                   <input 
                                     placeholder="Tindakan Oleh"
                                     className="w-full bg-transparent border-b border-slate-200 focus:border-indigo-500 outline-none py-1 text-sm text-black font-medium"
                                     value={ai.pic}
                                     onChange={e => updateActionItem(idx, 'pic', e.target.value)}
                                   />
                                </div>
                                <div>
                                   <input 
                                     type="date"
                                     className="w-full bg-transparent border-b border-slate-200 focus:border-indigo-500 outline-none py-1 text-sm text-black font-medium"
                                     value={ai.deadline}
                                     onChange={e => updateActionItem(idx, 'deadline', e.target.value)}
                                   />
                                </div>
                             </div>
                             <button type="button" onClick={() => removeActionItem(idx)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                                <Trash2 size={16} />
                             </button>
                          </div>
                        ))}
                      </div>
                  </div>
              </form>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4 shrink-0">
                  <button type="button" onClick={() => setIsFormOpen(false)} className="flex-1 py-4 text-slate-600 font-bold hover:bg-slate-200 rounded-2xl border border-slate-200 transition-all">Batal</button>
                  <button onClick={handleSave} className="flex-[2] py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-3">
                      <Save size={20} /> Simpan Minit Mesyuarat
                  </button>
              </div>
           </div>
        </div>
      )}

      {/* --- VIEW MODAL --- */}
      {isViewOpen && selectedItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
           <div className="bg-slate-100 w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
              <div className="bg-white px-8 py-4 border-b border-slate-200 flex justify-between items-center sticky top-0 z-10 shrink-0">
                  <div>
                      <h3 className="text-lg font-bold text-slate-800">Pratonton Minit Mesyuarat</h3>
                      <p className="text-slate-500 text-xs mt-1 uppercase font-bold tracking-widest">{selectedItem.title}</p>
                  </div>
                  <button onClick={() => setIsViewOpen(null)} className="text-slate-400 hover:text-slate-800 transition-colors p-1 bg-slate-50 rounded-full border border-slate-200">
                      <X size={24} />
                  </button>
              </div>
              
              <div className="p-12 overflow-y-auto bg-slate-200 flex justify-center flex-1">
                  <div className="bg-white w-full max-w-[21cm] min-h-[29.7cm] shadow-xl p-[2.5cm] relative text-slate-900 leading-relaxed font-serif">
                      {/* Header Sekolah */}
                      <div className="text-center mb-8 border-b-2 border-black pb-4 font-sans">
                          <h2 className="font-bold text-lg uppercase">Sekolah Kebangsaan Rumah Kedai (SRKS)</h2>
                          <h3 className="font-semibold text-sm uppercase">Peti Surat 1234, 56789 Kuala Lumpur</h3>
                          <div className="w-full h-0.5 bg-black mt-1"></div>
                      </div>

                      <div className="text-center mb-10">
                          <h1 className="font-bold text-xl uppercase underline underline-offset-8">MINIT MESYUARAT</h1>
                          <h2 className="font-bold text-md mt-4 uppercase">{selectedItem.title}</h2>
                      </div>

                      <div className="space-y-8 text-sm text-black">
                          <div className="grid grid-cols-[120px_1fr] gap-2">
                              <span className="font-bold">Tarikh:</span> <span>{selectedItem.date}</span>
                              <span className="font-bold">Masa:</span> <span>{selectedItem.time}</span>
                              <span className="font-bold">Tempat:</span> <span>{selectedItem.location}</span>
                              <span className="font-bold">Pengerusi:</span> <span>{selectedItem.chairperson}</span>
                              <span className="font-bold">Setiausaha:</span> <span>{selectedItem.secretary}</span>
                          </div>

                          <div className="space-y-4">
                              <h4 className="font-bold underline">1.0 PERUTUSAN PENGERUSI</h4>
                              <p className="text-justify leading-relaxed">
                                 Pengerusi mengalu-alukan kehadiran semua ahli ke mesyuarat kali ini. Beliau menekankan kepentingan pengurusan kokurikulum yang lebih efisien bagi sesi 2026.
                              </p>

                              <h4 className="font-bold underline">2.0 KEHADIRAN</h4>
                              <p>{selectedItem.attendance}</p>

                              <h4 className="font-bold underline">3.0 AGENDA MESYUARAT</h4>
                              <p className="whitespace-pre-wrap">{selectedItem.agenda}</p>

                              <h4 className="font-bold underline">4.0 PERBINCANGAN / PERKARA BERBANGKIT</h4>
                              <p className="whitespace-pre-wrap text-justify">{selectedItem.discussion}</p>

                              {selectedItem.actionItems.length > 0 && (
                                <div className="space-y-4">
                                   <h4 className="font-bold underline">5.0 TINDAKAN / KEPUTUSAN</h4>
                                   <table className="w-full border-collapse border border-black text-xs font-sans text-black">
                                      <thead>
                                         <tr className="bg-slate-50">
                                            <th className="border border-black p-2 w-10">Bil</th>
                                            <th className="border border-black p-2">Tindakan</th>
                                            <th className="border border-black p-2 w-32 text-center">Tindakan Oleh</th>
                                            <th className="border border-black p-2 w-24 text-center">Tarikh Akhir</th>
                                         </tr>
                                      </thead>
                                      <tbody>
                                         {selectedItem.actionItems.map((ai, i) => (
                                            <tr key={i}>
                                               <td className="border border-black p-2 text-center">{i+1}</td>
                                               <td className="border border-black p-2">{ai.task}</td>
                                               <td className="border border-black p-2 text-center font-bold">{ai.pic}</td>
                                               <td className="border border-black p-2 text-center">{ai.deadline}</td>
                                            </tr>
                                         ))}
                                      </tbody>
                                   </table>
                                </div>
                              )}
                          </div>
                      </div>

                      <div className="mt-16 grid grid-cols-2 gap-20 font-sans text-black">
                          <div className="text-center">
                              <p className="mb-20">Disediakan oleh,</p>
                              <div className="w-48 h-px bg-black mx-auto"></div>
                              <p className="font-bold mt-2 uppercase">{selectedItem.secretary}</p>
                              <p className="text-[10px]">Setiausaha Kokurikulum</p>
                          </div>
                          <div className="text-center">
                              <p className="mb-20">Disahkan oleh,</p>
                              <div className="w-48 h-px bg-black mx-auto"></div>
                              <p className="font-bold mt-2 uppercase">{selectedItem.chairperson}</p>
                              <p className="text-[10px]">Pengerusi</p>
                          </div>
                      </div>
                  </div>
              </div>

              <div className="px-8 py-6 bg-white border-t border-slate-200 flex justify-end gap-3 shrink-0">
                  <button onClick={() => handleDownloadPDF(selectedItem)} className="px-6 py-2.5 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 flex items-center gap-2">
                      <Download size={18} /> Muat Turun PDF
                  </button>
                  <button onClick={() => setIsViewOpen(null)} className="px-6 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-all">
                      Tutup
                  </button>
              </div>
           </div>
        </div>
      )}

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/90 backdrop-blur-md p-4 animate-fade-in">
           <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up">
              <div className="p-8 text-center">
                 <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                    <Trash2 size={40} />
                 </div>
                 <h3 className="text-2xl font-bold text-slate-800 mb-2">Hapus Minit Mesyuarat?</h3>
                 <p className="text-slate-500 text-sm leading-relaxed mb-8 px-4">
                    Adakah anda pasti mahu menghapuskan rekod <br/>
                    <span className="font-bold text-slate-800 italic">"{deleteCandidate.title}"</span>? <br/><br/>
                    Tindakan ini tidak boleh dikembalikan.
                 </p>
                 
                 <div className="flex gap-4">
                    <button 
                      onClick={() => setDeleteCandidate(null)}
                      className="flex-1 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all"
                    >
                       Batal
                    </button>
                    <button 
                      onClick={confirmDelete}
                      className="flex-1 py-4 bg-red-600 text-white font-bold rounded-2xl shadow-xl shadow-red-100 hover:bg-red-700 transition-all flex items-center justify-center gap-2"
                    >
                       <Trash2 size={18} /> Ya, Hapus
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
