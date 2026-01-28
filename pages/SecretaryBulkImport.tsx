
import React, { useState, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  X, 
  FileSpreadsheet,
  ArrowRight,
  History,
  Download,
  Loader,
  ChevronRight,
  Info,
  FileDown,
  Trash2,
  Table,
  Check,
  Database,
  Calendar,
  ShieldAlert
} from 'lucide-react';

interface TemplateConfig {
  id: 'murid';
  title: string;
  filename: string;
  description: string;
  headers: string[];
  samples: string[][];
  instructions: string[];
}

const TEMPLATES: Record<string, TemplateConfig> = {
  murid: {
    id: 'murid',
    title: 'Data Induk Murid',
    filename: 'Templat_Data_Induk_Murid_SRKS.csv',
    description: 'Templat ini digunakan untuk mendaftar maklumat induk murid serta pendaftaran Unit Uniform secara serentak ke dalam sistem.',
    headers: ['Nama Pelajar', 'Jantina', 'Kelas', 'Status', 'Unit Uniform'],
    samples: [
      ['AHMAD BIN ALI', 'LELAKI', '6 MAWAR', 'AKTIF', 'PENGAKAP'],
      ['Siti Nurhaliza binti Abu', 'PEREMPUAN', '6 MELUR', 'AKTIF', 'TUNAS PUTERI'],
      ['CHONG WEI HONG', 'LELAKI', '5 MAWAR', 'AKTIF', 'KRS'],
      ['muthusamy a/l raju', 'LELAKI', '4 ANGGERIK', 'AKTIF', 'BSMM']
    ],
    instructions: [
      'Hanya 5 lajur ini akan diproses: Nama Pelajar, Jantina, Kelas, Status, Unit Uniform.',
      'Sistem akan mengabaikan lajur tambahan lain secara automatik.',
      'Nama pelajar boleh diisi dalam HURUF BESAR atau huruf kecil.',
      'Pastikan nama unit uniform adalah tepat (Cth: PENGAKAP, KRS).',
      'Sistem kini menyokong muat naik sehingga 10,000 rekod sekaligus.'
    ]
  }
};

