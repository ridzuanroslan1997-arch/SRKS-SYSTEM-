
import React, { useState } from 'react';
import { 
  School, 
  BarChart3, 
  Search, 
  Filter, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  MoreHorizontal, 
  ArrowUpRight,
  ShieldCheck,
  FileText,
  Clock,
  Users,
  X,
  Printer
} from 'lucide-react';

interface UnitData {
  id: string;
  name: string;
  category: 'Uniform' | 'Kelab' | 'Sukan';
  advisor: string;
  members: number;
  attendanceAvg: number;
  reportStatus: 'Selesai' | 'Tertunda' | 'Ditolak';
  riskLevel: 'Rendah' | 'Sederhana' | 'Tinggi';
  lastActivity: string;
  complianceScore: number;
}

const MOCK_UNITS: UnitData[] = [
  { id: 'U1', name: 'Pengakap', category: 'Uniform', advisor: 'Cikgu Ahmad', members: 45, attendanceAvg: 95, reportStatus: 'Selesai', riskLevel: 'Rendah', lastActivity: '20 Okt 2026', complianceScore: 98 },
  { id: 'U2', name: 'Kadet Remaja Sekolah', category: 'Uniform', advisor: 'Cikgu Aminah', members: 38, attendanceAvg: 92, reportStatus: 'Selesai', riskLevel: 'Rendah', lastActivity: '21 Okt 2026', complianceScore: 95 },
  { id: 'U3', name: 'Kelab Robotik', category: 'Kelab', advisor: 'Cikgu Jack', members: 15, attendanceAvg: 40, reportStatus: 'Tertunda', riskLevel: 'Tinggi', lastActivity: '10 Sep 2026', complianceScore: 45 },
  { id: 'U4', name: 'Bola Sepak', category: 'Sukan', advisor: 'Cikgu Rizal', members: 22, attendanceAvg: 88, reportStatus: 'Selesai', riskLevel: 'Sederhana', lastActivity: '18 Okt 2026', complianceScore: 75 },
  { id: 'U5', name: 'Persatuan Bahasa Inggeris', category: 'Kelab', advisor: 'Cikgu Sarah', members: 28, attendanceAvg: 85, reportStatus: 'Selesai', riskLevel: 'Rendah', lastActivity: '19 Okt 2026', complianceScore: 88 },
  { id: 'U6', name: 'Bola Jaring', category: 'Sukan', advisor: 'Cikgu Nora', members: 20, attendanceAvg: 70, reportStatus: 'Tertunda', riskLevel: 'Sederhana', lastActivity: '05 Okt 2026', complianceScore: 60 },
  { id: 'U7', name: 'Bulan Sabit Merah', category: 'Uniform', advisor: 'Cikgu Azman', members: 40, attendanceAvg: 96, reportStatus: 'Selesai', riskLevel: 'Rendah', lastActivity: '20 Okt 2026', complianceScore: 99 },
];

