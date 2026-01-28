
import React, { useState } from 'react';
import { 
  Send, 
  CheckCircle2, 
  FileStack, 
  AlertCircle, 
  Clock, 
  ChevronRight, 
  FileText, 
  UserCheck, 
  PackageOpen,
  BookOpen,
  Download,
  Loader,
  ShieldCheck,
  Layout,
  Image as ImageIcon,
  BarChart3,
  Users,
  X,
  Maximize2,
  Printer,
  FileSearch,
  BookMarked,
  History,
  Archive,
  Eye,
  CheckCircle,
  Search,
  ArrowLeft,
  Calendar,
  FileDown,
  ChevronDown,
  ClipboardCheck,
  Building2,
  CalendarDays
} from 'lucide-react';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

interface UniformUnit {
  id: string;
  name: string;
  advisor: string;
  members: number;
  attendance: number;
  status: 'Ready' | 'Sent';
  images: string[];
  summary: string;
}

interface ArchivePackage {
  id: string;
  title: string;
  date: string;
  status: 'Approved' | 'Sent';
  totalUnits: number;
  averageAttendance: string;
  preparedBy: string;
  unitStats: { name: string, members: number, attendance: string, advisor: string }[];
}

const UNIFORM_UNITS: UniformUnit[] = [
  { 
    id: 'U1', 
    name: 'PENGAKAP', 
    advisor: 'Cikgu Ahmad', 
    members: 45, 
    attendance: 92, 
    status: 'Ready', 
    images: [
      'https://images.unsplash.com/photo-1526634333678-a3f2d01e5491?q=80&w=600', 
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=600'
    ],
    summary: 'Unit Pengakap telah menjalankan latihan kawad kaki asas dan kemahiran ikatan simpulan sepanjang bulan ini. Fokus utama adalah persediaan Perkhemahan Perdana.'
  },
  { 
    id: 'U2', 
    name: 'KADET REMAJA SEKOLAH (KRS)', 
    advisor: 'Cikgu Aminah', 
    members: 38, 
    attendance: 88, 
    status: 'Ready', 
    images: [
      'https://images.unsplash.com/photo-1504185132232-f63085a6a957?q=80&w=600'
    ],
    summary: 'KRS menumpukan kepada kemahiran pertolongan cemas dan bantuan awal. Murid telah didedahkan dengan prosedur CPR dan balutan luka asas.'
  },
  { 
    id: 'U3', 
    name: 'BULAN SABIT MERAH (BSMM)', 
    advisor: 'Cikgu Rizal', 
    members: 42, 
    attendance: 95, 
    status: 'Ready', 
    images: [
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=600'
    ],
    summary: 'Aktiviti bulanan merangkumi simulasi kecemasan dan pengenalan kepada peralatan perubatan asas yang terdapat di dalam peti kecemasan sekolah.'
  },
  { 
    id: 'U4', 
    name: 'TUNAS PUTERI', 
    advisor: 'Cikgu Siti', 
    members: 30, 
    attendance: 90, 
    status: 'Ready', 
    images: [
      'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?q=80&w=600'
    ],
    summary: 'Tunas Puteri aktif menjalankan aktiviti masakan outdoor dan kemahiran kraf tangan tradisional menggunakan bahan kitar semula.'
  },
];

const ARCHIVE_DATA: ArchivePackage[] = [
  { 
    id: 'ARC-2026-10-01', 
    title: 'Pakej Kokurikulum Oktober 2026', 
    date: '25 Okt 2026', 
    status: 'Approved', 
    totalUnits: 4, 
    averageAttendance: '89.5%', 
    preparedBy: 'Pn. Sarah (SU)',
    unitStats: [
      { name: 'PENGAKAP', members: 45, attendance: '92%', advisor: 'Cikgu Ahmad' },
      { name: 'KRS', members: 38, attendance: '88%', advisor: 'Cikgu Aminah' },
      { name: 'BSMM', members: 42, attendance: '95%', advisor: 'Cikgu Rizal' },
      { name: 'TUNAS PUTERI', members: 30, attendance: '90%', advisor: 'Cikgu Siti' }
    ]
  },
  { 
    id: 'ARC-2026-03-15', 
    title: 'Laporan Penggal 1 Bersepadu', 
    date: '15 Mac 2026', 
    status: 'Approved', 
    totalUnits: 4, 
    averageAttendance: '91.2%', 
    preparedBy: 'Pn. Sarah (SU)',
    unitStats: [
      { name: 'PENGAKAP', members: 45, attendance: '91%', advisor: 'Cikgu Ahmad' },
      { name: 'KRS', members: 38, attendance: '89%', advisor: 'Cikgu Aminah' },
      { name: 'BSMM', members: 42, attendance: '94%', advisor: 'Cikgu Rizal' },
      { name: 'TUNAS PUTERI', members: 30, attendance: '91%', advisor: 'Cikgu Siti' }
    ]
  },
  { 
    id: 'ARC-2026-06-30', 
    title: 'Analisis Sukan & Permainan Q2', 
    date: '30 Jun 2026', 
    status: 'Sent', 
    totalUnits: 2, 
    averageAttendance: '85.0%', 
    preparedBy: 'Pn. Sarah (SU)',
    unitStats: [
      { name: 'BOLA SEPAK', members: 22, attendance: '82%', advisor: 'Cikgu Rizal' },
      { name: 'BADMINTON', members: 18, attendance: '88%', advisor: 'Cikgu Nora' }
    ]
  },
];

