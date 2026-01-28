
import React, { useState, useEffect } from 'react';
import { 
  Inbox, 
  Search, 
  Eye, 
  CheckCircle, 
  XCircle, 
  MessageSquare,
  Clock,
  User,
  Check,
  X,
  FileText,
  AlertTriangle,
  AlertCircle,
  Loader,
  ArrowLeftRight,
  ClipboardCheck,
  SendHorizontal,
  Download,
  Calendar,
  Trophy,
  Users,
  Maximize2,
  FileDown,
  ChevronDown,
  HardDriveDownload,
  ShieldCheck,
  FileCheck
} from 'lucide-react';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

interface Submission {
  id: string;
  unit: string;
  teacher: string;
  type: string;
  date: string;
  status: 'New' | 'In Review' | 'Accepted' | 'Need Fix';
  content: string;
  images?: string[];
}

const INITIAL_SUBMISSIONS: Submission[] = [
  { 
    id: '1', 
    unit: 'Pengakap', 
    teacher: 'Cikgu Ahmad', 
    type: 'Laporan Bergambar', 
    date: '20 Okt 2026', 
    status: 'New', 
    content: 'Latihan kawat kaki mingguan untuk persediaan perkhemahan tahunan peringkat daerah yang akan diadakan pada bulan hadapan.',
    images: [
      'https://images.unsplash.com/photo-1526634333678-a3f2d01e5491?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=600&auto=format&fit=crop'
    ]
  },
  { 
    id: '2', 
    unit: 'Kelab Robotik', 
    teacher: 'Cikgu Jack', 
    type: 'Laporan Aktiviti', 
    date: '19 Okt 2026', 
    status: 'New', 
    content: 'Sesi pengaturcaraan menggunakan perisian LEGO EV3 dan simulasi litar elektronik bagi persediaan pertandingan inovasi.' 
  },
  { 
    id: '3', 
    unit: 'Bola Sepak', 
    teacher: 'Cikgu Rizal', 
    type: 'Ringkasan Kehadiran', 
    date: '18 Okt 2026', 
    status: 'Accepted', 
    content: 'Kehadiran ahli kekal stabil melebihi 90% sepanjang bulan Oktober dengan penglibatan aktif semua pemain utama.' 
  },
  { 
    id: '4', 
    unit: 'Tunas Puteri', 
    teacher: 'Cikgu Aminah', 
    type: 'Laporan Bergambar', 
    date: '21 Okt 2026', 
    status: 'New', 
    content: 'Laporan aktiviti masakan outdoor dan kemahiran ikatan simpulan asas bagi ahli tahun 4 dan 5.',
    images: [
        'https://images.unsplash.com/photo-1504185132232-f63085a6a957?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=600&auto=format&fit=crop'
    ]
  },
];

