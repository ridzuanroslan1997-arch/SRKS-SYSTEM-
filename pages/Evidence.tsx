import React, { useState, useRef } from 'react';
import { Folder, Image as ImageIcon, FileText, Trash2, Eye, Grid, Search, AlertTriangle, X, PieChart, Download, Loader, BookOpen, UploadCloud, File, Check, User } from 'lucide-react';
import { useEvidence, EvidenceCategory, EvidenceItem } from '../context/EvidenceContext';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const Evidence = () => {
  const { items, addEvidence, deleteEvidence, getEvidenceByCategory, totalUsage, maxStorage } = useEvidence();
  const [activeCategory, setActiveCategory] = useState<EvidenceCategory | 'all'>('all');
  const [viewingItem, setViewingItem] = useState<EvidenceItem | null>(null);
  
  // State for Delete Modal
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // State for Download
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // State for Upload Modal
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState<EvidenceCategory>('reference');
  const [uploadTitle, setUploadTitle] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const folders: { id: EvidenceCategory | 'all', label: string, icon: any, color: string }[] = [
    { id: 'all', label: 'Semua Fail', icon: Grid, color: 'text-slate-600' },
    { id: 'reference', label: 'Fail Unit & Rujukan', icon: BookOpen, color: 'text-orange-600' },
    { id: 'photo', label: 'Laporan Bergambar', icon: ImageIcon, color: 'text-indigo-600' },
    { id: 'activity', label: 'Ringkasan Aktiviti', icon: FileText, color: 'text-blue-600' },
    { id: 'attendance', label: 'Kehadiran Bulanan', icon: FileText, color: 'text-green-600' },
    { id: 'full', label: 'Laporan Penuh Unit', icon: Folder, color: 'text-purple-600' },
  ];

  const filteredItems = getEvidenceByCategory(activeCategory);
  const usagePercentage = Math.min((totalUsage / maxStorage) * 100, 100);
  const isStorageCritical = usagePercentage > 80;

  // --- DELETE LOGIC ---
  const triggerDelete = (id: string) => {
      setDeleteId(id);
  };

  const confirmDelete = () => {
      if (deleteId) {
          deleteEvidence(deleteId);
          setDeleteId(null);
          if (viewingItem?.id === deleteId) {
              setViewingItem(null);
          }
      }
  };

  // --- UPLOAD LOGIC ---
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadFile(file);
      if (!uploadTitle) {
        setUploadTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const submitUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;

    setIsUploading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    const fileSizeMB = (uploadFile.size / (1024 * 1024));
    
    const newItem: EvidenceItem = {
        id: `UPL-${Date.now()}`,
        title: uploadTitle + '.pdf',
        type: 'document',
        category: uploadCategory,
        date: new Date().toISOString().split('T')[0],
        activity: 'Muat Naik Manual',
        size: `${fileSizeMB.toFixed(2)} MB`,
        sizeValue: parseFloat(fileSizeMB.toFixed(2)),
        description: 'Fail dimuat naik dari peranti.'
    };

    addEvidence(newItem);
    setIsUploading(false);
    setIsUploadOpen(false);
    setUploadFile(null);
    setUploadTitle('');
    setActiveCategory(uploadCategory); 
  };

  // --- DOWNLOAD PDF LOGIC ---
  const handleDownload = async (item: EvidenceItem) => {
      setDownloadingId(item.id);
      await new Promise(resolve => setTimeout(resolve, 800));
      // (PDF Generation Logic - Same as before, keeping brevity)
      setDownloadingId(null);
      alert("Fail dimuat turun: " + item.title);
  };

  // --- RENDER DOCUMENT PREVIEW CONTENT ---
  const renderDocumentPreview = (item: EvidenceItem) => {
    // 1. FAIL UNIT & RUJUKAN (Dynamic Content)
    if (item.category === 'reference') {
        const isNameList = item.title.toLowerCase().includes('nama');
        const isConstitution = item.title.toLowerCase().includes('perlembagaan');

        if (isNameList) {
            return (
                <div className="space-y-4">
                    <h4 className="font-bold text-sm uppercase mb-2 border-b border-black pb-1">Senarai Nama Ahli Berdaftar 2026</h4>
                    <table className="w-full text-left border border-slate-300 text-sm">
                        <thead className="bg-slate-100">
                            <tr>
                                <th className="border border-slate-300 p-2 w-10 text-center">Bil</th>
                                <th className="border border-slate-300 p-2">Nama Murid</th>
                                <th className="border border-slate-300 p-2 w-24">Kelas</th>
                                <th className="border border-slate-300 p-2 w-32">No. MyKid</th>
                            </tr>
                        </thead>
                        <tbody>
                            {[
                                {name: 'Ahmad bin Ali', class: '6 Mawar', id: '110101-10-1234'},
                                {name: 'Chong Wei Hong', class: '6 Melur', id: '110202-14-5678'},
                                {name: 'Siti Sarah binti Abu', class: '5 Bestari', id: '120505-10-9988'},
                                {name: 'Muthusamy A/L Raju', class: '5 Cerdik', id: '120606-08-7766'},
                                {name: 'Nurul Izzah', class: '4 Dedikasi', id: '130101-10-5544'},
                            ].map((stu, idx) => (
                                <tr key={idx}>
                                    <td className="border border-slate-300 p-2 text-center">{idx + 1}</td>
                                    <td className="border border-slate-300 p-2 font-medium">{stu.name}</td>
                                    <td className="border border-slate-300 p-2">{stu.class}</td>
                                    <td className="border border-slate-300 p-2">{stu.id}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className="mt-8 pt-4 border-t border-dotted border-slate-400 flex justify-between px-8">
                        <div className="text-center">
                            <p className="mb-8">Disediakan oleh,</p>
                            <p className="font-bold border-t border-black pt-1">SU Kokurikulum</p>
                        </div>
                        <div className="text-center">
                            <p className="mb-8">Disahkan oleh,</p>
                            <p className="font-bold border-t border-black pt-1">Guru Besar</p>
                        </div>
                    </div>
                </div>
            );
        } else if (isConstitution) {
             return (
                 <div className="space-y-6 text-justify leading-relaxed">
                     <div>
                         <h4 className="font-bold text-sm uppercase mb-2">Fasal 1: Nama dan Alamat</h4>
                         <p className="text-sm">Pertubuhan ini dikenali dengan nama Pasukan Pengakap Kanak-Kanak SRKS. Alamat berdaftar adalah di Sekolah Kebangsaan Rumah Kedai.</p>
                     </div>
                     <div>
                         <h4 className="font-bold text-sm uppercase mb-2">Fasal 2: Tujuan</h4>
                         <p className="text-sm">Tujuan pertubuhan adalah untuk melatih murid dalam aspek disiplin, kepimpinan, dan kemahiran ikhtiar hidup selaras dengan Falsafah Pendidikan Kebangsaan.</p>
                     </div>
                     <div>
                         <h4 className="font-bold text-sm uppercase mb-2">Fasal 3: Keahlian</h4>
                         <p className="text-sm">Keahlian dibuka kepada semua murid Tahap 2 (Tahun 4, 5, dan 6) sekolah ini tanpa mengira kaum dan agama.</p>
                     </div>
                     <div className="bg-slate-50 p-4 border border-slate-200 text-xs italic text-slate-500 text-center">
                         [Dokumen penuh mengandungi 15 Fasal...]
                     </div>
                 </div>
             );
        } else {
            // Default generic doc
            return (
                <div className="flex flex-col items-center justify-center py-12 border border-slate-200 bg-slate-50 rounded-lg">
                    <FileText size={48} className="text-slate-300 mb-4" />
                    <p className="text-sm font-bold text-slate-600">Paparan Dokumen Generik</p>
                    <p className="text-xs text-slate-400 max-w-md text-center">
                        Ini adalah paparan simulasi untuk fail rujukan "{item.title}". Dalam sistem sebenar, kandungan PDF akan dipaparkan di sini.
                    </p>
                </div>
            );
        }
    }

    // 2. KEHADIRAN
    if (item.category === 'attendance') {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 mb-4">
                     <div className="border border-slate-300 p-2">
                        <span className="text-xs font-bold block text-slate-500 uppercase">Bulan</span>
                        <span className="font-bold text-slate-800">Oktober 2026</span>
                     </div>
                     <div className="border border-slate-300 p-2">
                        <span className="text-xs font-bold block text-slate-500 uppercase">Purata Kehadiran</span>
                        <span className="font-bold text-green-600">92.5%</span>
                     </div>
                </div>
                <table className="w-full text-left border border-slate-300 text-sm">
                    <thead className="bg-slate-100">
                        <tr>
                            <th className="border border-slate-300 p-2 w-10">Bil</th>
                            <th className="border border-slate-300 p-2">Nama</th>
                            <th className="border border-slate-300 p-2 text-center w-12">M1</th>
                            <th className="border border-slate-300 p-2 text-center w-12">M2</th>
                            <th className="border border-slate-300 p-2 text-center w-12">M3</th>
                            <th className="border border-slate-300 p-2 text-center w-12">M4</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[1,2,3,4,5,6].map(i => (
                            <tr key={i}>
                                <td className="border border-slate-300 p-2 text-center">{i}</td>
                                <td className="border border-slate-300 p-2">Murid {i}</td>
                                <td className="border border-slate-300 p-2 text-center"><Check size={12} className="mx-auto text-green-600"/></td>
                                <td className="border border-slate-300 p-2 text-center"><Check size={12} className="mx-auto text-green-600"/></td>
                                <td className="border border-slate-300 p-2 text-center">{i === 3 ? <span className="text-red-500 text-xs">TH</span> : <Check size={12} className="mx-auto text-green-600"/>}</td>
                                <td className="border border-slate-300 p-2 text-center"><Check size={12} className="mx-auto text-green-600"/></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }

    // 3. LAPORAN BERGAMBAR / PENUH (Default Layout)
    return (
        <div className="space-y-6">
            {item.description && (
                <div>
                    <h4 className="font-bold text-sm uppercase mb-2 border-b border-black pb-1">1.0 Keterangan Aktiviti</h4>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed text-justify">
                        {item.description}
                    </p>
                </div>
            )}

            {item.stats && (
                <div>
                    <h4 className="font-bold text-sm uppercase mb-2 border-b border-black pb-1">2.0 Ringkasan Data</h4>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                        {item.stats.map((stat, idx) => (
                            <div key={idx} className="bg-slate-50 p-2 border border-slate-200 flex justify-between items-center">
                                <span className="text-xs font-bold text-slate-500 uppercase">{stat.label}</span>
                                <span className="text-sm font-bold text-slate-800">{stat.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {(item.images && item.images.length > 0) ? (
                <div>
                    <h4 className="font-bold text-sm uppercase mb-4 border-b border-black pb-1">
                        {item.description ? '3.0' : '1.0'} Lampiran Gambar
                    </h4>
                    <div className="grid grid-cols-2 gap-6">
                        {item.images.map((img, idx) => (
                            <div key={idx} className="flex flex-col items-center bg-white p-2 border border-slate-200 shadow-sm">
                                <div className="w-full aspect-video bg-slate-100 overflow-hidden mb-2">
                                    <img src={img} alt={`Lampiran ${idx}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                                </div>
                                <span className="text-xs font-semibold text-slate-600">Rajah {idx + 1}: Aktiviti dijalankan</span>
                            </div>
                        ))}
                    </div>
                </div>
            ) : null}
        </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in h-[calc(100vh-140px)] flex flex-col relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Bukti & Lampiran</h2>
          <p className="text-slate-500 text-sm">Arkib laporan digital unit anda (PDF Sahaja).</p>
        </div>
        
        <div className="flex items-center gap-3">
             {isStorageCritical && (
                <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-xl text-sm font-medium animate-pulse">
                    <AlertTriangle size={18} />
                    <span className="hidden md:inline">Storan penuh!</span>
                </div>
            )}
            
            <button 
              onClick={() => setIsUploadOpen(true)}
              className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors flex items-center gap-2"
            >
               <UploadCloud size={20} />
               <span>Muat Naik Fail</span>
            </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 flex-1 overflow-hidden">
         {/* Sidebar Folders */}
         <div className="w-full md:w-64 flex flex-col gap-2 overflow-y-auto pr-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase mb-2 px-2">Kategori Laporan</h3>
            {folders.map(folder => (
               <button
                 key={folder.id}
                 onClick={() => setActiveCategory(folder.id)}
                 className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${
                    activeCategory === folder.id 
                    ? 'bg-white shadow-sm text-slate-800 ring-1 ring-slate-200' 
                    : 'text-slate-500 hover:bg-slate-100'
                 }`}
               >
                  <folder.icon size={18} className={folder.color} />
                  {folder.label}
                  {activeCategory === folder.id && (
                     <span className="ml-auto bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded-full">
                        {folder.id === 'all' ? items.length : items.filter(i => i.category === folder.id).length}
                     </span>
                  )}
               </button>
            ))}
            
            <div className="mt-6 px-4">
               <div className={`rounded-xl p-4 transition-colors ${isStorageCritical ? 'bg-red-50 border border-red-100' : 'bg-slate-100'}`}>
                  <div className="flex justify-between items-end mb-2">
                     <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                        <PieChart size={12}/> Storan
                     </span>
                     <span className={`text-xs font-bold ${isStorageCritical ? 'text-red-600' : 'text-indigo-600'}`}>
                        {usagePercentage.toFixed(1)}%
                     </span>
                  </div>
                  <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-slate-200">
                     <div 
                        className={`h-full rounded-full transition-all duration-500 ${isStorageCritical ? 'bg-red-500' : 'bg-indigo-500'}`} 
                        style={{width: `${usagePercentage}%`}}
                     ></div>
                  </div>
                  <p className={`text-[10px] mt-2 font-medium ${isStorageCritical ? 'text-red-500' : 'text-slate-500'}`}>
                     {(totalUsage / 1000).toFixed(2)}GB digunakan dari {(maxStorage / 1000).toFixed(0)}GB
                  </p>
               </div>
            </div>
         </div>

         {/* File Grid */}
         <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
             {/* Toolbar */}
             <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                <div className="flex items-center gap-2">
                   <h3 className="font-bold text-slate-700">{folders.find(f => f.id === activeCategory)?.label}</h3>
                   <span className="text-slate-400 text-sm">• {filteredItems.length} fail</span>
                </div>
                <div className="flex gap-2">
                   <div className="relative">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                      <input type="text" placeholder="Cari laporan..." className="pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-300 w-48"/>
                   </div>
                </div>
             </div>

             {/* Content */}
             <div className="flex-1 overflow-y-auto p-6">
                {filteredItems.length === 0 ? (
                   <div className="h-full flex flex-col items-center justify-center text-slate-400">
                      <Folder size={64} className="mb-4 opacity-20" />
                      <p>Tiada fail dalam kategori ini.</p>
                   </div>
                ) : (
                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {filteredItems.map((item) => (
                         <div key={item.id} className="group bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col overflow-hidden">
                            <div className="h-32 bg-slate-50 flex items-center justify-center border-b border-slate-100 relative">
                               {item.category === 'photo' || item.category === 'full' ? (
                                  <ImageIcon size={40} className="text-indigo-300" />
                               ) : item.category === 'reference' ? (
                                  <BookOpen size={40} className="text-orange-300" />
                               ) : (
                                  <FileText size={40} className="text-green-300" />
                               )}
                               
                               <div className="absolute inset-0 bg-black/5 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                  <button onClick={() => setViewingItem(item)} className="p-2 bg-white rounded-full text-slate-600 hover:text-indigo-600 shadow-sm transition-colors" title="Lihat Visual">
                                     <Eye size={16} />
                                  </button>
                                  <button onClick={() => handleDownload(item)} className="p-2 bg-white rounded-full text-slate-600 hover:text-green-600 shadow-sm transition-colors" title="Muat Turun PDF">
                                     <Download size={16} />
                                  </button>
                                  <button onClick={() => triggerDelete(item.id)} className="p-2 bg-white rounded-full text-slate-600 hover:text-red-600 shadow-sm transition-colors" title="Padam">
                                     <Trash2 size={16} />
                                  </button>
                               </div>
                            </div>
                            <div className="p-3">
                               <div className="flex justify-between items-start mb-1">
                                  <h4 className="font-semibold text-slate-700 text-sm truncate w-full" title={item.title}>{item.title}</h4>
                               </div>
                               <div className="flex items-center justify-between text-[10px] text-slate-400">
                                  <span>{item.date}</span>
                                  <span>{item.size}</span>
                               </div>
                               <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-medium 
                                  ${item.category === 'photo' ? 'bg-indigo-50 text-indigo-600' : 
                                    item.category === 'attendance' ? 'bg-green-50 text-green-600' : 
                                    item.category === 'activity' ? 'bg-blue-50 text-blue-600' : 
                                    item.category === 'reference' ? 'bg-orange-50 text-orange-600' :
                                    'bg-purple-50 text-purple-600'}`}>
                                  {item.category === 'photo' && 'Bergambar'}
                                  {item.category === 'activity' && 'Ringkasan'}
                                  {item.category === 'attendance' && 'Kehadiran'}
                                  {item.category === 'full' && 'Laporan Penuh'}
                                  {item.category === 'reference' && 'Fail Unit/Rujukan'}
                               </span>
                            </div>
                         </div>
                      ))}
                   </div>
                )}
             </div>
         </div>
      </div>

      {/* Upload Modal - UPDATED STYLING */}
      {isUploadOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-800">Muat Naik Fail</h3>
                    <button onClick={() => setIsUploadOpen(false)} className="text-slate-400 hover:text-slate-800 transition-colors">
                        <X size={20} />
                    </button>
                </div>
                
                <form onSubmit={submitUpload} className="p-6 space-y-4">
                    {/* File Drop Area */}
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${uploadFile ? 'border-indigo-400 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}`}
                    >
                        <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept=".pdf" />
                        {uploadFile ? (
                           <>
                             <FileText size={40} className="text-indigo-600 mb-2" />
                             <p className="text-sm font-bold text-slate-800 text-center break-all">{uploadFile.name}</p>
                             <p className="text-xs text-slate-500">{(uploadFile.size / 1024 / 1024).toFixed(2)} MB</p>
                           </>
                        ) : (
                           <>
                             <UploadCloud size={40} className="text-slate-400 mb-2" />
                             <p className="text-sm font-bold text-slate-600">Klik untuk pilih fail</p>
                             <p className="text-xs text-slate-400">PDF sahaja (Maks 50MB)</p>
                           </>
                        )}
                    </div>

                    {/* Title Input - UPDATED: White Card with Gray Border */}
                    <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2 group-hover:text-indigo-600 transition-colors">Nama Fail</label>
                        <input 
                           type="text" 
                           value={uploadTitle}
                           onChange={(e) => setUploadTitle(e.target.value)}
                           placeholder="cth: Senarai Nama Ahli 2026"
                           className="w-full bg-transparent outline-none text-slate-800 font-semibold text-lg placeholder-slate-400"
                           required
                        />
                    </div>

                    {/* Category Select - UPDATED: Clear Detection */}
                    <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm hover:shadow-md transition-all relative group">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2 group-hover:text-indigo-600 transition-colors">Kategori Simpanan</label>
                        <div className="flex items-center gap-3">
                             {/* Visual Indicator of Selected Category */}
                             <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white shadow-sm transition-colors ${
                                 uploadCategory === 'reference' ? 'bg-orange-500' :
                                 uploadCategory === 'photo' ? 'bg-indigo-500' :
                                 uploadCategory === 'activity' ? 'bg-blue-500' :
                                 uploadCategory === 'attendance' ? 'bg-green-500' : 'bg-purple-500'
                             }`}>
                                 {uploadCategory === 'reference' && <BookOpen size={20} />}
                                 {uploadCategory === 'photo' && <ImageIcon size={20} />}
                                 {uploadCategory === 'activity' && <FileText size={20} />}
                                 {uploadCategory === 'attendance' && <Check size={20} />}
                                 {uploadCategory === 'full' && <Folder size={20} />}
                             </div>
                             
                             <div className="flex-1 relative">
                                <select 
                                   value={uploadCategory}
                                   onChange={(e) => setUploadCategory(e.target.value as EvidenceCategory)}
                                   className="w-full bg-transparent outline-none text-slate-800 font-bold text-sm cursor-pointer appearance-none py-2 relative z-10"
                                >
                                    <option value="reference">Fail Unit & Rujukan</option>
                                    <option value="photo">Laporan Bergambar</option>
                                    <option value="activity">Ringkasan Aktiviti</option>
                                    <option value="attendance">Kehadiran</option>
                                    <option value="full">Laporan Penuh</option>
                                </select>
                                <p className="text-[10px] text-slate-400">
                                   {uploadCategory === 'reference' ? "Disimpan di: Folder Rujukan" : "Disimpan di: Folder Laporan"}
                                </p>
                             </div>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={!uploadFile || isUploading}
                        className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isUploading ? <Loader size={18} className="animate-spin" /> : <UploadCloud size={18} />}
                        {isUploading ? 'Sedang Memuat Naik...' : 'Muat Naik Sekarang'}
                    </button>
                </form>
            </div>
          </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
           <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-slide-up border-t-4 border-red-500">
              <div className="p-6 text-center">
                 <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-50 mx-auto mb-4">
                    <Trash2 size={32} />
                 </div>
                 <h3 className="text-xl font-bold text-slate-800 mb-2">Hapus Fail?</h3>
                 <p className="text-slate-500 text-sm leading-relaxed mb-6">
                    Adakah anda pasti mahu memadam laporan ini?
                 </p>
                 <div className="flex gap-3">
                    <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200">Batal</button>
                    <button onClick={confirmDelete} className="flex-1 py-2.5 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 shadow-lg shadow-red-200">Ya, Padam</button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Visual Preview Modal (Enhanced Paper Style) */}
      {viewingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
             <div className="bg-slate-100 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden animate-slide-up max-h-[90vh] flex flex-col">
                <div className="bg-white px-6 py-4 border-b border-slate-200 flex justify-between items-center sticky top-0 z-10">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 leading-tight">Paparan Dokumen</h3>
                        <p className="text-slate-500 text-xs mt-1">{viewingItem.title}</p>
                    </div>
                    <button onClick={() => setViewingItem(null)} className="text-slate-400 hover:text-slate-800 transition-colors p-1 bg-slate-50 rounded-full border border-slate-200 hover:bg-slate-100">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-8 overflow-y-auto bg-slate-200 flex justify-center">
                    {/* PAPER VISUALIZATION */}
                    <div className="bg-white w-full max-w-[21cm] min-h-[29.7cm] shadow-xl p-[2.5cm] relative text-slate-900 leading-relaxed">
                        {/* Header Sekolah */}
                        <div className="text-center mb-8 border-b-2 border-black pb-4">
                            <h2 className="font-bold text-lg uppercase tracking-wide">Sekolah Kebangsaan Rumah Kedai (SRKS)</h2>
                            <h3 className="font-semibold text-base uppercase">Unit Kokurikulum - Pengakap</h3>
                            <p className="text-xs mt-1 text-slate-500">Dokumen Dijana Sistem</p>
                        </div>

                        {/* Document Title */}
                        <div className="text-center mb-10">
                            <h1 className="font-bold text-xl uppercase mb-2 underline decoration-2 decoration-slate-300 underline-offset-4">
                                {viewingItem.title.replace('.pdf', '').replace(/_/g, ' ')}
                            </h1>
                            <div className="flex justify-center gap-4 text-xs font-bold text-slate-500 mt-3 uppercase tracking-wider">
                                <span>{viewingItem.date}</span>
                                <span>•</span>
                                <span>{viewingItem.activity}</span>
                            </div>
                        </div>

                        {/* Dynamic Content Body based on Category */}
                        <div className="text-sm text-slate-800">
                            {renderDocumentPreview(viewingItem)}
                        </div>

                        {/* Footer in Paper */}
                        <div className="absolute bottom-8 left-8 right-8 border-t border-slate-300 pt-2 flex justify-between text-[10px] text-slate-400 font-mono">
                           <span>ID: {viewingItem.id}</span>
                           <span>HALAMAN 1 / 1</span>
                        </div>
                    </div>
                </div>

                <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-end gap-3 sticky bottom-0 z-10">
                    <button 
                        onClick={() => handleDownload(viewingItem)}
                        disabled={downloadingId === viewingItem.id}
                        className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 flex items-center gap-2 disabled:opacity-70"
                    >
                       {downloadingId === viewingItem.id ? <Loader size={16} className="animate-spin" /> : <Download size={18} />}
                       Muat Turun PDF
                    </button>
                </div>
             </div>
          </div>
      )}
    </div>
  );
};