export const SecretarySendToPK = () => {
  const [isBundling, setIsBundling] = useState(false);
  const [units, setUnits] = useState<UniformUnit[]>(UNIFORM_UNITS);
  const [previewData, setPreviewData] = useState<{type: 'Full' | 'Unit', data: any} | null>(null);
  const [viewingArchive, setViewingArchive] = useState<ArchivePackage | null>(null);
  const [showFullHistory, setShowFullHistory] = useState(false);
  const [archiveSearch, setArchiveSearch] = useState('');
  const [isDownloadingArchive, setIsDownloadingArchive] = useState(false);

  // Helper: Image to Base64
  const getBase64Image = async (url: string): Promise<string> => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    } catch {
      return '';
    }
  };

  const generateHeader = (doc: jsPDF, pageWidth: number) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("SEKOLAH KEBANGSAAN RUMAH KEDAI (SRKS)", pageWidth / 2, 20, { align: 'center' });
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("Peti Surat 1234, 56789 Kuala Lumpur, Wilayah Persekutuan", pageWidth / 2, 26, { align: 'center' });
    doc.setLineWidth(1);
    doc.line(20, 30, pageWidth - 20, 30);
    doc.setLineWidth(0.2);
    doc.line(20, 31.5, pageWidth - 20, 31.5);
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text("SESI AKADEMIK 2026 / 2027 • BAHAGIAN KOKURIKULUM", pageWidth / 2, 36, { align: 'center' });
    doc.setTextColor(0);
  };

  const generateIntegratedBookPDF = async () => {
    setIsBundling(true);
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    // --- PAGE 1: COVER ---
    doc.setFillColor(30, 41, 59);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.5);
    doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(26);
    doc.text("BUKU LAPORAN BERSEPADU", pageWidth / 2, 100, { align: 'center' });
    doc.setFontSize(32);
    doc.text("UNIT BERUNIFORM", pageWidth / 2, 120, { align: 'center' });
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text("LAPORAN PRESTASI DAN AKTIVITI BULANAN", pageWidth / 2, 135, { align: 'center' });
    doc.setLineWidth(1.5);
    doc.line(pageWidth / 2 - 40, 145, pageWidth / 2 + 40, 145);
    doc.setFontSize(11);
    doc.text("SESI AKADEMIK 2026 / 2027", pageWidth / 2, 155, { align: 'center' });
    doc.setFontSize(10);
    doc.text("DISEDIAKAN OLEH:", pageWidth / 2, 240, { align: 'center' });
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("SETIAUSAHA KOKURIKULUM SRKS", pageWidth / 2, 248, { align: 'center' });

    // --- PAGE 2: EXECUTIVE SUMMARY ---
    doc.addPage();
    generateHeader(doc, pageWidth);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("1.0 RUMUSAN EKSEKUTIF KESELURUHAN", 20, 50);
    autoTable(doc, {
      startY: 55,
      head: [['Kategori Statistik', 'Nilai / Status']],
      body: [
        ['Jumlah Unit Beruniform Berdaftar', '4 Unit Utama'],
        ['Jumlah Keseluruhan Ahli', '163 Murid'],
        ['Purata Kehadiran Sekolah (Kokurikulum)', '91.25%'],
        ['Status Penghantaran Laporan', '100% Selesai & Disahkan SU']
      ],
      theme: 'striped',
      headStyles: { fillColor: [30, 41, 59] }
    });
    doc.setFontSize(12);
    doc.text("Analisis Prestasi Mengikut Unit", 20, (doc as any).lastAutoTable.finalY + 15);
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 20,
      head: [['Bil', 'Unit Beruniform', 'Guru Penasihat', 'Ahli', 'Purata Hadir']],
      body: units.map((u, i) => [i + 1, u.name, u.advisor, u.members, `${u.attendance}%`]),
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }
    });

    // --- PAGE 3+: INDIVIDUAL UNIT PAGES ---
    for (const unit of units) {
      doc.addPage();
      generateHeader(doc, pageWidth);
      doc.setFontSize(18);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 41, 59);
      doc.text(unit.name, 20, 50);
      doc.setLineWidth(0.5);
      doc.line(20, 52, 80, 52);
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("2.0 LAPORAN RINGKAS AKTIVITI", 20, 65);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const splitSummary = doc.splitTextToSize(unit.summary + " Aktiviti dijalankan mengikut modul yang ditetapkan oleh KPM dan mendapat kerjasama yang baik daripada semua murid dan guru penasihat.", pageWidth - 40);
      doc.text(splitSummary, 20, 72);
      let currentY = 72 + (splitSummary.length * 5) + 15;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("3.0 LAMPIRAN VISUAL (GAMBAR)", 20, currentY);
      currentY += 8;
      const imgW = 80;
      const imgH = 60;
      for (let i = 0; i < unit.images.length; i++) {
          const xPos = i % 2 === 0 ? 20 : 110;
          const base64 = await getBase64Image(unit.images[i]);
          if (base64) {
              doc.addImage(base64, 'JPEG', xPos, currentY, imgW, imgH);
              doc.setFontSize(8);
              doc.setFont("helvetica", "italic");
              doc.text(`Rajah ${i + 1}: Aktiviti Mingguan ${unit.name}`, xPos + imgW/2, currentY + imgH + 5, { align: 'center' });
          }
          if (i % 2 !== 0 || i === unit.images.length - 1) {
            currentY += imgH + 20;
          }
      }
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(150);
      doc.text(`Dijana secara automatik oleh Sistem SRKS | Muka Surat ${doc.internal.getNumberOfPages()}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    }

    doc.save(`Buku_Laporan_Koku_Bersepadu_2026.pdf`);
    setIsBundling(false);
  };

  const generateArchivePDF = async (pkg: ArchivePackage) => {
    setIsDownloadingArchive(true);
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    // Cover Page
    doc.setFillColor(79, 70, 229); // Indigo 600
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    doc.setTextColor(255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(30);
    doc.text("SALINAN ARKIB DIGITAL", pageWidth / 2, 100, { align: 'center' });
    doc.setFontSize(22);
    doc.text(pkg.title.toUpperCase(), pageWidth / 2, 120, { align: 'center' });
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`ID PAKEJ: ${pkg.id} | TARIKH: ${pkg.date}`, pageWidth / 2, 140, { align: 'center' });
    doc.text(`DISEDIAKAN OLEH: ${pkg.preparedBy}`, pageWidth / 2, 150, { align: 'center' });
    
    // Page 2: Summary
    doc.addPage();
    generateHeader(doc, pageWidth);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("RUMUSAN PAKEJ ARKIB", 20, 50);
    
    autoTable(doc, {
      startY: 60,
      head: [['Kategori Statistik', 'Nilai']],
      body: [
        ['Jumlah Unit Terlibat', pkg.totalUnits.toString()],
        ['Purata Kehadiran Keseluruhan', pkg.averageAttendance],
        ['Status Terakhir', pkg.status === 'Approved' ? 'DISAHKAN (APPROVED)' : 'DIHANTAR (SENT)'],
        ['Tarikh Penjanaan Arkib', new Date().toLocaleString()]
      ],
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] }
    });

    doc.setFontSize(14);
    doc.text("Analisis Prestasi Unit Semasa Arkib", 20, (doc as any).lastAutoTable.finalY + 15);
    
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 20,
      head: [['Bil', 'Nama Unit', 'Bil. Ahli', 'Purata Hadir']],
      body: pkg.unitStats.map((u, i) => [i + 1, u.name, u.members, u.attendance]),
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59] }
    });

    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`Dokumen ini adalah salinan sah dari Arkib Digital SRKS`, pageWidth / 2, pageHeight - 15, { align: 'center' });

    doc.save(`Salinan_Arkib_${pkg.id}_${pkg.date.replace(/\s+/g, '_')}.pdf`);
    setIsDownloadingArchive(false);
  };

  const handleSendIndividual = (id: string) => {
    setUnits(prev => prev.map(u => u.id === id ? { ...u, status: 'Sent' } : u));
    alert(`Laporan unit berjaya dihantar ke sistem PK Kokurikulum.`);
  };

  const openPreview = (type: 'Full' | 'Unit', data: any) => {
    setPreviewData({ type, data });
  };

  const renderPaperHeader = () => (
    <div className="text-center mb-12 border-b-4 border-double border-slate-900 pb-8 font-sans">
      <h2 className="font-black text-2xl uppercase tracking-tighter leading-none mb-2">Sekolah Kebangsaan Rumah Kedai (SRKS)</h2>
      <h3 className="font-bold text-lg uppercase text-slate-700 tracking-tight">Peti Surat 1234, 56789 Kuala Lumpur, Wilayah Persekutuan</h3>
      <div className="flex items-center justify-center gap-6 mt-6 text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em]">
        <span className="flex items-center gap-2"><Clock size={14}/> Sesi 2026/2027</span>
        <span className="w-2 h-2 bg-slate-200 rounded-full"></span>
        <span className="flex items-center gap-2"><Users size={14}/> Bahagian Kokurikulum</span>
      </div>
    </div>
  );

  const filteredArchives = ARCHIVE_DATA.filter(a => a.title.toLowerCase().includes(archiveSearch.toLowerCase()) || a.id.toLowerCase().includes(archiveSearch.toLowerCase()));

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {!showFullHistory ? (
        <>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-3xl font-black text-slate-800 tracking-tight">Hantar Laporan ke PK Ko</h2>
              <p className="text-slate-500 font-medium italic">Sahkan dan bundel semua rekod unit untuk semakan pengurusan atasan.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Main Bundle Card */}
            <div className="lg:col-span-8 space-y-8">
               <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700"></div>
                  <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl"></div>
                  
                  <div className="relative z-10">
                     <div className="flex items-center gap-6 mb-8">
                        <div className="p-5 bg-white/10 backdrop-blur-md rounded-[2rem] border border-white/10 shadow-inner">
                           <BookMarked size={48} className="text-indigo-400" />
                        </div>
                        <div>
                           <h3 className="text-3xl font-black tracking-tight">Buku Laporan Bersepadu</h3>
                           <p className="text-slate-400 text-lg font-medium">Bundel Lengkap Unit Beruniform Sesi 2026</p>
                        </div>
                     </div>
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6">
                           <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Struktur Buku Laporan</p>
                           <ul className="space-y-3">
                              <li className="flex items-center gap-3 text-sm font-bold text-slate-200"><ShieldCheck size={16} className="text-indigo-400"/> Kulit Buku Profesional</li>
                              <li className="flex items-center gap-3 text-sm font-bold text-slate-200"><BarChart3 size={16} className="text-indigo-400"/> Analitik Sekolah & Unit</li>
                              <li className="flex items-center gap-3 text-sm font-bold text-slate-200"><ImageIcon size={16} className="text-indigo-400"/> Lampiran Gambar Aktiviti</li>
                           </ul>
                        </div>
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 flex flex-col justify-center">
                           <div className="flex justify-between items-end mb-2">
                              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Pengumpulan Data</span>
                              <span className="text-2xl font-black text-indigo-400">100%</span>
                           </div>
                           <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                              <div className="h-full bg-indigo-500 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.6)]" style={{width: '100%'}}></div>
                           </div>
                           <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-widest text-right">Semua Unit Telah Sedia</p>
                        </div>
                     </div>

                     <div className="flex gap-4">
                        <button 
                          onClick={() => openPreview('Full', units)}
                          className="flex-1 py-5 bg-white/10 border border-white/20 text-white font-black rounded-2xl hover:bg-white/20 transition-all flex items-center justify-center gap-3"
                        >
                           <FileSearch size={24} /> Pratonton Buku
                        </button>
                        <button 
                          onClick={generateIntegratedBookPDF}
                          disabled={isBundling}
                          className="flex-[2] py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-4 group"
                        >
                            {isBundling ? (
                              <><Loader size={28} className="animate-spin" /> Sedang Menjana...</>
                            ) : (
                              <>
                                <FileStack size={28} className="group-hover:rotate-6 transition-transform" /> 
                                Jana & Hantar Sekarang
                              </>
                            )}
                        </button>
                     </div>
                  </div>
               </div>

               {/* Unit Grid */}
               <div className="space-y-4">
                  <h3 className="text-xl font-black text-slate-800 ml-4 flex items-center gap-2">
                    <Layout size={20} className="text-indigo-600" /> Pengurusan Unit Individu
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     {units.map((unit) => (
                        <div key={unit.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
                           <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16 group-hover:bg-indigo-50 transition-colors"></div>
                           <div className="flex justify-between items-start mb-6 relative z-10">
                              <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg">
                                 {unit.name.charAt(0)}
                              </div>
                              {unit.status === 'Sent' ? (
                                 <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black px-4 py-1.5 rounded-full uppercase border border-emerald-100 flex items-center gap-2">
                                    <CheckCircle2 size={14}/> Telah Dihantar
                                 </span>
                              ) : (
                                 <span className="bg-indigo-50 text-indigo-600 text-[10px] font-black px-4 py-1.5 rounded-full uppercase border border-indigo-100">Status: Sedia</span>
                              )}
                           </div>
                           <h4 className="font-black text-slate-800 text-lg mb-1 uppercase tracking-tight relative z-10">{unit.name}</h4>
                           <p className="text-xs text-slate-400 font-bold mb-6 relative z-10">{unit.advisor}</p>
                           <div className="grid grid-cols-2 gap-4 mb-8 relative z-10">
                              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Bil. Ahli</p>
                                 <p className="text-lg font-black text-slate-700">{unit.members} Murid</p>
                              </div>
                              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Kehadiran</p>
                                 <p className="text-lg font-black text-emerald-600">{unit.attendance}%</p>
                              </div>
                           </div>
                           <div className="flex gap-3 relative z-10">
                              <button 
                                onClick={() => openPreview('Unit', unit)}
                                className="flex-1 py-4 bg-slate-100 text-slate-600 font-black text-xs rounded-xl hover:bg-slate-200 transition-all uppercase tracking-widest flex items-center justify-center gap-2"
                              >
                                 <Maximize2 size={16} /> Pratonton
                              </button>
                              <button 
                                onClick={() => handleSendIndividual(unit.id)}
                                disabled={unit.status === 'Sent'}
                                className={`flex-1 py-4 font-black text-xs rounded-xl transition-all uppercase tracking-widest flex items-center justify-center gap-2 ${unit.status === 'Sent' ? 'bg-slate-50 text-slate-300' : 'bg-slate-900 text-white hover:bg-black shadow-lg shadow-slate-200'}`}
                              >
                                 {unit.status === 'Sent' ? 'Selesai' : <><Send size={16} /> Hantar Unit</>}
                              </button>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </div>

            {/* Right Panel: Packages Sidebar */}
            <div className="lg:col-span-4 space-y-8">
               <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                  <h3 className="font-black text-slate-800 mb-6 flex items-center gap-2 text-lg"><PackageOpen size={24} className="text-indigo-600" /> Arkib Pakej Laporan</h3>
                  <div className="space-y-4">
                     {ARCHIVE_DATA.slice(0, 3).map(p => (
                        <div 
                          key={p.id} 
                          onClick={() => setViewingArchive(p)}
                          className="p-5 bg-slate-50 rounded-3xl border border-slate-100 hover:border-indigo-300 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group"
                        >
                           <div className="flex justify-between items-start mb-3">
                              <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${p.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}`}>
                                 {p.status === 'Approved' ? 'Telah Disahkan' : 'Dalam Semakan'}
                              </span>
                              <Maximize2 size={16} className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
                           </div>
                           <h4 className="text-sm font-black text-slate-700 mb-2 leading-tight uppercase group-hover:text-indigo-600 transition-colors">{p.title}</h4>
                           <div className="flex items-center justify-between mt-4">
                              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase">
                                 <Clock size={12}/> {p.date}
                              </div>
                              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Lihat Butiran</span>
                           </div>
                        </div>
                     ))}
                  </div>
                  <button 
                    onClick={() => setShowFullHistory(true)}
                    className="w-full mt-6 py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs font-black hover:bg-slate-50 hover:border-indigo-200 hover:text-indigo-600 transition-all uppercase tracking-widest flex items-center justify-center gap-2"
                  >
                    <History size={16} /> Lihat Arkib Penuh
                  </button>
               </div>
            </div>
          </div>
        </>
      ) : (
        /* FULL HISTORY VIEW */
        <div className="space-y-6 animate-fade-in">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                 <button 
                   onClick={() => setShowFullHistory(false)}
                   className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all shadow-sm"
                 >
                    <ArrowLeft size={24} />
                 </button>
                 <div>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Arkib Penuh Pakej</h2>
                    <p className="text-slate-500 font-medium">Senarai keseluruhan hantaran laporan kepada PK Kokurikulum.</p>
                 </div>
              </div>
              <div className="relative w-full md:w-80 group">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                 <input 
                   type="text" 
                   placeholder="Cari arkib (cth: Okt 2026)..." 
                   className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-400 transition-all text-sm font-medium"
                   value={archiveSearch}
                   onChange={e => setArchiveSearch(e.target.value)}
                 />
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArchives.length === 0 ? (
                 <div className="col-span-full py-24 text-center bg-white rounded-[3rem] border border-slate-100">
                    <PackageOpen size={64} className="mx-auto text-slate-200 mb-4" />
                    <p className="text-slate-400 font-black uppercase tracking-widest text-sm">Tiada arkib ditemui</p>
                 </div>
              ) : (
                filteredArchives.map(p => (
                   <div 
                      key={p.id} 
                      onClick={() => setViewingArchive(p)}
                      className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group relative overflow-hidden"
                   >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16 group-hover:bg-indigo-50 transition-colors"></div>
                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-6">
                           <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg ${p.status === 'Approved' ? 'bg-emerald-500' : 'bg-indigo-500'}`}>
                              <Archive size={28} />
                           </div>
                           <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase border ${p.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>
                              {p.status === 'Approved' ? 'DISAHKAN' : 'DIHANTAR'}
                           </span>
                        </div>
                        <h4 className="text-lg font-black text-slate-800 uppercase tracking-tight leading-tight mb-4 group-hover:text-indigo-600 transition-colors">{p.title}</h4>
                        
                        <div className="grid grid-cols-2 gap-4 mb-8">
                           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Tarikh Arkib</p>
                              <p className="text-xs font-bold text-slate-700">{p.date}</p>
                           </div>
                           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Purata Hadir</p>
                              <p className="text-xs font-bold text-emerald-600">{p.averageAttendance}</p>
                           </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                           <div className="flex items-center gap-2">
                              <Users size={14} className="text-slate-400" />
                              <span className="text-xs font-bold text-slate-600">{p.totalUnits} Unit Terlibat</span>
                           </div>
                           <ChevronRight size={20} className="text-slate-300 group-hover:text-indigo-600 transition-all group-hover:translate-x-1" />
                        </div>
                      </div>
                   </div>
                ))
              )}
           </div>
        </div>
      )}

      {/* --- PRATONTON (PREVIEW) MODAL --- */}
      {previewData && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/95 backdrop-blur-xl p-4 animate-fade-in overflow-hidden">
          <div className="bg-slate-100 w-full max-w-5xl h-[95vh] rounded-[3.5rem] shadow-2xl overflow-hidden flex flex-col animate-slide-up border border-white/20">
            <div className="bg-white border-b border-slate-200 px-10 py-6 flex justify-between items-center shrink-0">
               <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                     <FileSearch size={32} />
                  </div>
                  <div>
                     <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Pratonton Digital Laporan</h3>
                     <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-0.5">
                        {previewData.type === 'Full' ? 'Buku Laporan Bersepadu Sesi 2026' : `Laporan Unit: ${previewData.data.name}`}
                     </p>
                  </div>
               </div>
               <div className="flex items-center gap-3">
                  <button 
                    onClick={() => generateIntegratedBookPDF()}
                    className="flex items-center gap-2 px-8 py-3.5 bg-slate-900 text-white rounded-2xl hover:bg-black transition-all font-black text-xs uppercase tracking-widest shadow-xl"
                  >
                     <Printer size={18} /> Muat Turun PDF
                  </button>
                  <button onClick={() => setPreviewData(null)} className="p-3.5 bg-red-50 text-red-600 rounded-2xl hover:bg-red-100 transition-all border border-red-100">
                     <X size={24} />
                  </button>
               </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-200/50 flex flex-col items-center p-12 gap-12 scroll-smooth">
               
               {previewData.type === 'Full' ? (
                 <>
                   {/* COVER PAGE PREVIEW */}
                   <div className="bg-slate-900 w-full max-w-[21cm] min-h-[29.7cm] shadow-2xl relative text-white flex flex-col items-center justify-center p-[2cm] border border-white/10 shrink-0">
                      <div className="absolute inset-8 border border-white/20"></div>
                      <div className="text-center relative z-10">
                          <h1 className="text-4xl font-black uppercase mb-4 tracking-tighter">BUKU LAPORAN BERSEPADU</h1>
                          <h2 className="text-5xl font-black uppercase mb-8 tracking-tighter text-indigo-400">UNIT BERUNIFORM</h2>
                          <div className="w-24 h-1 bg-white mx-auto mb-8"></div>
                          <p className="text-xl font-medium tracking-[0.2em] mb-48">SESI AKADEMIK 2026 / 2027</p>
                          <div className="mt-auto space-y-2">
                             <p className="text-xs uppercase tracking-widest text-slate-400">Disediakan Oleh:</p>
                             <p className="text-lg font-bold">SETIAUSAHA KOKURIKULUM SRKS</p>
                          </div>
                      </div>
                   </div>

                   {/* EXECUTIVE SUMMARY PAGE PREVIEW */}
                   <div className="bg-white w-full max-w-[21cm] min-h-[29.7cm] shadow-2xl p-[2.5cm] relative text-slate-900 border border-slate-100 shrink-0">
                      {renderPaperHeader()}
                      <h4 className="font-black text-sm uppercase border-b-2 border-slate-900 pb-2 flex items-center gap-2 mb-6">
                        <span className="w-7 h-7 bg-slate-900 text-white rounded-lg flex items-center justify-center text-xs">1</span>
                        Rumusan Eksekutif Sekolah
                      </h4>
                      <table className="w-full border-collapse border border-slate-900 text-left mb-12">
                        <thead className="bg-slate-50">
                           <tr>
                              <th className="border border-slate-900 p-4 text-[10px] font-black uppercase tracking-widest">Kategori Data</th>
                              <th className="border border-slate-900 p-4 text-[10px] font-black uppercase tracking-widest text-center">Status / Nilai</th>
                           </tr>
                        </thead>
                        <tbody className="text-sm">
                           {[
                             ['Unit Uniform Aktif', '4 Unit'],
                             ['Jumlah Ahli Terdaftar', '163 Orang'],
                             ['Purata Kehadiran Keseluruhan', '91.25%'],
                             ['Laporan Selesai Disahkan', '100%']
                           ].map((item, idx) => (
                              <tr key={idx}>
                                 <td className="border border-slate-900 p-4 font-bold text-slate-700">{item[0]}</td>
                                 <td className="border border-slate-900 p-4 text-center font-black text-indigo-600">{item[1]}</td>
                              </tr>
                           ))}
                        </tbody>
                      </table>

                      <h4 className="font-black text-sm uppercase border-b-2 border-slate-900 pb-2 flex items-center gap-2 mb-6">Analisis Prestasi Unit</h4>
                      <table className="w-full border-collapse border border-slate-900 text-left">
                        <thead className="bg-slate-50">
                           <tr>
                              <th className="border border-slate-900 p-4 text-[10px] font-black uppercase tracking-widest">Unit</th>
                              <th className="border border-slate-900 p-4 text-[10px] font-black uppercase tracking-widest text-center">Ahli</th>
                              <th className="border border-slate-900 p-4 text-[10px] font-black uppercase tracking-widest text-center">Hadir</th>
                           </tr>
                        </thead>
                        <tbody className="text-sm">
                           {units.map((u: any) => (
                              <tr key={u.id}>
                                 <td className="border border-slate-900 p-4 font-bold text-slate-700">{u.name}</td>
                                 <td className="border border-slate-900 p-4 text-center">{u.members} Murid</td>
                                 <td className="border border-slate-900 p-4 text-center font-bold text-indigo-600">{u.attendance}%</td>
                              </tr>
                           ))}
                        </tbody>
                      </table>
                   </div>

                   {/* INDIVIDUAL UNIT PAGES LOOP */}
                   {units.map((unit) => (
                      <div key={unit.id} className="bg-white w-full max-w-[21cm] min-h-[29.7cm] shadow-2xl p-[2.5cm] relative text-slate-900 border border-slate-100 shrink-0">
                         {renderPaperHeader()}
                         <div className="text-center py-6">
                            <h1 className="text-3xl font-black text-slate-800 uppercase underline underline-offset-[12px] decoration-4 decoration-indigo-600 mb-4 tracking-tighter">{unit.name}</h1>
                         </div>
                         <div className="grid grid-cols-2 gap-6 mb-12">
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Guru Penasihat</p>
                               <p className="text-sm font-bold text-slate-800 uppercase">{unit.advisor}</p>
                            </div>
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status Laporan</p>
                               <p className="text-sm font-bold text-emerald-600 uppercase">Selesai Disahkan</p>
                            </div>
                         </div>
                         <div className="space-y-6 mb-12">
                            <h4 className="font-black text-sm uppercase border-b-2 border-slate-900 pb-2 flex items-center gap-2">
                              <span className="w-7 h-7 bg-slate-900 text-white rounded-lg flex items-center justify-center text-xs">2</span>
                              Laporan Ringkas Aktiviti
                            </h4>
                            <p className="text-sm text-slate-700 leading-relaxed text-justify indent-10 font-medium">
                               {unit.summary} Aktiviti dijalankan mengikut modul yang ditetapkan oleh KPM and mendapat kerjasama yang baik daripada semua murid dan guru penasihat.
                            </p>
                         </div>
                         <div className="space-y-6">
                            <h4 className="font-black text-sm uppercase border-b-2 border-slate-900 pb-2 flex items-center gap-2">
                              <span className="w-7 h-7 bg-slate-900 text-white rounded-lg flex items-center justify-center text-xs">3</span>
                              Lampiran Gambar Aktiviti
                            </h4>
                            <div className="grid grid-cols-2 gap-8">
                               {unit.images.map((img: string, idx: number) => (
                                  <div key={idx} className="space-y-3">
                                     <div className="w-full aspect-video bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shadow-sm p-1">
                                        <img src={img} className="w-full h-full object-cover rounded-lg" alt="Aktiviti" />
                                     </div>
                                     <p className="text-[10px] italic text-center font-bold text-slate-500 uppercase tracking-widest">Rajah {idx + 1}: Sesi Amali {unit.name}</p>
                                  </div>
                               ))}
                            </div>
                         </div>
                      </div>
                   ))}
                 </>
               ) : (
                 /* INDIVIDUAL UNIT PREVIEW ONLY */
                 <div className="bg-white w-full max-w-[21cm] min-h-[29.7cm] shadow-2xl p-[2.5cm] relative text-slate-900 border border-slate-100 shrink-0">
                    {renderPaperHeader()}
                    <div className="text-center py-6">
                       <h1 className="text-4xl font-black text-slate-800 uppercase underline underline-offset-[16px] decoration-4 decoration-indigo-600 mb-4 tracking-tighter">{previewData.data.name}</h1>
                       <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Laporan Pencapaian & Aktiviti Unit</p>
                    </div>
                    <div className="grid grid-cols-2 gap-6 mb-10">
                       <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Guru Penasihat Utama</p>
                          <p className="text-sm font-bold text-slate-800 uppercase">{previewData.data.advisor}</p>
                       </div>
                       <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Kehadiran</p>
                          <p className="text-sm font-bold text-indigo-600 uppercase">{previewData.data.attendance}%</p>
                       </div>
                    </div>
                    <div className="space-y-6 mb-12">
                       <h4 className="font-black text-sm uppercase border-b-2 border-slate-900 pb-2 flex items-center gap-2">
                         <span className="w-7 h-7 bg-slate-900 text-white rounded-lg flex items-center justify-center text-xs">1</span>
                         Laporan Ringkas Aktiviti
                       </h4>
                       <p className="text-sm text-slate-700 leading-relaxed text-justify indent-10 font-medium">
                          {previewData.data.summary} Murid menunjukkan penglibatan yang aktif dan konsisten dalam setiap sesi yang dijalankan. Disiplin ahli unit adalah pada tahap yang sangat memuaskan selaras dengan matlamat kokurikulum sekolah.
                       </p>
                    </div>
                    <div className="space-y-6">
                       <h4 className="font-black text-sm uppercase border-b-2 border-slate-900 pb-2 flex items-center gap-2">
                         <span className="w-7 h-7 bg-slate-900 text-white rounded-lg flex items-center justify-center text-xs">2</span>
                         Lampiran Gambar Aktiviti
                       </h4>
                       <div className="grid grid-cols-2 gap-8">
                          {previewData.data.images.map((img: string, idx: number) => (
                             <div key={idx} className="space-y-3">
                                <div className="w-full aspect-video bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shadow-sm p-1">
                                   <img src={img} className="w-full h-full object-cover rounded-lg" alt="Aktiviti" />
                                </div>
                                <p className="text-[10px] italic text-center font-bold text-slate-500 uppercase tracking-widest">Rajah {idx + 1}: Sesi Amali Unit</p>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>
               )}
            </div>

            <div className="bg-white border-t border-slate-200 px-10 py-6 flex justify-between items-center shrink-0">
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <AlertCircle size={16} /> Paparan di atas memaparkan keseluruhan kandungan buku yang akan dijana.
               </p>
               <button onClick={() => setPreviewData(null)} className="px-10 py-3 bg-slate-100 text-slate-600 font-black rounded-xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest">
                  Tutup Pratonton
               </button>
            </div>
          </div>
        </div>
      )}

      {/* --- ARCHIVE DETAIL MODAL (REFINED & NEAT) --- */}
      {viewingArchive && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-fade-in overflow-hidden">
          <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col animate-slide-up border border-white/10">
             
             {/* Header Section */}
             <div className="px-10 py-8 bg-slate-50 border-b border-slate-200 flex justify-between items-start shrink-0">
                <div className="flex gap-6 items-center">
                   <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center shadow-lg ${viewingArchive.status === 'Approved' ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white'}`}>
                      <PackageOpen size={40} />
                   </div>
                   <div>
                      <div className="flex items-center gap-3 mb-1">
                         <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${viewingArchive.status === 'Approved' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-indigo-100 text-indigo-700 border border-indigo-200'}`}>
                            {viewingArchive.status === 'Approved' ? 'DISAHKAN OLEH PK KO' : 'HANTARAN BERJAYA'}
                         </span>
                         <span className="text-[10px] font-black text-slate-400 bg-white border border-slate-200 px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1">
                            <Fingerprint size={12}/> {viewingArchive.id}
                         </span>
                      </div>
                      <h3 className="text-3xl font-black text-slate-800 tracking-tighter uppercase leading-none">{viewingArchive.title}</h3>
                      <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                         <CalendarDays size={14} className="text-indigo-500" /> Tarikh Arkib: {viewingArchive.date}
                      </p>
                   </div>
                </div>
                <button onClick={() => setViewingArchive(null)} className="p-3 bg-white rounded-[1.2rem] text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all border border-slate-200 shadow-sm">
                   <X size={24} />
                </button>
             </div>

             {/* Main Scrollable Content */}
             <div className="flex-1 overflow-y-auto p-10 space-y-10 scroll-smooth">
                
                {/* Stats Highlights */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   <div className="bg-indigo-50/50 p-6 rounded-[2rem] border border-indigo-100/50 flex flex-col justify-center">
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">Unit Terlibat</p>
                      <div className="flex items-end gap-2">
                        <span className="text-4xl font-black text-indigo-800 leading-none">{viewingArchive.totalUnits}</span>
                        <span className="text-sm font-bold text-indigo-500 uppercase pb-1">Unit Uniform</span>
                      </div>
                   </div>
                   <div className="bg-emerald-50/50 p-6 rounded-[2rem] border border-emerald-100/50 flex flex-col justify-center">
                      <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-2">Kehadiran Purata</p>
                      <div className="flex items-end gap-2">
                        <span className="text-4xl font-black text-emerald-800 leading-none">{viewingArchive.averageAttendance}</span>
                        <TrendingUp size={24} className="text-emerald-500 mb-1" />
                      </div>
                   </div>
                   <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-200 flex flex-col justify-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Disediakan Oleh</p>
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm">
                            <UserCheck size={20} className="text-slate-600" />
                         </div>
                         <span className="text-sm font-black text-slate-700 uppercase">{viewingArchive.preparedBy}</span>
                      </div>
                   </div>
                </div>

                {/* Detailed Unit Breakdown Table */}
                <div className="space-y-4">
                   <div className="flex items-center justify-between px-2">
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-[0.3em] flex items-center gap-3">
                         <ClipboardCheck size={18} className="text-indigo-600" /> Perincian Unit Beruniform
                      </h4>
                      <span className="text-[10px] font-bold text-slate-400 italic">Klik untuk lihat data setiap unit</span>
                   </div>
                   
                   <div className="bg-white border border-slate-100 rounded-[2rem] overflow-hidden shadow-xl shadow-slate-200/50">
                      <table className="w-full text-left">
                         <thead className="bg-slate-800 text-white">
                            <tr>
                               <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest">Bil</th>
                               <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest">Unit Beruniform</th>
                               <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest">Guru Penasihat</th>
                               <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-center">Ahli</th>
                               <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-right">Kehadiran</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-50">
                            {viewingArchive.unitStats.map((u, idx) => (
                               <tr key={idx} className="hover:bg-indigo-50/30 transition-colors group cursor-pointer">
                                  <td className="px-8 py-5 text-sm font-black text-slate-300 group-hover:text-indigo-400 transition-colors">{idx + 1}</td>
                                  <td className="px-8 py-5">
                                     <div className="flex items-center gap-4">
                                        <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600 font-black text-xs border border-slate-200">
                                           {u.name.charAt(0)}
                                        </div>
                                        <span className="text-sm font-black text-slate-800 tracking-tight">{u.name}</span>
                                     </div>
                                  </td>
                                  <td className="px-8 py-5 text-sm font-bold text-slate-500 uppercase">{u.advisor}</td>
                                  <td className="px-8 py-5 text-sm font-black text-slate-700 text-center">{u.members}</td>
                                  <td className="px-8 py-5 text-right">
                                     <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 font-black text-xs rounded-lg border border-emerald-100">
                                        {u.attendance}
                                     </span>
                                  </td>
                               </tr>
                            ))}
                         </tbody>
                      </table>
                   </div>
                </div>

                {/* Footer Section in Modal Body */}
                <div className="p-8 bg-indigo-50/30 rounded-[2.5rem] border border-indigo-100 flex items-start gap-5">
                   <div className="p-3 bg-white rounded-2xl shadow-sm text-indigo-600"><AlertCircle size={24}/></div>
                   <div>
                      <p className="text-[10px] font-black text-indigo-700 uppercase tracking-widest mb-1">Pengesahan Integriti</p>
                      <p className="text-xs text-indigo-600 font-medium leading-relaxed">
                         Dokumen arkib ini telah dimuktamadkan pada {viewingArchive.date}. Sebarang pindaan selepas tarikh ini tidak akan dipaparkan dalam salinan arkib digital versi ini. Sila jana laporan baru jika terdapat pembetulan data peringkat unit.
                      </p>
                   </div>
                </div>
             </div>

             {/* Fixed Bottom Action Bar */}
             <div className="px-10 py-8 bg-white border-t border-slate-100 flex gap-4 shrink-0 shadow-[0_-20px_40px_rgba(0,0,0,0.05)]">
                <button onClick={() => setViewingArchive(null)} className="flex-1 py-5 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-[0.2em]">Tutup Arkib</button>
                <button 
                  onClick={() => generateArchivePDF(viewingArchive)}
                  disabled={isDownloadingArchive}
                  className="flex-[2] py-5 bg-slate-900 text-white font-black rounded-2xl shadow-2xl hover:bg-black transition-all flex items-center justify-center gap-4 text-xs uppercase tracking-[0.2em] disabled:opacity-70 group"
                >
                   {isDownloadingArchive ? <Loader size={20} className="animate-spin" /> : <Download size={20} className="group-hover:translate-y-0.5 transition-transform" />}
                   {isDownloadingArchive ? 'Menjana Fail...' : 'Muat Turun Salinan Rasmi (PDF)'}
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

const TrendingUp = ({ size, className }: { size: number, className: string }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="3" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const Fingerprint = ({ size }: { size: number }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M2 12a10 10 0 0 1 18-6" />
    <path d="M5 19a10 10 0 0 1 15-7" />
    <path d="M11 4a2 2 0 1 1 4 0" />
    <path d="M12 17a3 3 0 0 1-3-3" />
    <path d="M14 21a5 5 0 0 0-5-5" />
    <circle cx="12" cy="12" r="10" />
  </svg>
);