export const PKMonitoring = () => {
  const [filterCategory, setFilterCategory] = useState<'Semua' | 'Uniform' | 'Kelab' | 'Sukan'>('Semua');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<UnitData | null>(null);

  const filteredUnits = MOCK_UNITS.filter(unit => {
    const matchCategory = filterCategory === 'Semua' || unit.category === filterCategory;
    const matchSearch = unit.name.toLowerCase().includes(searchTerm.toLowerCase()) || unit.advisor.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Selesai': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Tertunda': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Ditolak': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
        case 'Rendah': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-50 text-emerald-600 border border-emerald-100"><ShieldCheck size={12}/> Stabil</span>;
        case 'Sederhana': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-50 text-amber-600 border border-amber-100"><AlertCircle size={12}/> Pantau</span>;
        case 'Tinggi': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-50 text-red-600 border border-red-100"><AlertCircle size={12}/> Kritikal</span>;
        default: return null;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header & Stats */}
      <div className="flex flex-col gap-6">
         <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
            <div>
                <h2 className="text-2xl font-black text-slate-800">Pemantauan Unit Kokurikulum</h2>
                <p className="text-slate-500 text-sm font-medium">Analisis prestasi, kepatuhan dan risiko setiap unit di sekolah.</p>
            </div>
            <button className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-bold hover:bg-indigo-100 transition-colors w-full md:w-auto">
                <Printer size={18} /> Cetak Laporan
            </button>
         </div>

         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Purata Kehadiran Sekolah</p>
                <div className="flex items-end gap-2 mt-1">
                    <h3 className="text-3xl font-black text-slate-800">89.4%</h3>
                    <TrendingUp size={20} className="text-emerald-500 mb-1" />
                </div>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit Patuh (Lengkap)</p>
                <div className="flex items-end gap-2 mt-1">
                    <h3 className="text-3xl font-black text-emerald-600">18/24</h3>
                    <span className="text-xs font-bold text-slate-400 mb-1">Unit</span>
                </div>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit Berisiko Tinggi</p>
                <div className="flex items-end gap-2 mt-1">
                    <h3 className="text-3xl font-black text-red-600">3</h3>
                    <span className="text-xs font-bold text-slate-400 mb-1">Perlu Tindakan</span>
                </div>
            </div>
            <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kadar Penghantaran Laporan</p>
                <div className="flex items-end gap-2 mt-1">
                    <h3 className="text-3xl font-black text-blue-600">92%</h3>
                    <span className="text-xs font-bold text-slate-400 mb-1">Bulan Ini</span>
                </div>
            </div>
         </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden min-h-[600px] flex flex-col">
         
         {/* Toolbar */}
         <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/30">
            <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm w-full md:w-auto overflow-x-auto">
               {['Semua', 'Uniform', 'Kelab', 'Sukan'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat as any)}
                    className={`px-5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                       filterCategory === cat 
                       ? 'bg-slate-800 text-white shadow-md' 
                       : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                     {cat}
                  </button>
               ))}
            </div>
            
            <div className="relative w-full md:w-72">
               <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
               <input 
                  type="text" 
                  placeholder="Cari unit atau guru..." 
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
               />
            </div>
         </div>

         {/* Data Table */}
         <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
               <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                     <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest pl-8">Unit & Kategori</th>
                     <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Guru Penasihat</th>
                     <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Kehadiran</th>
                     <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Laporan</th>
                     <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status Audit</th>
                     <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right pr-8">Tindakan</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {filteredUnits.length > 0 ? (
                     filteredUnits.map((unit) => (
                        <tr key={unit.id} className="hover:bg-slate-50 transition-colors group">
                           <td className="p-5 pl-8">
                              <div className="font-bold text-slate-800 text-sm">{unit.name}</div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-100 px-2 py-0.5 rounded mt-1 inline-block">
                                 {unit.category}
                              </span>
                           </td>
                           <td className="p-5">
                              <div className="flex items-center gap-2">
                                 <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[10px] font-bold">
                                    {unit.advisor.charAt(0)}
                                 </div>
                                 <span className="text-sm font-medium text-slate-600">{unit.advisor}</span>
                              </div>
                           </td>
                           <td className="p-5 text-center">
                              <span className={`text-sm font-bold ${unit.attendanceAvg >= 80 ? 'text-emerald-600' : unit.attendanceAvg >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                                 {unit.attendanceAvg}%
                              </span>
                           </td>
                           <td className="p-5 text-center">
                              <span className={`text-[10px] font-bold px-3 py-1 rounded-full border ${getStatusColor(unit.reportStatus)}`}>
                                 {unit.reportStatus}
                              </span>
                           </td>
                           <td className="p-5 text-center">
                              {getRiskBadge(unit.riskLevel)}
                           </td>
                           <td className="p-5 text-right pr-8">
                              <button 
                                 onClick={() => setSelectedUnit(unit)}
                                 className="text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-lg transition-colors flex items-center gap-1 ml-auto"
                              >
                                 Semak <ArrowUpRight size={14} />
                              </button>
                           </td>
                        </tr>
                     ))
                  ) : (
                     <tr>
                        <td colSpan={6} className="p-12 text-center text-slate-400 font-medium">
                           Tiada unit dijumpai dengan kriteria carian.
                        </td>
                     </tr>
                  )}
               </tbody>
            </table>
         </div>
         
         <div className="p-4 border-t border-slate-50 bg-slate-50/30 text-right">
            <span className="text-xs font-bold text-slate-400">Menunjukkan {filteredUnits.length} daripada {MOCK_UNITS.length} unit</span>
         </div>
      </div>

      {/* --- MODAL: DETAIL AUDIT UNIT --- */}
      {selectedUnit && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
               
               {/* Modal Header */}
               <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-4">
                     <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-lg ${selectedUnit.complianceScore >= 80 ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                        {selectedUnit.complianceScore}%
                     </div>
                     <div>
                        <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">{selectedUnit.name}</h3>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">Skor Pematuhan Audit</p>
                     </div>
                  </div>
                  <button onClick={() => setSelectedUnit(null)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400"><X size={24} /></button>
               </div>

               {/* Modal Content */}
               <div className="p-8 overflow-y-auto space-y-8">
                  
                  {/* Info Cards */}
                  <div className="grid grid-cols-2 gap-4">
                     <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Guru Penasihat</p>
                        <p className="font-bold text-indigo-900 text-sm">{selectedUnit.advisor}</p>
                     </div>
                     <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Aktiviti Terakhir</p>
                        <div className="flex items-center gap-2">
                           <Clock size={14} className="text-slate-400"/>
                           <p className="font-bold text-slate-700 text-sm">{selectedUnit.lastActivity}</p>
                        </div>
                     </div>
                  </div>

                  {/* Checklist Audit */}
                  <div className="border border-slate-200 rounded-3xl p-6">
                     <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <ShieldCheck size={20} className="text-emerald-500" /> Senarai Semak Audit
                     </h4>
                     <div className="space-y-3">
                        {[
                           { label: 'Rekod Kehadiran Penuh', status: true },
                           { label: 'Laporan Aktiviti Mingguan', status: selectedUnit.reportStatus === 'Selesai' },
                           { label: 'Perlembagaan Unit', status: true },
                           { label: 'Takwim Tahunan', status: true },
                           { label: 'Minit Mesyuarat Agung', status: selectedUnit.complianceScore > 50 }
                        ].map((item, idx) => (
                           <div key={idx} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                              <span className="text-sm font-medium text-slate-600">{item.label}</span>
                              {item.status ? (
                                 <span className="flex items-center gap-1 text-[10px] font-black text-emerald-600 bg-white px-2 py-1 rounded border border-emerald-100 uppercase">
                                    <CheckCircle size={12} /> Lengkap
                                 </span>
                              ) : (
                                 <span className="flex items-center gap-1 text-[10px] font-black text-red-600 bg-white px-2 py-1 rounded border border-red-100 uppercase">
                                    <AlertCircle size={12} /> Gagal
                                 </span>
                              )}
                           </div>
                        ))}
                     </div>
                  </div>

                  {/* Recent Activity Log */}
                  <div>
                     <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <FileText size={20} className="text-blue-500" /> Log Aktiviti Terkini
                     </h4>
                     <div className="relative pl-4 border-l-2 border-slate-100 space-y-6">
                        {[1, 2, 3].map((i) => (
                           <div key={i} className="relative pl-4">
                              <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-slate-200 ring-4 ring-white"></div>
                              <p className="text-xs text-slate-400 font-bold mb-1">Minggu {i}</p>
                              <p className="text-sm font-bold text-slate-700">Latihan Mingguan & Kemahiran Asas</p>
                              <div className="flex gap-2 mt-1">
                                 <span className="text-[10px] bg-green-50 text-green-700 px-1.5 py-0.5 rounded font-bold">Laporan Diterima</span>
                                 <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-bold">Kehadiran: 92%</span>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>

               </div>

               <div className="bg-slate-50 p-6 border-t border-slate-100 flex justify-end gap-3 shrink-0">
                  <button onClick={() => setSelectedUnit(null)} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-100 transition-all text-xs uppercase tracking-widest">
                     Tutup
                  </button>
                  <button className="px-6 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-black transition-all text-xs uppercase tracking-widest shadow-lg">
                     Muat Turun Audit
                  </button>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};
