
import React, { useState } from 'react';
import { 
  Archive, FileText, CheckCircle, Search, Calendar, 
  Download, Filter, ChevronRight, Eye, X, Printer, ShieldCheck
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { Report } from '../types';
import { jsPDF } from "jspdf";

export const PKApprovedArchive = () => {
  const { reports } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingReport, setViewingReport] = useState<Report | null>(null);
  
  // Filter reports that are Approved (Accepted) based on Search Term
  const approvedReports = reports.filter(r => 
    r.status === 'Accepted' && 
    r.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Fungsi Download PDF Mudah
  const handleDownload = () => {
    if (!viewingReport) return;
    const doc = new jsPDF();
    doc.text(viewingReport.title, 10, 10);
    doc.text(viewingReport.description || '', 10, 20);
    doc.save(`${viewingReport.title}.pdf`);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12 relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Arkib Lulus</h2>
          <p className="text-slate-500 font-medium">Senarai laporan yang telah disahkan dan disimpan sebagai rekod kekal.</p>
        </div>
        <div className="relative w-full md:w-80 group">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
           <input 
             type="text" 
             placeholder="Cari arkib mengikut tajuk..." 
             className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-black outline-none focus:ring-4 focus:ring-emerald-50 focus:border-emerald-300 transition-all placeholder:font-medium placeholder:text-slate-400"
             value={searchTerm}
             onChange={e => setSearchTerm(e.target.value)}
           />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
               <Archive size={28} />
            </div>
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Arkib</p>
               <h3 className="text-3xl font-black text-slate-800">{approvedReports.length}</h3>
            </div>
         </div>
         <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
               <Calendar size={28} />
            </div>
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tahun Semasa</p>
               <h3 className="text-3xl font-black text-slate-800">2026</h3>
            </div>
         </div>
         <div className="p-6 bg-emerald-600 rounded-3xl border border-emerald-500 shadow-lg shadow-emerald-200 text-white flex items-center justify-between">
            <div>
               <p className="text-xs font-bold text-emerald-200 uppercase tracking-widest mb-1">Status Audit</p>
               <h3 className="text-2xl font-black">PATUH</h3>
            </div>
            <CheckCircle size={40} className="text-emerald-200" />
         </div>
      </div>

      {/* Archive List */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
         <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
               <FileText size={20} className="text-emerald-600" /> Senarai Fail Disahkan
            </h3>
            <button className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 px-4 py-2 bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-all">
               <Filter size={14} /> Tapis Tahun
            </button>
         </div>

         {approvedReports.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-96 text-slate-400">
               <Archive size={64} className="mb-4 opacity-20" />
               <p className="font-medium text-sm">Tiada laporan dijumpai.</p>
               <p className="text-xs mt-1">Cuba kata kunci lain atau semak semula ejaan.</p>
            </div>
         ) : (
            <div className="divide-y divide-slate-50">
               {approvedReports.map((item) => (
                  <div 
                    key={item.id} 
                    onClick={() => setViewingReport(item)}
                    className="p-6 hover:bg-slate-50 transition-all flex items-center justify-between group cursor-pointer"
                  >
                     <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 font-bold text-xl shadow-inner group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                           <FileText size={28} />
                        </div>
                        <div>
                           <div className="flex items-center gap-3 mb-1">
                              <span className="bg-slate-100 text-slate-500 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">{item.type}</span>
                              <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1"><Calendar size={12}/> {item.generatedDate}</span>
                           </div>
                           <h4 className="text-lg font-black text-slate-800 mb-1 group-hover:text-emerald-700 transition-colors">{item.title}</h4>
                           <p className="text-xs text-slate-500 font-medium">ID: {item.id} • Disahkan oleh PK Kokurikulum</p>
                        </div>
                     </div>
                     
                     <div className="flex items-center gap-4">
                        <div className="text-right mr-4 hidden md:block">
                           <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-200">
                              <CheckCircle size={12} /> Disahkan
                           </span>
                        </div>
                        <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-emerald-600 hover:border-emerald-200 transition-all shadow-sm">
                           <Eye size={20} />
                        </button>
                     </div>
                  </div>
               ))}
            </div>
         )}
      </div>

      {/* --- FULL DOCUMENT PREVIEW MODAL --- */}
      {viewingReport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in overflow-hidden">
           <div className="bg-slate-100 w-full max-w-5xl h-[95vh] rounded-[3.5rem] shadow-2xl overflow-hidden flex flex-col animate-slide-up border border-white/20">
              
              {/* Modal Toolbar */}
              <div className="bg-white px-8 py-5 border-b border-slate-200 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-lg">
                          <ShieldCheck size={24} />
                      </div>
                      <div>
                          <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">Arkib Lulus</h3>
                          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">{viewingReport.id} • Rekod Kekal</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-3">
                      <button className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all" title="Cetak">
                          <Printer size={20} />
                      </button>
                      <button onClick={handleDownload} className="p-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-all" title="Muat Turun">
                          <Download size={20} />
                      </button>
                      <div className="w-px h-8 bg-slate-200 mx-2"></div>
                      <button onClick={() => setViewingReport(null)} className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all">
                          <X size={20} />
                      </button>
                  </div>
              </div>

              {/* Document Canvas */}
              <div className="flex-1 overflow-y-auto bg-slate-200/50 flex justify-center p-12 scroll-smooth">
                  <div className="bg-white w-full max-w-[21cm] min-h-[29.7cm] shadow-xl p-[2.5cm] relative text-slate-900 animate-slide-up">
                      
                      {/* Header Surat */}
                      <div className="text-center mb-8 border-b-4 border-double border-slate-900 pb-6">
                          <h2 className="font-black text-xl uppercase tracking-tighter mb-1">Sekolah Kebangsaan Rumah Kedai</h2>
                          <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Unit Kokurikulum Sesi 2026/2027</p>
                      </div>

                      {/* Content Header */}
                      <div className="mb-10 text-center">
                          <h1 className="text-2xl font-black text-slate-800 uppercase underline underline-offset-8 decoration-4 decoration-emerald-500 mb-6 leading-tight">
                              {viewingReport.title}
                          </h1>
                          <div className="flex justify-center gap-8 text-xs font-bold text-slate-500 uppercase tracking-widest">
                              <span>Tarikh: {viewingReport.generatedDate}</span>
                              <span>•</span>
                              <span>Jenis: {viewingReport.type}</span>
                          </div>
                      </div>

                      {/* Body Content */}
                      <div className="space-y-8 text-sm leading-relaxed text-justify text-slate-700">
                          <div>
                              <h4 className="font-bold text-slate-900 uppercase mb-2">1.0 Kandungan Laporan</h4>
                              <p>{viewingReport.description || "Laporan lengkap seperti lampiran asal."}</p>
                          </div>

                          {viewingReport.images && viewingReport.images.length > 0 && (
                              <div>
                                  <h4 className="font-bold text-slate-900 uppercase mb-4">2.0 Lampiran Bergambar</h4>
                                  <div className="grid grid-cols-2 gap-4">
                                      {viewingReport.images.map((img, i) => (
                                          <div key={i} className="aspect-video bg-slate-100 border border-slate-200 p-1">
                                              {/* In a real app, img source would be base64 or url */}
                                              <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400 text-xs">
                                                  [Imej Lampiran {i+1}]
                                              </div>
                                          </div>
                                      ))}
                                  </div>
                              </div>
                          )}

                          <div className="pt-8">
                              <h4 className="font-bold text-slate-900 uppercase mb-2">3.0 Ulasan Pentadbir</h4>
                              <div className="p-4 border-l-4 border-emerald-500 bg-emerald-50 text-emerald-800 text-xs italic font-medium">
                                  "Laporan diterima dan disahkan. Aktiviti berjalan lancar mengikut SOP kokurikulum sekolah. Syabas diucapkan."
                              </div>
                          </div>
                      </div>

                      {/* Signatures */}
                      <div className="mt-24 grid grid-cols-2 gap-12">
                          <div className="text-center">
                              <p className="text-xs mb-16">Disediakan Oleh,</p>
                              <div className="border-t border-slate-900 w-3/4 mx-auto pt-2">
                                  <p className="font-bold text-xs uppercase">Setiausaha Koku</p>
                                  <p className="text-[10px] text-slate-500">Unit Kokurikulum</p>
                              </div>
                          </div>
                          <div className="text-center relative">
                              <p className="text-xs mb-16">Disahkan Oleh,</p>
                              <div className="border-t border-slate-900 w-3/4 mx-auto pt-2">
                                  <p className="font-bold text-xs uppercase text-slate-800">PK KOKURIKULUM</p>
                                  <p className="text-[10px] text-slate-500">Cop Rasmi</p>
                              </div>
                              
                              {/* STAMP: APPROVED */}
                              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 border-4 border-double border-emerald-600 rounded-full flex flex-col items-center justify-center text-emerald-600 -rotate-12 opacity-80 pointer-events-none">
                                  <span className="text-[10px] font-bold uppercase tracking-widest">Sekolah Kebangsaan</span>
                                  <span className="text-xl font-black uppercase tracking-tighter my-1">TELAH<br/>DISAHKAN</span>
                                  <span className="text-[8px] font-bold uppercase">{viewingReport.generatedDate}</span>
                              </div>
                          </div>
                      </div>

                  </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