export const SecretarySubmissions = () => {
  const [activeTab, setActiveTab] = useState<'new' | 'reviewed'>('new');
  const [submissions, setSubmissions] = useState<Submission[]>(INITIAL_SUBMISSIONS);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  
  // Modal States
  const [isAcceptModalOpen, setIsAcceptModalOpen] = useState(false);
  const [isFixModalOpen, setIsFixModalOpen] = useState(false);
  const [isAttachmentOpen, setIsAttachmentOpen] = useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadStep, setDownloadStep] = useState<'request' | 'saving' | 'complete'>('request');
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [feedback, setFeedback] = useState('');

  const filteredSubmissions = submissions.filter(s => {
    if (activeTab === 'new') return s.status === 'New' || s.status === 'In Review';
    return s.status === 'Accepted' || s.status === 'Need Fix';
  });

  // Helper: Convert Image URL to Base64 for PDF
  const getBase64ImageFromUrl = async (imageUrl: string): Promise<string> => {
    const res = await fetch(imageUrl);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener("load", () => resolve(reader.result as string), false);
      reader.onerror = () => reject("Failed to load image");
      reader.readAsDataURL(blob);
    });
  };

  // --- REFINED PDF GENERATION (FULL VISUAL + ACTUAL IMAGES) ---
  const generateActualPDF = async (sub: Submission) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 20;

    // 1. Header Surat Rasmi Sekolah
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("SEKOLAH KEBANGSAAN RUMAH KEDAI (SRKS)", pageWidth / 2, 20, { align: "center" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Peti Surat 1234, 56789 Kuala Lumpur, Wilayah Persekutuan", pageWidth / 2, 26, { align: "center" });
    
    // Double line header
    doc.setLineWidth(1);
    doc.line(margin, 30, pageWidth - margin, 30);
    doc.setLineWidth(0.2);
    doc.line(margin, 31.5, pageWidth - margin, 31.5);

    // Sub-header (Sesi & Bahagian)
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text("SESI 2026/2027 • BAHAGIAN KOKURIKULUM", pageWidth / 2, 36, { align: "center" });
    doc.setTextColor(0);

    // 2. Tajuk Laporan
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text(sub.type.toUpperCase(), pageWidth / 2, 50, { align: "center" });
    doc.setLineWidth(0.5);
    doc.line(pageWidth/2 - 30, 52, pageWidth/2 + 30, 52);

    // 3. Ringkasan Info (Advisor & Date)
    autoTable(doc, {
      startY: 60,
      margin: { left: margin, right: margin },
      body: [
        ["GURU PENASIHAT", sub.teacher.toUpperCase()],
        ["TARIKH AKTIVITI", sub.date],
        ["UNIT KOKURIKULUM", sub.unit.toUpperCase()],
        ["ID RUJUKAN", `SRKS-KO-${sub.id}`]
      ],
      theme: 'plain',
      styles: { fontSize: 10, cellPadding: 3 },
      columnStyles: { 0: { fontStyle: 'bold', textColor: [100, 100, 100], width: 50 } }
    });

    let currentY = (doc as any).lastAutoTable.finalY + 15;

    // 4. Seksyen 1: Keterangan Aktiviti
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("1.0 KETERANGAN AKTIVITI", margin, currentY);
    currentY += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const splitContent = doc.splitTextToSize(sub.content + " Aktiviti ini telah dijalankan dengan jayanya mengikut jadual yang ditetapkan. Murid menunjukkan minat yang tinggi dan memberikan kerjasama yang padu sepanjang sesi berlangsung. Tiada sebarang insiden yang tidak diingini berlaku.", pageWidth - (margin * 2));
    doc.text(splitContent, margin, currentY);
    currentY += (splitContent.length * 6) + 15;

    // 5. Seksyen 2: Visual Data (Actual Images or Table)
    if (sub.type === 'Laporan Bergambar' && sub.images && sub.images.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("2.0 LAMPIRAN GAMBAR AKTIVITI", margin, currentY);
      currentY += 10;

      const imgWidth = 80;
      const imgHeight = 60;
      const spacing = 10;

      for (let i = 0; i < sub.images.length; i++) {
        try {
          const imgBase64 = await getBase64ImageFromUrl(sub.images[i]);
          const xPos = i % 2 === 0 ? margin : margin + imgWidth + spacing;
          
          doc.addImage(imgBase64, 'JPEG', xPos, currentY, imgWidth, imgHeight);
          doc.setFontSize(8);
          doc.setFont("helvetica", "italic");
          doc.setTextColor(120);
          doc.text(`Rajah ${i + 1}: Aktiviti dijalankan`, xPos + imgWidth / 2, currentY + imgHeight + 5, { align: "center" });
          doc.setTextColor(0);

          if (i % 2 !== 0 || i === sub.images.length - 1) {
            currentY += imgHeight + 15;
          }
          
          // Add page if near bottom
          if (currentY > pageHeight - 60) {
             doc.addPage();
             currentY = 20;
          }
        } catch (err) {
          console.error("Failed to add image", err);
        }
      }
    } else if (sub.type === 'Ringkasan Kehadiran') {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("2.0 ANALISIS KEHADIRAN MURID", margin, currentY);
      
      autoTable(doc, {
        startY: currentY + 5,
        margin: { left: margin, right: margin },
        head: [['Bil', 'Nama Murid', 'Status Kehadiran']],
        body: [
          ['1', 'MUHAMMAD MURID BIN CONTOH 1', 'HADIR'],
          ['2', 'MUHAMMAD MURID BIN CONTOH 2', 'HADIR'],
          ['3', 'MUHAMMAD MURID BIN CONTOH 3', 'HADIR'],
          ['4', 'MUHAMMAD MURID BIN CONTOH 4', 'HADIR'],
          ['5', 'MUHAMMAD MURID BIN CONTOH 5', 'HADIR']
        ],
        theme: 'grid',
        headStyles: { fillColor: [0, 0, 0], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
        styles: { fontSize: 9, halign: 'center' },
        columnStyles: { 1: { halign: 'left' } }
      });
      currentY = (doc as any).lastAutoTable.finalY + 15;
    } else {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("2.0 RUMUSAN PENCAPAIAN", margin, currentY);
      currentY += 10;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text("Semua objektif aktiviti telah tercapai dengan jayanya. Penglibatan murid adalah pada tahap sangat cemerlang.", margin, currentY);
      currentY += 20;
    }

    // 6. Tandatangan (Kaki Surat)
    if (currentY > pageHeight - 60) {
      doc.addPage();
      currentY = 30;
    }

    let footerY = pageHeight - 60;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Disediakan oleh,", margin, footerY);
    doc.text("Disahkan oleh,", pageWidth - 80, footerY);
    
    footerY += 25;
    doc.setLineWidth(0.5);
    doc.line(margin, footerY, margin + 60, footerY);
    doc.line(pageWidth - 80, footerY, pageWidth - margin, footerY);
    
    doc.setFont("helvetica", "bold");
    doc.text(sub.teacher.toUpperCase(), margin, footerY + 5);
    doc.text("SETIAUSAHA KOKURIKULUM", pageWidth - 80, footerY + 5);
    
    doc.setFontSize(8);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(150);
    doc.text(`Laporan Digital SRKS - Dijana pada ${new Date().toLocaleString()}`, pageWidth / 2, pageHeight - 10, { align: "center" });

    // Save PDF
    doc.save(`Laporan_Lengkap_${sub.unit}_${sub.date.replace(/\s+/g, '_')}.pdf`);
  };

  const handleAccept = async () => {
    if (!selectedSubmission) return;
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    setSubmissions(prev => prev.map(s => 
      s.id === selectedSubmission.id ? { ...s, status: 'Accepted' } : s
    ));
    
    setIsProcessing(false);
    setIsAcceptModalOpen(false);
    setSelectedSubmission(null);
  };

  const handleSendBack = async () => {
    if (!selectedSubmission) return;
    if (!feedback.trim()) return;

    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    setSubmissions(prev => prev.map(s => 
      s.id === selectedSubmission.id ? { ...s, status: 'Need Fix' } : s
    ));
    
    setIsProcessing(false);
    setIsFixModalOpen(false);
    setSelectedSubmission(null);
    setFeedback('');
  };

  const initiateDirectDownload = () => {
    if (!selectedSubmission) return;
    
    setIsDownloadModalOpen(true);
    setDownloadStep('request');
    setDownloadProgress(0);
    
    // Workflow Simulation
    setTimeout(async () => {
      setDownloadStep('saving');
      
      // We animate progress while actually preparing the PDF in background
      const interval = setInterval(() => {
        setDownloadProgress(prev => {
          if (prev >= 90) { // Keep at 90 until PDF is actually done
            return 90;
          }
          return prev + 10;
        });
      }, 150);

      // Trigger actual PDF generation
      await generateActualPDF(selectedSubmission);
      
      clearInterval(interval);
      setDownloadProgress(100);
      setDownloadStep('complete');
    }, 1200);
  };

  const renderVisualReport = (sub: Submission) => {
    const isPhotoReport = sub.type === 'Laporan Bergambar';
    const isAttendance = sub.type === 'Ringkasan Kehadiran';

    return (
      <div className="space-y-12 animate-fade-in">
        <div className="grid grid-cols-2 gap-4">
           <div className="border border-slate-200 p-4 rounded-xl">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Guru Penasihat</p>
              <p className="text-sm font-bold text-slate-800 uppercase">{sub.teacher}</p>
           </div>
           <div className="border border-slate-200 p-4 rounded-xl">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tarikh Aktiviti</p>
              <p className="text-sm font-bold text-slate-800">{sub.date}</p>
           </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-black text-sm uppercase border-b-2 border-slate-900 pb-2 flex items-center gap-2">
            <span className="w-6 h-6 bg-slate-900 text-white rounded-md flex items-center justify-center text-[10px]">1</span>
            Keterangan Aktiviti
          </h4>
          <p className="text-sm text-slate-700 leading-relaxed text-justify indent-8">
            {sub.content} Aktiviti ini telah dijalankan dengan jayanya mengikut jadual yang ditetapkan. Murid menunjukkan minat yang tinggi and memberikan kerjasama yang padu sepanjang sesi berlangsung. Tiada sebarang insiden yang tidak diingini berlaku.
          </p>
        </div>

        {isPhotoReport && sub.images ? (
          <div className="space-y-6">
            <h4 className="font-black text-sm uppercase border-b-2 border-slate-900 pb-2 flex items-center gap-2">
              <span className="w-6 h-6 bg-slate-900 text-white rounded-md flex items-center justify-center text-[10px]">2</span>
              Lampiran Gambar Aktiviti
            </h4>
            <div className="grid grid-cols-2 gap-8">
              {sub.images.map((img, idx) => (
                <div key={idx} className="space-y-2">
                    <div className="w-full aspect-video bg-slate-100 rounded-lg overflow-hidden border border-slate-200 shadow-sm">
                        <img src={img} alt={`Aktiviti ${idx}`} className="w-full h-full object-cover" />
                    </div>
                    <p className="text-[10px] italic text-center font-medium text-slate-500">Rajah {idx + 1}: Sesi aktiviti unit</p>
                </div>
              ))}
            </div>
          </div>
        ) : isAttendance ? (
          <div className="space-y-4">
             <h4 className="font-black text-sm uppercase border-b-2 border-slate-900 pb-2 flex items-center gap-2">
              <span className="w-6 h-6 bg-slate-900 text-white rounded-md flex items-center justify-center text-[10px]">2</span>
              Analisis Kehadiran
            </h4>
            <table className="w-full text-left border-collapse border border-slate-900">
               <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-slate-900 p-3 text-[10px] font-black uppercase text-center w-12">Bil</th>
                    <th className="border border-slate-900 p-3 text-[10px] font-black uppercase">Nama Murid</th>
                    <th className="border border-slate-900 p-3 text-[10px] font-black uppercase text-center w-24">Status</th>
                  </tr>
               </thead>
               <tbody className="text-[11px]">
                  {[1,2,3,4,5].map(i => (
                    <tr key={i}>
                      <td className="border border-slate-900 p-2 text-center font-bold">{i}</td>
                      <td className="border border-slate-900 p-2 uppercase font-medium">MUHAMMAD MURID BIN CONTOH {i}</td>
                      <td className="border border-slate-900 p-2 text-center text-emerald-600 font-black">HADIR</td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
        ) : (
           <div className="space-y-4">
              <h4 className="font-black text-sm uppercase border-b-2 border-slate-900 pb-2 flex items-center gap-2">
                <span className="w-6 h-6 bg-slate-900 text-white rounded-md flex items-center justify-center text-[10px]">2</span>
                Rumusan Pencapaian
              </h4>
              <div className="p-5 border border-slate-200 rounded-2xl bg-slate-50 flex items-center gap-6">
                 <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 shrink-0">
                    <Trophy size={32} className="text-amber-500" />
                 </div>
                 <div>
                    <p className="text-xs font-bold text-slate-800">Semua objektif aktiviti telah tercapai.</p>
                    <p className="text-[10px] text-slate-500 mt-1 font-medium italic">Laporan disahkan secara automatik oleh sistem pengurusan digital SRKS.</p>
                 </div>
              </div>
           </div>
        )}

        <div className="mt-24 grid grid-cols-2 gap-24 font-sans pt-12">
            <div className="text-center">
               <div className="h-px bg-slate-900 mb-2"></div>
               <p className="text-xs font-black uppercase">{sub.teacher}</p>
               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Guru Penasihat</p>
            </div>
            <div className="text-center">
               <div className="h-px bg-slate-900 mb-2 border-dotted"></div>
               <p className="text-xs font-black uppercase text-slate-300 italic">BELUM DISAHKAN</p>
               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Setiausaha Kokurikulum</p>
            </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in h-[calc(100vh-120px)] flex flex-col overflow-hidden">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Peti Masuk Laporan</h2>
          <p className="text-slate-500 text-sm font-medium">Urus hantaran digital daripada Guru Penasihat Unit.</p>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
        <div className="w-full md:w-80 border-r border-slate-50 flex flex-col shrink-0 bg-slate-50/10">
           <div className="p-5 border-b border-slate-50 space-y-4">
              <div className="flex bg-slate-100 p-1.5 rounded-[1.2rem] shadow-inner">
                 <button 
                   onClick={() => { setActiveTab('new'); setSelectedSubmission(null); }}
                   className={`flex-1 py-2 text-[10px] font-black rounded-xl transition-all uppercase tracking-wider ${activeTab === 'new' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                 >
                    BARU ({submissions.filter(s => s.status === 'New' || s.status === 'In Review').length})
                 </button>
                 <button 
                   onClick={() => { setActiveTab('reviewed'); setSelectedSubmission(null); }}
                   className={`flex-1 py-2 text-[10px] font-black rounded-xl transition-all uppercase tracking-wider ${activeTab === 'reviewed' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                 >
                    SELESAI
                 </button>
              </div>
           </div>

           <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
              {filteredSubmissions.length === 0 ? (
                <div className="p-12 text-center opacity-30">
                  <Inbox size={48} className="mx-auto mb-3" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Tiada rekod</p>
                </div>
              ) : (
                filteredSubmissions.map((s) => (
                  <div 
                    key={s.id} 
                    onClick={() => setSelectedSubmission(s)}
                    className={`p-5 cursor-pointer transition-all relative ${selectedSubmission?.id === s.id ? 'bg-indigo-50/40' : 'hover:bg-slate-50'}`}
                  >
                    {selectedSubmission?.id === s.id && <div className="absolute inset-y-0 left-0 w-1.5 bg-indigo-600 rounded-r-full"></div>}
                    <div className="flex justify-between items-start mb-1">
                        <h4 className="font-black text-slate-800 text-xs uppercase truncate pr-4">{s.unit}</h4>
                        <span className="text-[9px] font-bold text-slate-400 shrink-0">{s.date}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase truncate">{s.teacher}</p>
                    <div className="mt-3">
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg border uppercase tracking-tighter ${
                          s.status === 'New' ? 'bg-blue-50 text-blue-600 border-blue-100' : 
                          s.status === 'Accepted' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                          'bg-amber-50 text-amber-600 border-amber-100'
                        }`}>
                          {s.status === 'New' ? 'Baharu' : s.status === 'Accepted' ? 'Diterima' : 'Perlu Baiki'}
                        </span>
                    </div>
                  </div>
                ))
              )}
           </div>
        </div>

        <div className="flex-1 bg-slate-50/30 overflow-y-auto min-h-0 relative border-l border-slate-100">
           {selectedSubmission ? (
             <div className="p-8 max-w-4xl mx-auto animate-slide-up pb-24">
                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/40 relative overflow-hidden">
                   <div className="flex items-center gap-6 mb-12">
                      <div className="w-16 h-16 bg-indigo-600 text-white rounded-3xl flex items-center justify-center text-2xl font-black shadow-lg">
                         {selectedSubmission.unit.charAt(0)}
                      </div>
                      <div>
                         <h3 className="text-2xl font-black text-slate-800 uppercase leading-none mb-2 tracking-tight">{selectedSubmission.unit}</h3>
                         <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                            <span className="flex items-center gap-1.5"><User size={14} className="text-indigo-500" /> {selectedSubmission.teacher}</span>
                            <span className="flex items-center gap-1.5"><Calendar size={14} className="text-indigo-500" /> {selectedSubmission.date}</span>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-10">
                      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Kategori Penghantaran</h4>
                         <p className="text-xl font-black text-indigo-700 uppercase tracking-tight">{selectedSubmission.type}</p>
                      </div>

                      <div className="space-y-3">
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                           <FileText size={14}/> Ringkasan Laporan
                         </h4>
                         <div className="bg-white border border-slate-100 p-6 rounded-[2rem] text-slate-600 leading-relaxed text-sm font-medium shadow-sm">
                            {selectedSubmission.content}
                         </div>
                      </div>

                      <div className="space-y-3">
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                           <Maximize2 size={14}/> Lampiran Rasmi
                         </h4>
                         <div 
                           onClick={() => setIsAttachmentOpen(true)}
                           className="flex items-center justify-between p-6 bg-slate-900 text-white rounded-[2rem] hover:bg-slate-800 transition-all cursor-pointer group shadow-lg"
                         >
                            <div className="flex items-center gap-5">
                               <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                                  <FileText size={24} className="text-white" />
                               </div>
                               <div>
                                  <p className="text-sm font-black uppercase tracking-tight">Lihat Laporan Visual</p>
                                  <p className="text-[10px] text-indigo-200 font-bold uppercase tracking-widest">Klik untuk paparan A4 Penuh</p>
                               </div>
                            </div>
                            <Eye size={24} className="text-white opacity-40 group-hover:opacity-100 group-hover:scale-110 transition-all" />
                         </div>
                      </div>
                   </div>

                   {selectedSubmission.status === 'New' && (
                     <div className="flex gap-4 mt-16 pt-10 border-t border-slate-50">
                        <button 
                          onClick={() => setIsFixModalOpen(true)}
                          className="flex-1 flex items-center justify-center gap-3 py-5 bg-slate-100 text-slate-600 rounded-[2rem] hover:bg-amber-50 hover:text-amber-700 transition-all font-black text-xs uppercase tracking-widest"
                        >
                           <XCircle size={18} /> Perlu Baiki
                        </button>
                        <button 
                          onClick={() => setIsAcceptModalOpen(true)}
                          className="flex-[2] flex items-center justify-center gap-3 py-5 bg-indigo-600 text-white rounded-[2rem] hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all font-black text-xs uppercase tracking-widest"
                        >
                           <CheckCircle size={18} /> Terima Laporan
                        </button>
                     </div>
                   )}
                </div>
             </div>
           ) : (
             <div className="h-full flex flex-col items-center justify-center text-slate-300">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-inner mb-6">
                   <Inbox size={48} className="opacity-20" />
                </div>
                <p className="font-black text-[10px] uppercase tracking-[0.3em]">Pilih laporan untuk disemak</p>
             </div>
           )}
        </div>
      </div>

      {/* --- MODAL: TERIMA LAPORAN (REFINED) --- */}
      {isAcceptModalOpen && selectedSubmission && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-fade-in">
           <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-slide-up border border-slate-100">
              <div className="p-10 text-center">
                 <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner ring-8 ring-indigo-50/50">
                    <FileCheck size={48} className="animate-pulse" />
                 </div>
                 <h3 className="text-3xl font-black text-slate-800 mb-3 uppercase tracking-tighter">Sahkan Laporan?</h3>
                 <p className="text-slate-500 text-sm leading-relaxed mb-10 px-6 font-medium">
                    Laporan <span className="font-black text-slate-900">"{selectedSubmission.unit}"</span> akan disahkan sebagai rekod rasmi dan dikunci daripada sebarang perubahan oleh unit.
                 </p>
                 
                 <div className="flex flex-col gap-3">
                    <button 
                      onClick={handleAccept}
                      disabled={isProcessing}
                      className="w-full py-5 bg-indigo-600 text-white font-black rounded-[1.5rem] shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 text-xs uppercase tracking-widest transition-all hover:bg-indigo-700 hover:scale-[1.02] active:scale-95 disabled:opacity-70"
                    >
                       {isProcessing ? <Loader size={20} className="animate-spin" /> : <><Check size={20} /> Sahkan Sekarang</>}
                    </button>
                    <button 
                      onClick={() => setIsAcceptModalOpen(false)} 
                      className="w-full py-4 bg-white text-slate-400 font-bold rounded-xl text-[10px] uppercase tracking-[0.2em] hover:text-slate-600 transition-colors"
                    >
                       Batalkan
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* --- MODAL: PERLU BAIKI --- */}
      {isFixModalOpen && selectedSubmission && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
           <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-slide-up">
              <div className="bg-slate-50 px-10 py-6 border-b border-slate-100 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-amber-500 text-white rounded-2xl flex items-center justify-center shadow-lg"><ArrowLeftRight size={24} /></div>
                      <div className="text-left">
                          <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight leading-none mb-1">Kembali ke Unit</h3>
                          <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest">{selectedSubmission.unit}</p>
                      </div>
                  </div>
                  <button onClick={() => setIsFixModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400"><X size={24} /></button>
              </div>

              <div className="p-10 space-y-6">
                 <textarea 
                    rows={6}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-[2rem] p-8 text-sm outline-none focus:border-amber-400 focus:bg-white transition-all text-black font-medium resize-none placeholder-slate-400 shadow-inner"
                    placeholder="Sila nyatakan bahagian yang perlu ditambah baik atau diperbetulkan..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                 />
                 <div className="flex gap-4">
                    <button onClick={() => setIsFixModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl text-[10px] uppercase tracking-widest">Batal</button>
                    <button 
                      onClick={handleSendBack}
                      disabled={isProcessing || !feedback.trim()}
                      className="flex-[2] py-4 bg-amber-500 text-white font-black rounded-2xl shadow-xl shadow-amber-100 flex items-center justify-center gap-3 text-[10px] uppercase tracking-widest disabled:opacity-50"
                    >
                       {isProcessing ? <Loader size={18} className="animate-spin" /> : <><SendHorizontal size={18} /> Hantar Ulasan</>}
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* --- MODAL: VISUAL ATTACHMENT PREVIEW (ENHANCED) --- */}
      {isAttachmentOpen && selectedSubmission && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/95 backdrop-blur-xl p-4 animate-fade-in overflow-hidden">
           <div className="bg-slate-100 w-full max-w-5xl h-[95vh] rounded-[3.5rem] shadow-[0_0_80px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col animate-slide-up border border-white/20">
              
              <div className="bg-white/80 backdrop-blur-md px-10 py-6 border-b border-slate-200 flex justify-between items-center sticky top-0 z-20 shrink-0">
                  <div className="flex items-center gap-5 text-left">
                    <div className="w-12 h-12 bg-indigo-600 text-white rounded-[1.2rem] flex items-center justify-center shadow-lg"><FileText size={24}/></div>
                    <div>
                        <h3 className="text-xl font-black text-slate-800 leading-tight uppercase tracking-tight">Pratonton Digital</h3>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mt-0.5">{selectedSubmission.unit} • {selectedSubmission.id}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={initiateDirectDownload}
                      className="flex items-center gap-2 px-8 py-3.5 bg-indigo-600 text-white rounded-[1.2rem] hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all font-black text-xs uppercase tracking-widest"
                    >
                      <Download size={20} /> Muat Turun PDF (Lengkap)
                    </button>
                    <div className="w-px h-8 bg-slate-200 mx-2"></div>
                    <button onClick={() => setIsAttachmentOpen(false)} className="p-3 bg-red-50 text-red-600 rounded-[1.2rem] hover:bg-red-100 transition-all border border-red-100">
                        <X size={20} />
                    </button>
                  </div>
              </div>
              
              <div className="flex-1 overflow-y-auto bg-slate-200/50 flex justify-center p-12 scroll-smooth">
                  <div className="bg-white w-full max-w-[21cm] min-h-[29.7cm] shadow-[0_20px_50px_rgba(0,0,0,0.15)] p-[2.5cm] relative text-slate-900 font-sans border border-slate-100 flex flex-col">
                      <div className="text-center mb-12 border-b-4 border-double border-slate-900 pb-8">
                          <h2 className="font-black text-2xl uppercase tracking-tighter leading-none mb-1">Sekolah Kebangsaan Rumah Kedai (SRKS)</h2>
                          <h3 className="font-bold text-lg uppercase text-slate-700 tracking-tight">Peti Surat 1234, 56789 Kuala Lumpur, Wilayah Persekutuan</h3>
                          <div className="flex items-center justify-center gap-6 mt-4 text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em]">
                            <span className="flex items-center gap-2"><Clock size={14}/> Sesi 2026/2027</span>
                            <span className="w-1.5 h-1.5 bg-slate-300 rounded-full"></span>
                            <span className="flex items-center gap-2"><Users size={14}/> Bahagian Kokurikulum</span>
                          </div>
                      </div>

                      <div className="text-center mb-16">
                          <h1 className="font-black text-4xl uppercase underline underline-offset-[12px] decoration-4 mb-4 tracking-tighter">{selectedSubmission.type}</h1>
                          <div className="flex justify-center gap-12 mt-8 text-[11px] font-black uppercase tracking-widest text-slate-400">
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-1"><Calendar size={14}/> {selectedSubmission.date}</div>
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-1"><Inbox size={14}/> Laporan #{selectedSubmission.id}</div>
                          </div>
                      </div>

                      <div className="flex-1">
                        {renderVisualReport(selectedSubmission)}
                      </div>

                      <div className="mt-24 pt-10 border-t-2 border-slate-100 flex justify-between items-end opacity-50 grayscale hover:grayscale-0 transition-all">
                         <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Sistem Pengurusan SRKS</p>
                            <p className="text-[8px] font-bold text-slate-500">Dijana secara digital &bull; Arkib Cloud v2.5</p>
                         </div>
                         <div className="text-right">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-900">Muka Surat 1 dari 1</p>
                         </div>
                      </div>
                  </div>
              </div>

              <div className="px-10 py-6 bg-white border-t border-slate-200 flex justify-between items-center shrink-0">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gunakan tetikus atau jari untuk skrol keseluruhan dokumen</p>
                  <button onClick={() => setIsAttachmentOpen(false)} className="px-8 py-3 bg-slate-100 text-slate-700 font-black rounded-[1.2rem] hover:bg-slate-200 transition-all text-[11px] uppercase tracking-widest">
                      Tutup Pratonton
                  </button>
              </div>
           </div>
        </div>
      )}

      {/* --- MODAL: DIRECT DOWNLOAD SYSTEM ACCESS --- */}
      {isDownloadModalOpen && selectedSubmission && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/90 backdrop-blur-md p-4 animate-fade-in">
           <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-slide-up border border-slate-100">
              <div className="p-10 text-center">
                 
                 {downloadStep === 'request' && (
                    <div className="animate-pulse">
                       <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                          <HardDriveDownload size={48} />
                       </div>
                       <h3 className="text-2xl font-black text-slate-800 mb-3 uppercase tracking-tighter">Menghubungkan Peranti...</h3>
                       <p className="text-slate-500 text-sm mb-10 leading-relaxed font-medium">
                          Sila tunggu sebentar sementara sistem menjana fail PDF lengkap termasuk imej lampiran.
                       </p>
                       <div className="flex justify-center">
                          <Loader size={24} className="animate-spin text-indigo-600" />
                       </div>
                    </div>
                 )}

                 {downloadStep === 'saving' && (
                    <div className="animate-fade-in">
                       <div className="w-24 h-24 bg-indigo-600 text-white rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-indigo-100">
                          <FileDown size={48} className="animate-bounce" />
                       </div>
                       <h3 className="text-2xl font-black text-slate-800 mb-3 uppercase tracking-tighter">Menyimpan Fail</h3>
                       <p className="text-slate-500 text-sm mb-8 leading-relaxed font-medium">
                          Fail PDF sedang dihantar ke folder muat turun peranti anda.
                       </p>

                       <div className="mb-10 px-4">
                          <div className="flex justify-between text-[10px] font-black uppercase text-indigo-400 mb-2 tracking-widest">
                             <span>Proses Simpanan</span>
                             <span>{downloadProgress}%</span>
                          </div>
                          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-50 shadow-inner">
                             <div className="h-full bg-indigo-600 transition-all duration-100 shadow-[0_0_15px_rgba(79,70,229,0.4)]" style={{width: `${downloadProgress}%`}}></div>
                          </div>
                       </div>
                    </div>
                 )}

                 {downloadStep === 'complete' && (
                    <div className="animate-fade-in">
                       <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                          <ShieldCheck size={48} />
                       </div>
                       <h3 className="text-2xl font-black text-slate-800 mb-3 uppercase tracking-tighter">Muat Turun Berjaya!</h3>
                       <p className="text-slate-500 text-sm mb-10 font-medium leading-relaxed px-4">
                          Laporan <span className="font-black text-slate-800">"{selectedSubmission.unit}"</span> telah selamat disimpan sebagai fail PDF ke peranti anda.
                       </p>
                       <button onClick={() => setIsDownloadModalOpen(false)} className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl shadow-xl hover:bg-black transition-all text-[10px] uppercase tracking-widest">
                          Tutup & Kembali
                       </button>
                    </div>
                 )}

              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const Info = ({ size, className }: { size: number, className: string }) => <AlertCircle size={size} className={className} />;
