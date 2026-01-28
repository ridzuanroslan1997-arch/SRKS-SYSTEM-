
import React, { useState } from 'react';
import { 
  Inbox, FileText, CheckCircle, XCircle, ChevronRight, 
  User, Calendar, AlertCircle, Eye, Download, X,
  ShieldCheck, MessageSquare, Loader, Send, Printer, FileCheck
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { Report } from '../types';

export const PKIncomingReports = () => {
  const { reports, updateReport } = useData();
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  
  // Filter reports that are submitted (Pending PK Approval)
  const incomingReports = reports.filter(r => r.status === 'Submitted');

  // States for Actions
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProcessReport = async () => {
    if (!selectedReport || !actionType) return;

    setIsProcessing(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    if (actionType === 'approve') {
        // Update global state: Set status to 'Accepted' (Approved)
        updateReport(selectedReport.id, { status: 'Accepted' });
    } else {
        // Update global state: Set status to 'Needs Fix' (Rejected)
        // In a real app, you would also save the comment/reason
        updateReport(selectedReport.id, { status: 'Needs Fix' });
    }

    setIsProcessing(false);
    const message = actionType === 'approve' 
        ? `Laporan "${selectedReport.title}" telah DILULUSKAN dan dipindahkan ke Arkib Lulus.` 
        : `Laporan "${selectedReport.title}" telah DITOLAK. Ulasan dihantar kepada penghantar.`;
    
    alert(message);

    // Reset UI
    setActionType(null);
    setRejectReason('');
    setSelectedReport(null);
  };

  return (
    <div className="space-y-6 animate-fade-in h-[calc(100vh-120px)] flex flex-col">
      <div className="shrink-0">
         <h2 className="text-2xl font-black text-slate-800">Laporan Masuk</h2>
         <p className="text-slate-500 text-sm">Semakan dan pengesahan laporan rasmi daripada Setiausaha Kokurikulum.</p>
      </div>

      <div className="flex-1 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm flex overflow-hidden">
         {/* SIDEBAR: LIST */}
         <div className="w-1/3 border-r border-slate-100 flex flex-col bg-slate-50/30">
            <div className="p-6 border-b border-slate-100">
               <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  <span>Peti Masuk</span>
                  <span className="bg-indigo-600 text-white px-2 py-0.5 rounded-full">{incomingReports.length}</span>
               </div>
            </div>
            <div className="flex-1 overflow-y-auto">
               {incomingReports.length === 0 ? (
                   <div className="p-8 text-center text-slate-400">
                       <Inbox size={32} className="mx-auto mb-2 opacity-50"/>
                       <p className="text-xs">Tiada laporan baru.</p>
                   </div>
               ) : (
                   incomingReports.map((item) => (
                      <div 
                        key={item.id}
                        onClick={() => setSelectedReport(item)}
                        className={`p-6 border-b border-slate-100 cursor-pointer transition-all hover:bg-white group relative ${selectedReport?.id === item.id ? 'bg-white shadow-md z-10' : ''}`}
                      >
                         {selectedReport?.id === item.id && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-indigo-600"></div>}
                         <div className="flex justify-between items-start mb-2">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${selectedReport?.id === item.id ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-500'}`}>{item.type}</span>
                            <span className="text-[10px] text-slate-400 font-medium">{item.generatedDate}</span>
                         </div>
                         <h4 className={`font-bold text-sm mb-1 line-clamp-2 ${selectedReport?.id === item.id ? 'text-indigo-900' : 'text-slate-700'}`}>{item.title}</h4>
                         <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mt-2">
                            <User size={12} /> SU Kokurikulum
                         </div>
                      </div>
                   ))
               )}
            </div>
         </div>

         {/* MAIN: FULL DOCUMENT PREVIEW */}
         <div className="flex-1 flex flex-col bg-slate-100 relative">
            {selectedReport ? (
               <>
                  {/* Toolbar */}
                  <div className="bg-white px-8 py-4 border-b border-slate-200 flex justify-between items-center shadow-sm z-10">
                      <div>
                          <h3 className="font-bold text-slate-800 text-sm">Pratonton Dokumen</h3>
                          <p className="text-[10px] text-slate-400 uppercase tracking-widest">{selectedReport.id}</p>
                      </div>
                      <div className="flex gap-2">
                          <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Cetak">
                              <Printer size={18} />
                          </button>
                          <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Muat Turun">
                              <Download size={18} />
                          </button>
                      </div>
                  </div>

                  {/* Document Canvas (A4 Simulation) */}
                  <div className="flex-1 overflow-y-auto p-8 flex justify-center">
                     <div className="bg-white w-full max-w-[21cm] min-h-[29.7cm] shadow-xl p-[2.5cm] relative text-slate-900 animate-slide-up">
                        
                        {/* Header Surat */}
                        <div className="text-center mb-8 border-b-2 border-slate-900 pb-6">
                            <h2 className="font-black text-xl uppercase tracking-tighter mb-1">Sekolah Kebangsaan Rumah Kedai</h2>
                            <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Unit Kokurikulum Sesi 2026/2027</p>
                        </div>

                        {/* Title */}
                        <div className="mb-10">
                            <h1 className="text-2xl font-black text-slate-800 uppercase underline underline-offset-8 decoration-4 decoration-slate-200 mb-6 leading-tight">
                                {selectedReport.title}
                            </h1>
                            <div className="flex gap-8 text-xs font-bold text-slate-500 uppercase tracking-widest border-l-4 border-indigo-500 pl-4">
                                <div>
                                    <span className="block text-[9px] text-slate-400">Disediakan Oleh</span>
                                    Setiausaha Kokurikulum
                                </div>
                                <div>
                                    <span className="block text-[9px] text-slate-400">Tarikh</span>
                                    {selectedReport.generatedDate}
                                </div>
                            </div>
                        </div>

                        {/* Content Body */}
                        <div className="space-y-8 text-sm leading-relaxed text-justify text-slate-700">
                            <div>
                                <h4 className="font-bold text-slate-900 uppercase mb-2">1.0 Pendahuluan & Laporan</h4>
                                <p>{selectedReport.description || "Tiada keterangan lanjut disediakan. Sila rujuk lampiran."}</p>
                            </div>

                            {/* Mock stats logic if stats property existed, but generic description used here */}
                            <div>
                                <h4 className="font-bold text-slate-900 uppercase mb-2">2.0 Status Data</h4>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="border border-slate-200 p-4 text-center bg-slate-50">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Jenis</p>
                                        <p className="text-sm font-black text-slate-800">{selectedReport.type}</p>
                                    </div>
                                    <div className="border border-slate-200 p-4 text-center bg-slate-50">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
                                        <p className="text-sm font-black text-slate-800">Menunggu Kelulusan</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="font-bold text-slate-900 uppercase mb-2">3.0 Ulasan & Cadangan</h4>
                                <p>
                                    Pihak pengurusan unit memohon jasa baik pihak pentadbir untuk menyemak dan mengesahkan laporan ini bagi tujuan rekod dan audit tahunan sekolah. Sebarang penambahbaikan akan dilaksanakan dari semasa ke semasa.
                                </p>
                            </div>
                        </div>

                        {/* Signatures Area */}
                        <div className="mt-20 grid grid-cols-2 gap-12">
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
                                    <p className="font-bold text-xs uppercase text-slate-300">pk kokurikulum</p>
                                    <p className="text-[10px] text-slate-500">Cop Rasmi & Tandatangan</p>
                                </div>
                                {/* Pending Stamp */}
                                <div className="absolute top-8 left-1/2 -translate-x-1/2 border-4 border-dashed border-slate-200 text-slate-200 rounded-full w-24 h-24 flex items-center justify-center font-black text-[10px] uppercase -rotate-12">
                                    Menunggu <br/> Kelulusan
                                </div>
                            </div>
                        </div>

                     </div>
                  </div>

                  {/* Action Bar */}
                  <div className="bg-white p-6 border-t border-slate-200 flex justify-end gap-4 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-20">
                      <button 
                        onClick={() => setActionType('reject')}
                        className="px-8 py-4 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-all text-xs uppercase tracking-widest flex items-center gap-2 border border-red-100"
                      >
                         <XCircle size={18} /> Tolak Laporan
                      </button>
                      <button 
                        onClick={() => setActionType('approve')}
                        className="px-8 py-4 bg-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all text-xs uppercase tracking-widest flex items-center gap-2"
                      >
                         <CheckCircle size={18} /> Luluskan & Sahkan
                      </button>
                  </div>
               </>
            ) : (
               <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm">
                     <FileText size={40} className="opacity-20 text-slate-400" />
                  </div>
                  <p className="text-xs font-black uppercase tracking-widest">Sila pilih laporan untuk semakan penuh</p>
               </div>
            )}

            {/* --- MODAL POPUPS --- */}
            {actionType && selectedReport && (
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl animate-scale-up">
                        
                        {/* APPROVE MODAL */}
                        {actionType === 'approve' && (
                            <div className="text-center">
                                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                                    <ShieldCheck size={40} />
                                </div>
                                <h3 className="text-2xl font-black text-slate-800 mb-2">Sahkan Laporan?</h3>
                                <p className="text-sm text-slate-500 mb-8 leading-relaxed">
                                    Anda akan meluluskan laporan <span className="font-bold text-slate-800">"{selectedReport.title}"</span>. Dokumen ini akan dipindahkan ke bahagian <span className="font-bold text-indigo-600">Arkib Lulus</span>.
                                </p>
                                <div className="flex gap-3">
                                    <button 
                                        onClick={() => setActionType(null)}
                                        className="flex-1 py-4 bg-slate-100 text-slate-600 font-bold rounded-xl text-xs uppercase hover:bg-slate-200 transition-all"
                                    >
                                        Batal
                                    </button>
                                    <button 
                                        onClick={handleProcessReport}
                                        disabled={isProcessing}
                                        className="flex-[2] py-4 bg-emerald-600 text-white font-bold rounded-xl text-xs uppercase shadow-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
                                    >
                                        {isProcessing ? <Loader size={18} className="animate-spin" /> : 'Ya, Sahkan'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* REJECT MODAL */}
                        {actionType === 'reject' && (
                            <div>
                                <div className="flex items-center gap-4 mb-6 border-b border-slate-100 pb-4">
                                    <div className="w-12 h-12 bg-red-100 text-red-600 rounded-xl flex items-center justify-center shrink-0">
                                        <AlertCircle size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-slate-800">Tolak Laporan</h3>
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Perlu Tindakan Pembetulan</p>
                                    </div>
                                </div>
                                
                                <div className="space-y-4 mb-8">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Sebab Penolakan (Wajib)</label>
                                    <textarea 
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium outline-none focus:ring-2 focus:ring-red-100 focus:border-red-400 transition-all text-slate-800 placeholder-slate-400"
                                        rows={4}
                                        placeholder="Sila nyatakan bahagian yang perlu dibaiki oleh setiausaha..."
                                        value={rejectReason}
                                        onChange={(e) => setRejectReason(e.target.value)}
                                    ></textarea>
                                </div>

                                <div className="flex gap-3">
                                    <button 
                                        onClick={() => { setActionType(null); setRejectReason(''); }}
                                        className="flex-1 py-4 bg-slate-100 text-slate-600 font-bold rounded-xl text-xs uppercase hover:bg-slate-200 transition-all"
                                    >
                                        Batal
                                    </button>
                                    <button 
                                        onClick={handleProcessReport}
                                        disabled={!rejectReason.trim() || isProcessing}
                                        className="flex-[2] py-4 bg-red-600 text-white font-bold rounded-xl text-xs uppercase shadow-xl hover:bg-red-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isProcessing ? <Loader size={18} className="animate-spin" /> : <><Send size={16} /> Hantar Ulasan</>}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
         </div>
      </div>
    </div>
  );
};