export const SecretaryBulkImport = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  
  // State baru untuk mengurus fail yang sedang aktif diimport
  const [activeImport, setActiveImport] = useState<{
    filename: string;
    date: string;
    count: number;
    id: string;
  } | null>(null);

  const [activeTemplate, setActiveTemplate] = useState<TemplateConfig | null>(null);
  const [previewData, setPreviewData] = useState<any[] | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false); // State untuk modal delete
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownload = (template: TemplateConfig) => {
    const csvContent = [
      template.headers.join(','),
      ...template.samples.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', template.filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setActiveTemplate(null);
  };

  const processFilePreview = (file: File) => {
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n');
      if (lines.length < 2) return;

      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      const required = ['Nama Pelajar', 'Jantina', 'Kelas', 'Status', 'Unit Uniform'];
      
      // Mapping logic: only take columns that match required headers
      const data = lines.slice(1, 6).filter(line => line.trim() !== '').map(line => {
        const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
        const row: any = {};
        required.forEach(req => {
          const index = headers.findIndex(h => h.toLowerCase() === req.toLowerCase());
          row[req] = index !== -1 ? values[index] : 'N/A';
        });
        return row;
      });

      setPreviewData(data);
    };
    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFilePreview(file);
    }
  };

  const handleFinalImport = () => {
    setIsUploading(true);
    setProgress(0);
    setPreviewData(null);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          
          // Set Import Aktif
          setActiveImport({
            id: Date.now().toString(),
            filename: selectedFile?.name || 'Data_Import.csv',
            date: new Date().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
            count: 1248 // Mock count
          });

          setSelectedFile(null);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const handleDeleteImport = () => {
    setIsDeleteModalOpen(false);
    setActiveImport(null); // Reset import
    if (fileInputRef.current) fileInputRef.current.value = '';
    alert("Fail import telah berjaya dipadam. Anda boleh memuat naik fail baru.");
  };

  const resetUpload = () => {
    setPreviewData(null);
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-6xl mx-auto pb-20">
      <div className="flex items-center justify-between">
         <div>
            <h2 className="text-2xl font-bold text-slate-800">Bulk Import Data</h2>
            <p className="text-slate-500 text-sm">Muat naik rekod murid secara pukal dari peranti anda.</p>
         </div>
         <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all">
            <History size={18} /> Sejarah Import
         </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <div className="md:col-span-1 space-y-6">
            <div className="bg-indigo-600 p-6 rounded-3xl shadow-xl shadow-indigo-100 text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
               <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><FileDown size={22}/> Templat CSV</h3>
               <p className="text-indigo-100 text-xs leading-relaxed mb-6 opacity-90">Gunakan templat ini jika anda belum mempunyai fail data yang lengkap.</p>
               <button 
                  onClick={() => setActiveTemplate(TEMPLATES.murid)}
                  className="w-full py-4 bg-white text-indigo-600 rounded-2xl text-sm font-bold shadow-lg hover:bg-indigo-50 transition-all flex justify-between items-center px-5 group"
               >
                  Dapatkan Templat <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform"/>
               </button>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
               <h3 className="font-bold text-slate-800 text-sm mb-4 flex items-center gap-2">
                 <Info size={16} className="text-indigo-500" /> Logik Import Pintar
               </h3>
               <ul className="space-y-4">
                  {[
                    { text: 'Pengekstrakan Tepat', detail: 'Hanya 5 lajur utama akan diambil walaupun fail ada lajur lain.' },
                    { text: 'Huruf Besar/Kecil', detail: 'Nama pelajar diterima dalam sebarang format kes huruf.' },
                    { text: 'Had Kapasiti Tinggi', detail: 'Maksimum 10,000 rekod setiap sesi muat naik.' },
                    { text: 'Auto-Detect', detail: 'Sistem mengesan header berdasarkan nama lajur.' }
                  ].map((rule, idx) => (
                    <li key={idx} className="flex gap-3">
                       <div className="mt-1"><CheckCircle size={14} className="text-emerald-500 shrink-0"/></div>
                       <div>
                          <p className="text-[11px] font-bold text-slate-700 leading-none mb-1">{rule.text}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{rule.detail}</p>
                       </div>
                    </li>
                  ))}
               </ul>
            </div>
         </div>

         <div className="md:col-span-2 space-y-6">
            
            {/* VIEW 1: UPLOAD DROPZONE (DEFAULT) */}
            {!previewData && !isUploading && !activeImport && (
               <div 
                  className="bg-white p-12 rounded-[2.5rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center transition-all cursor-pointer group hover:border-indigo-400 hover:bg-indigo-50/20" 
                  onClick={() => fileInputRef.current?.click()}
               >
                  <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleFileChange} />
                  <div className="w-24 h-24 bg-indigo-50 rounded-[2rem] flex items-center justify-center text-indigo-600 mb-8 group-hover:scale-110 transition-all shadow-inner">
                     <Upload size={48} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-2">Pilih Fail CSV Murid</h3>
                  <p className="text-sm text-slate-500 max-w-xs mx-auto mb-2">Sistem akan mengekstrak maklumat pelajar secara automatik.</p>
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Sokongan Fail CSV (Sehingga 10,000 rekod)</span>
               </div>
            )}

            {/* VIEW 2: LOADING PROGRESS */}
            {isUploading && (
               <div className="bg-white p-12 rounded-[2.5rem] border border-slate-100 shadow-xl flex flex-col items-center justify-center text-center animate-pulse">
                  <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mb-6">
                     <Loader size={32} className="animate-spin" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Mengimport Data...</h3>
                  <div className="w-full max-w-xs h-3 bg-slate-100 rounded-full overflow-hidden mt-4">
                     <div className="h-full bg-indigo-600 transition-all duration-300" style={{width: `${progress}%`}}></div>
                  </div>
                  <p className="text-xs text-slate-400 mt-4">Sila tunggu sebentar, rekod sedang didaftarkan.</p>
               </div>
            )}

            {/* VIEW 3: PREVIEW DATA */}
            {previewData && (
               <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden animate-slide-up">
                  <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white border border-slate-200 text-indigo-600 rounded-xl flex items-center justify-center shadow-sm"><Table size={20}/></div>
                        <div>
                           <h4 className="font-bold text-slate-800">Pratonton Data ({selectedFile?.name})</h4>
                           <p className="text-[10px] text-slate-400 font-bold uppercase">Hanya 5 lajur di bawah akan diimport</p>
                        </div>
                     </div>
                     <button onClick={resetUpload} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-full transition-colors"><Trash2 size={20}/></button>
                  </div>
                  <div className="p-4 overflow-x-auto">
                     <table className="w-full text-left text-xs">
                        <thead>
                           <tr className="bg-white">
                              {['Nama Pelajar', 'Jantina', 'Kelas', 'Status', 'Unit Uniform'].map(h => (
                                 <th key={h} className="p-3 text-indigo-600 font-bold border-b-2 border-indigo-100 uppercase tracking-tighter">{h}</th>
                              ))}
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                           {previewData.map((row, i) => (
                              <tr key={i} className="hover:bg-slate-50">
                                 <td className="p-3 font-medium text-slate-700">{row['Nama Pelajar']}</td>
                                 <td className="p-3 text-slate-500">{row['Jantina']}</td>
                                 <td className="p-3 text-slate-500">{row['Kelas']}</td>
                                 <td className="p-3 text-slate-500">{row['Status']}</td>
                                 <td className="p-3 font-bold text-indigo-600">{row['Unit Uniform']}</td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                     <div className="p-4 text-center border-t border-slate-50 bg-slate-50/30">
                        <p className="text-[10px] text-slate-400 font-bold uppercase italic">Menunjukkan 5 baris pertama fail anda</p>
                     </div>
                  </div>
                  <div className="p-8 bg-white flex gap-4">
                     <button onClick={resetUpload} className="flex-1 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all">Batal</button>
                     <button onClick={handleFinalImport} className="flex-[2] py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-3">
                        <Check size={20} /> Sahkan & Import Sekarang
                     </button>
                  </div>
               </div>
            )}

            {/* VIEW 4: ACTIVE IMPORT MANAGEMENT (SUCCESS STATE) */}
            {activeImport && (
               <div className="bg-white p-8 rounded-[2.5rem] border border-emerald-100 shadow-xl animate-slide-up relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16"></div>
                  
                  <div className="flex flex-col items-center text-center relative z-10">
                     <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-[2rem] flex items-center justify-center mb-6 shadow-inner">
                        <Database size={40} />
                     </div>
                     <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Data Aktif Dalam Sistem</h3>
                     <p className="text-slate-500 text-sm mt-2 max-w-md">Fail berikut sedang digunakan sebagai pangkalan data induk semasa.</p>
                     
                     <div className="mt-8 w-full bg-slate-50 rounded-3xl border border-slate-100 p-6 flex items-center justify-between">
                        <div className="flex items-center gap-4 text-left">
                           <div className="p-3 bg-white rounded-2xl shadow-sm text-indigo-600">
                              <FileSpreadsheet size={24} />
                           </div>
                           <div>
                              <p className="text-sm font-bold text-slate-800">{activeImport.filename}</p>
                              <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 font-medium">
                                 <span className="flex items-center gap-1"><CheckCircle size={12} className="text-emerald-500"/> {activeImport.count} Rekod</span>
                                 <span className="flex items-center gap-1"><Calendar size={12}/> {activeImport.date}</span>
                              </div>
                           </div>
                        </div>
                        <div className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-black uppercase tracking-widest border border-emerald-200">
                           Aktif
                        </div>
                     </div>

                     <div className="flex gap-4 w-full mt-8">
                        <button 
                           onClick={() => setIsDeleteModalOpen(true)}
                           className="flex-1 py-4 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-all border border-red-100 flex items-center justify-center gap-2"
                        >
                           <Trash2 size={18} /> Padam Rekod Import
                        </button>
                     </div>
                     
                     <p className="text-[10px] text-slate-400 mt-4 font-medium italic">
                        Nota: Anda perlu memadam fail import semasa sebelum boleh memuat naik fail data baharu.
                     </p>
                  </div>
               </div>
            )}
         </div>
      </div>

      {/* --- TEMPLATE MODAL --- */}
      {activeTemplate && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm animate-fade-in p-4">
           <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up">
              <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg"><FileText size={24} /></div>
                      <div>
                          <h3 className="text-xl font-bold text-slate-800">Templat Rasmi</h3>
                          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">{activeTemplate.filename}</p>
                      </div>
                  </div>
                  <button onClick={() => setActiveTemplate(null)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400"><X size={24} /></button>
              </div>
              <div className="p-8">
                  <div className="mb-8 p-6 bg-indigo-50 rounded-3xl border border-indigo-100">
                      <h4 className="font-bold text-indigo-900 mb-2 flex items-center gap-2 text-sm"><Info size={18}/> Perihal Templat</h4>
                      <p className="text-indigo-800 text-xs leading-relaxed">{activeTemplate.description}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                      <div>
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Lajur Diterima</h4>
                          <div className="flex flex-wrap gap-2">
                              {activeTemplate.headers.map((h, i) => (
                                  <span key={i} className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-[10px] font-bold">{h}</span>
                              ))}
                          </div>
                      </div>
                      <div>
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Cara Guna</h4>
                          <ul className="space-y-3">
                              {activeTemplate.instructions.slice(0, 5).map((inst, i) => (
                                  <li key={i} className="flex items-start gap-3 text-xs text-slate-600">
                                      <div className="w-5 h-5 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center shrink-0 font-bold text-[10px]">{i+1}</div>
                                      <span className="font-medium">{inst}</span>
                                  </li>
                              ))}
                          </ul>
                      </div>
                  </div>
                  <div className="flex gap-4">
                      <button onClick={() => setActiveTemplate(null)} className="flex-1 py-4 text-slate-600 font-bold hover:bg-slate-50 rounded-2xl border border-slate-200 transition-all text-sm">Batal</button>
                      <button onClick={() => handleDownload(activeTemplate)} className="flex-[2] py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 text-sm">
                          <Download size={20} /> Muat Turun Templat
                      </button>
                  </div>
              </div>
           </div>
        </div>
      )}

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/90 backdrop-blur-md p-4 animate-fade-in">
           <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up border border-white/20">
              <div className="p-10 text-center">
                 <div className="w-24 h-24 bg-red-50 text-red-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-inner animate-pulse">
                    <ShieldAlert size={48} />
                 </div>
                 <h3 className="text-2xl font-black text-slate-800 mb-3 uppercase tracking-tight">Hapus Data Import?</h3>
                 <p className="text-slate-500 text-sm leading-relaxed mb-8 px-4 font-medium">
                    Tindakan ini akan memadamkan <span className="font-black text-slate-800">{activeImport?.count} rekod murid</span> yang diimport dari fail <span className="italic">"{activeImport?.filename}"</span>. 
                    <br/><br/>
                    Data ini tidak boleh dikembalikan setelah dipadam.
                 </p>
                 
                 <div className="flex flex-col gap-3">
                    <button 
                      onClick={handleDeleteImport}
                      className="w-full py-4 bg-red-600 text-white font-black rounded-2xl shadow-xl shadow-red-200 hover:bg-red-700 transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2"
                    >
                       <Trash2 size={18} /> Ya, Padam Semula
                    </button>
                    <button 
                      onClick={() => setIsDeleteModalOpen(false)}
                      className="w-full py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest"
                    >
                       Batalkan
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};
