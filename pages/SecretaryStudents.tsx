
import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Search, 
  UserPlus, 
  Filter, 
  Trash2, 
  Edit, 
  MoreVertical,
  ArrowLeftRight,
  UserX,
  CheckCircle,
  Clock,
  X,
  Save,
  Eye,
  ChevronDown,
  AlertTriangle,
  UserCheck,
  ShieldCheck,
  MapPin,
  GraduationCap,
  Activity,
  Trophy,
  User as UserIcon,
  Fingerprint,
  PieChart,
  LayoutGrid
} from 'lucide-react';

interface StudentRecord {
  id: string;
  name: string;
  class: string;
  gender: 'Lelaki' | 'Perempuan';
  status: 'Aktif' | 'Pindah' | 'Berhenti';
  units: {
    uniform: string;
    club: string;
    sport: string;
  };
}

const INITIAL_STUDENTS: StudentRecord[] = [
  { 
    id: '1', 
    name: 'AHMAD BIN ALI', 
    class: '6 MAWAR', 
    gender: 'Lelaki',
    status: 'Aktif', 
    units: { uniform: 'Pengakap', club: 'Persatuan Sains', sport: 'Bola Sepak' } 
  },
  { 
    id: '2', 
    name: 'SITI AMINAH BINTI ABU', 
    class: '5 MELUR', 
    gender: 'Perempuan',
    status: 'Aktif', 
    units: { uniform: 'KRS', club: 'Kelab Catur', sport: 'Badminton' } 
  },
  { 
    id: '3', 
    name: 'CHONG WEI HONG', 
    class: '4 ANGGERIK', 
    gender: 'Lelaki',
    status: 'Pindah', 
    units: { uniform: 'BSMM', club: 'Kelab Robotik', sport: 'Ping Pong' } 
  },
  { 
    id: '4', 
    name: 'MUTHUSAMY A/L RAJU', 
    class: '6 MAWAR', 
    gender: 'Lelaki',
    status: 'Aktif', 
    units: { uniform: 'Pengakap', club: 'Persatuan B.Inggeris', sport: 'Hoki' } 
  },
  { 
    id: '5', 
    name: 'NURUL IZZAH BINTI ZAINAL', 
    class: '5 MAWAR', 
    gender: 'Perempuan',
    status: 'Aktif', 
    units: { uniform: 'Tunas Puteri', club: 'Kelab Kebudayaan', sport: 'Bola Jaring' } 
  },
  { 
    id: '6', 
    name: 'LEE KIAN SENG', 
    class: '4 MAWAR', 
    gender: 'Lelaki',
    status: 'Aktif', 
    units: { uniform: 'BSMM', club: 'Kelab Robotik', sport: 'Badminton' } 
  },
];

const CLASSES = ['4 ANGGERIK', '4 MAWAR', '4 MELUR', '5 ANGGERIK', '5 MAWAR', '5 MELUR', '6 ANGGERIK', '6 MAWAR', '6 MELUR'];
const UNIFORMS = ['Pengakap', 'KRS', 'BSMM', 'Tunas Puteri', 'PPIM'];
const CLUBS = ['Persatuan Sains', 'Kelab Catur', 'Kelab Robotik', 'Persatuan B.Inggeris', 'Kelab Kebudayaan'];
const SPORTS = ['Bola Sepak', 'Badminton', 'Ping Pong', 'Hoki', 'Bola Jaring'];

export const SecretaryStudents = () => {
  const [students, setStudents] = useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [activeTab, setActiveTab] = useState('Semua'); // New state for Uniform Tabs
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal States
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [viewingStudent, setViewingStudent] = useState<StudentRecord | null>(null);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [transferringStudent, setTransferringStudent] = useState<StudentRecord | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<StudentRecord | null>(null);

  // Filter States
  const [filters, setFilters] = useState({
    class: '',
    status: ''
  });

  // Derived filtered list logic
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      // 1. Tab Filter (Uniform Separation)
      const matchesTab = activeTab === 'Semua' ? true : s.units.uniform === activeTab;
      
      // 2. Search Text
      const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      // 3. Advanced Filters
      const matchesClass = !filters.class || s.class === filters.class;
      const matchesStatus = !filters.status || s.status === filters.status;
      
      return matchesTab && matchesSearch && matchesClass && matchesStatus;
    });
  }, [students, activeTab, searchTerm, filters]);

  // Statistics Calculation
  const stats = useMemo(() => {
    return {
      total: filteredStudents.length,
      male: filteredStudents.filter(s => s.gender === 'Lelaki').length,
      female: filteredStudents.filter(s => s.gender === 'Perempuan').length,
      active: filteredStudents.filter(s => s.status === 'Aktif').length
    };
  }, [filteredStudents]);

  // Handler: Register
  const handleRegister = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newStudent: StudentRecord = {
      id: Date.now().toString(),
      name: (formData.get('name') as string).toUpperCase(),
      class: formData.get('class') as string,
      gender: formData.get('gender') as any,
      status: 'Aktif',
      units: {
        uniform: formData.get('uniform') as string,
        club: formData.get('club') as string,
        sport: formData.get('sport') as string,
      }
    };
    setStudents([newStudent, ...students]);
    setIsRegisterOpen(false);
    alert('Murid berjaya didaftarkan!');
  };

  // Handler: Edit
  const handleEdit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingStudent) return;
    const formData = new FormData(e.currentTarget);
    const updated = {
      ...editingStudent,
      name: (formData.get('name') as string).toUpperCase(),
      class: formData.get('class') as string,
      units: {
        uniform: formData.get('uniform') as string,
        club: formData.get('club') as string,
        sport: formData.get('sport') as string,
      }
    };
    setStudents(students.map(s => s.id === editingStudent.id ? updated : s));
    setEditingStudent(null);
    alert('Maklumat murid telah dikemaskini.');
  };

  // Handler: Delete
  const confirmDelete = () => {
    if (deleteCandidate) {
      setStudents(students.filter(s => s.id !== deleteCandidate.id));
      setDeleteCandidate(null);
    }
  };

  // Handler: Transfer/Status Update
  const handleStatusUpdate = (status: 'Aktif' | 'Pindah' | 'Berhenti') => {
    if (!transferringStudent) return;
    setStudents(students.map(s => s.id === transferringStudent.id ? { ...s, status } : s));
    setTransferringStudent(null);
    alert(`Status murid telah ditukar kepada: ${status}`);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
         <div>
            <h2 className="text-2xl font-bold text-slate-800">Pengurusan Data Murid</h2>
            <p className="text-slate-500 text-sm">Pangkalan data induk mengikut unit uniform.</p>
         </div>
         <button 
           onClick={() => setIsRegisterOpen(true)}
           className="flex items-center gap-2 px-6 py-3 bg-indigo-600 rounded-2xl text-sm font-bold text-white shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all transform active:scale-95"
         >
            <UserPlus size={18} /> Daftar Murid Baru
         </button>
      </div>

      {/* UNIFORM TABS NAVIGATION */}
      <div className="flex overflow-x-auto pb-2 gap-3 no-scrollbar">
         <button
            onClick={() => setActiveTab('Semua')}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl border transition-all whitespace-nowrap ${
               activeTab === 'Semua' 
               ? 'bg-slate-800 text-white border-slate-800 shadow-lg' 
               : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
            }`}
         >
            <LayoutGrid size={18} />
            <span className="text-sm font-bold">Semua Murid</span>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${activeTab === 'Semua' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
               {students.length}
            </span>
         </button>
         {UNIFORMS.map((unit) => {
            const count = students.filter(s => s.units.uniform === unit).length;
            const isActive = activeTab === unit;
            return (
               <button
                  key={unit}
                  onClick={() => setActiveTab(unit)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-2xl border transition-all whitespace-nowrap ${
                     isActive 
                     ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200' 
                     : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-200 hover:text-indigo-600'
                  }`}
               >
                  <ShieldCheck size={18} />
                  <span className="text-sm font-bold uppercase">{unit}</span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                     {count}
                  </span>
               </button>
            )
         })}
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
        
        {/* Statistics Bar (Dynamic based on selected Unit) */}
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-slate-100 border-b border-slate-100 bg-slate-50/50">
           <div className="p-5 flex flex-col">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Jumlah {activeTab === 'Semua' ? 'Keseluruhan' : activeTab}</span>
              <span className="text-2xl font-black text-slate-800">{stats.total} <span className="text-sm font-bold text-slate-400">Murid</span></span>
           </div>
           <div className="p-5 flex flex-col">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lelaki</span>
              <span className="text-2xl font-black text-blue-600">{stats.male}</span>
           </div>
           <div className="p-5 flex flex-col">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Perempuan</span>
              <span className="text-2xl font-black text-pink-500">{stats.female}</span>
           </div>
           <div className="p-5 flex flex-col">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status Aktif</span>
              <span className="text-2xl font-black text-emerald-600">{stats.active}</span>
           </div>
        </div>

        {/* Search & Global Controls */}
        <div className="p-5 border-b border-slate-50 flex flex-col md:flex-row items-center justify-between gap-4">
           <div className="relative w-full md:w-[400px] group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder={`Cari murid dalam ${activeTab}...`}
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 transition-all shadow-inner text-black font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
           </div>
           <div className="flex gap-2 w-full md:w-auto">
              <button 
                onClick={() => setIsFilterOpen(true)}
                className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition-all border ${
                  Object.values(filters).some(v => v !== '') 
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                 <Filter size={18} /> Tapis Lanjut {(Object.values(filters).filter(v => v !== '').length > 0) && `(${Object.values(filters).filter(v => v !== '').length})`}
              </button>
           </div>
        </div>

        {/* The Table */}
        <div className="overflow-x-auto min-h-[400px]">
           <table className="w-full text-left">
              <thead>
                 <tr className="bg-white text-slate-500 border-b border-slate-100">
                    <th className="p-5 text-[10px] font-black uppercase tracking-widest pl-8">Nama Murid</th>
                    <th className="p-5 text-[10px] font-black uppercase tracking-widest">Kelas & Jantina</th>
                    {/* Dynamic Columns based on Tab selection */}
                    {activeTab === 'Semua' ? (
                        <th className="p-5 text-[10px] font-black uppercase tracking-widest">Unit Uniform</th>
                    ) : null}
                    <th className="p-5 text-[10px] font-black uppercase tracking-widest">Penglibatan Lain (Kelab & Sukan)</th>
                    <th className="p-5 text-[10px] font-black uppercase tracking-widest text-center">Status</th>
                    <th className="p-5 text-[10px] font-black uppercase text-right tracking-widest pr-8">Tindakan</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                 {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-20 text-center text-slate-400">
                         <div className="flex flex-col items-center gap-4">
                            <Users size={64} className="opacity-10" />
                            <p className="font-bold">Tiada murid ditemui dalam unit {activeTab}.</p>
                         </div>
                      </td>
                    </tr>
                 ) : (
                   filteredStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50 transition-colors group">
                       <td className="p-5 pl-8">
                          <div className="font-bold text-slate-700 text-sm group-hover:text-indigo-600 transition-colors">{s.name}</div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5 flex items-center gap-1">
                             <Fingerprint size={10} /> {s.id}
                          </div>
                       </td>
                       <td className="p-5">
                          <div className="flex items-center gap-2">
                             <span className="text-[10px] font-black bg-slate-100 text-slate-600 px-2 py-1 rounded uppercase border border-slate-200">{s.class}</span>
                             <span className={`text-[10px] font-black px-2 py-1 rounded uppercase border ${s.gender === 'Lelaki' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-pink-50 text-pink-600 border-pink-100'}`}>
                                {s.gender.substring(0,1)}
                             </span>
                          </div>
                       </td>
                       
                       {activeTab === 'Semua' && (
                           <td className="p-5">
                              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100 uppercase">{s.units.uniform}</span>
                           </td>
                       )}

                       <td className="p-5">
                          <div className="flex flex-col gap-1.5">
                             <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                <span className="text-[10px] font-bold text-slate-600 uppercase">{s.units.club}</span>
                             </div>
                             <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                                <span className="text-[10px] font-bold text-slate-600 uppercase">{s.units.sport}</span>
                             </div>
                          </div>
                       </td>
                       <td className="p-5 text-center">
                          <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider border ${
                            s.status === 'Aktif' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                            s.status === 'Pindah' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                            'bg-red-50 text-red-700 border-red-100'
                          }`}>
                             {s.status}
                          </span>
                       </td>
                       <td className="p-5 text-right pr-8">
                          <div className="flex justify-end gap-1 opacity-40 group-hover:opacity-100 transition-all">
                             <button onClick={() => setViewingStudent(s)} className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all" title="Lihat Profil">
                                <Eye size={16} />
                             </button>
                             <button onClick={() => setEditingStudent(s)} className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all" title="Sunting Data">
                                <Edit size={16} />
                             </button>
                             <button onClick={() => setTransferringStudent(s)} className="p-2 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all" title="Tukar Status">
                                <ArrowLeftRight size={16} />
                             </button>
                             <button 
                               onClick={() => setDeleteCandidate(s)} 
                               className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                               title="Padam Rekod"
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

      {/* --- MODAL: DAFTAR MURID BARU --- */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
           <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
              <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg"><UserPlus size={24} /></div>
                      <div>
                          <h3 className="text-xl font-bold text-slate-800">Daftar Murid Baru</h3>
                          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Lengkapkan Maklumat Kokurikulum</p>
                      </div>
                  </div>
                  <button onClick={() => setIsRegisterOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400"><X size={24} /></button>
              </div>
              
              <form onSubmit={handleRegister} className="p-8 overflow-y-auto space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2 space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Penuh Murid (Huruf Besar)</label>
                          <input required name="name" type="text" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 font-bold text-black uppercase" placeholder="cth: MUHAMMAD ALI BIN ABU" />
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kelas</label>
                          <select required name="class" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 font-bold text-black appearance-none">
                              {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Jantina</label>
                          <div className="flex gap-4">
                             <label className="flex-1 flex items-center justify-center gap-2 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:bg-blue-50 transition-colors">
                                <input required type="radio" name="gender" value="Lelaki" className="text-indigo-600" />
                                <span className="text-sm font-bold text-slate-700">Lelaki</span>
                             </label>
                             <label className="flex-1 flex items-center justify-center gap-2 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:bg-pink-50 transition-colors">
                                <input required type="radio" name="gender" value="Perempuan" className="text-indigo-600" />
                                <span className="text-sm font-bold text-slate-700">Perempuan</span>
                             </label>
                          </div>
                      </div>
                  </div>

                  <div className="bg-indigo-50 p-6 rounded-3xl space-y-4">
                      <h4 className="flex items-center gap-2 text-xs font-black text-indigo-900 uppercase tracking-widest border-b border-indigo-100 pb-3">
                         <ShieldCheck size={16}/> Tugasan Unit Kokurikulum
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Unit Uniform</label>
                            <select name="uniform" className="w-full px-3 py-2 bg-white border border-indigo-100 rounded-lg text-xs font-bold text-black outline-none">
                                {UNIFORMS.map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Kelab / Persatuan</label>
                            <select name="club" className="w-full px-3 py-2 bg-white border border-indigo-100 rounded-lg text-xs font-bold text-black outline-none">
                                {CLUBS.map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Sukan / Permainan</label>
                            <select name="sport" className="w-full px-3 py-2 bg-white border border-indigo-100 rounded-lg text-xs font-bold text-black outline-none">
                                {SPORTS.map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                         </div>
                      </div>
                  </div>

                  <div className="flex gap-4 pt-4 shrink-0">
                      <button type="button" onClick={() => setIsRegisterOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all text-sm uppercase">Batal</button>
                      <button type="submit" className="flex-[2] py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all text-sm uppercase flex items-center justify-center gap-2">
                         Daftar Murid
                      </button>
                  </div>
              </form>
           </div>
        </div>
      )}

      {/* --- MODAL: TAPIS DATA --- */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
           <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up">
              <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                 <h3 className="text-xl font-bold text-slate-800">Tapis Carian</h3>
                 <button onClick={() => setIsFilterOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400"><X size={24} /></button>
              </div>
              <div className="p-8 space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kelas</label>
                    <select 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-black outline-none"
                      value={filters.class}
                      onChange={e => setFilters({...filters, class: e.target.value})}
                    >
                       <option value="">Semua Kelas</option>
                       {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Status Keahlian</label>
                    <select 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-black outline-none"
                      value={filters.status}
                      onChange={e => setFilters({...filters, status: e.target.value})}
                    >
                       <option value="">Semua Status</option>
                       <option value="Aktif">Aktif</option>
                       <option value="Pindah">Pindah</option>
                       <option value="Berhenti">Berhenti</option>
                    </select>
                 </div>
                 <div className="flex gap-4 pt-4">
                    <button 
                      onClick={() => { setFilters({class:'', status:''}); setIsFilterOpen(false); }}
                      className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-sm"
                    >
                       Padam Semua
                    </button>
                    <button 
                      onClick={() => setIsFilterOpen(false)}
                      className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl text-sm"
                    >
                       Terapkan Tapis
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* --- MODAL: LIHAT PROFIL --- */}
      {viewingStudent && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
           <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-slide-up flex flex-col">
              {/* Header Profile */}
              <div className="relative h-48 bg-indigo-600 flex items-center justify-center overflow-hidden">
                  <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
                  <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
                  
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-24 h-24 bg-white rounded-[2rem] shadow-2xl flex items-center justify-center font-black text-4xl text-indigo-600 mb-4 border-4 border-white/20">
                        {viewingStudent.name.charAt(0)}
                    </div>
                    <h3 className="text-2xl font-black text-white">{viewingStudent.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="px-3 py-0.5 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black text-white uppercase tracking-widest">{viewingStudent.class}</span>
                      <span className={`px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${viewingStudent.status === 'Aktif' ? 'bg-emerald-400 text-emerald-950' : 'bg-amber-400 text-amber-950'}`}>{viewingStudent.status}</span>
                    </div>
                  </div>
              </div>

              <div className="p-8 space-y-8 bg-white flex-1 overflow-y-auto">
                  {/* Grid Maklumat Utama */}
                  <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-indigo-500 shadow-sm"><UserIcon size={18}/></div>
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase">Jantina</p>
                          <p className="text-sm font-bold text-slate-700">{viewingStudent.gender}</p>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-emerald-500 shadow-sm"><GraduationCap size={18}/></div>
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase">Tahap</p>
                          <p className="text-sm font-bold text-slate-700">{viewingStudent.class.startsWith('6') || viewingStudent.class.startsWith('5') || viewingStudent.class.startsWith('4') ? 'Tahap 2' : 'Tahap 1'}</p>
                        </div>
                      </div>
                  </div>

                  {/* Section Units */}
                  <div className="space-y-4">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Activity size={14} className="text-indigo-500" /> Pendaftaran Kokurikulum
                      </h4>
                      <div className="grid grid-cols-1 gap-3">
                         <div className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-all">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center"><ShieldCheck size={16}/></div>
                               <span className="text-xs font-bold text-slate-500">Unit Uniform</span>
                            </div>
                            <span className="text-sm font-black text-indigo-600 uppercase">{viewingStudent.units.uniform}</span>
                         </div>
                         <div className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-all">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center"><Users size={16}/></div>
                               <span className="text-xs font-bold text-slate-500">Kelab / Persatuan</span>
                            </div>
                            <span className="text-sm font-black text-emerald-600 uppercase">{viewingStudent.units.club}</span>
                         </div>
                         <div className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-all">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center"><Trophy size={16}/></div>
                               <span className="text-xs font-bold text-slate-500">Sukan / Permainan</span>
                            </div>
                            <span className="text-sm font-black text-orange-600 uppercase">{viewingStudent.units.sport}</span>
                         </div>
                      </div>
                  </div>

                  <button onClick={() => setViewingStudent(null)} className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl text-sm uppercase shadow-xl hover:bg-black transition-all">Tutup Profil</button>
              </div>
           </div>
        </div>
      )}

      {/* --- MODAL: SUNTING DATA --- */}
      {editingStudent && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
           <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
              <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg"><Edit size={24} /></div>
                      <div>
                          <h3 className="text-xl font-bold text-slate-800">Sunting Data Murid</h3>
                          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">KEMASKINI REKOD INDUK</p>
                      </div>
                  </div>
                  <button onClick={() => setEditingStudent(null)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400"><X size={24} /></button>
              </div>
              
              <form onSubmit={handleEdit} className="p-8 space-y-6 overflow-y-auto">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Card Soalan: Nama Penuh */}
                    <div className="md:col-span-2 bg-white border border-slate-200 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all group">
                       <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 group-hover:text-blue-500 transition-colors">Nama Penuh Murid</label>
                       <input 
                         required 
                         name="name" 
                         defaultValue={editingStudent.name} 
                         className="w-full bg-transparent outline-none font-bold text-black text-lg uppercase" 
                       />
                    </div>

                    {/* Card Soalan: Kelas */}
                    <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all group relative">
                       <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 group-hover:text-blue-500 transition-colors">Kelas</label>
                       <select 
                         name="class" 
                         defaultValue={editingStudent.class} 
                         className="w-full bg-transparent outline-none font-bold text-black text-lg appearance-none cursor-pointer relative z-10"
                       >
                          {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                       </select>
                       <ChevronDown className="absolute right-5 bottom-6 text-slate-300 z-0" size={20} />
                    </div>

                    {/* Card Soalan: Unit Uniform */}
                    <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all group relative">
                       <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2 group-hover:text-blue-500 transition-colors">Unit Uniform</label>
                       <select 
                         name="uniform" 
                         defaultValue={editingStudent.units.uniform} 
                         className="w-full bg-transparent outline-none font-bold text-black text-lg appearance-none cursor-pointer relative z-10"
                       >
                          {UNIFORMS.map(u => <option key={u} value={u}>{u}</option>)}
                       </select>
                       <ChevronDown className="absolute right-5 bottom-6 text-slate-300 z-0" size={20} />
                    </div>

                    {/* Card Soalan: Kelab */}
                    <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all group relative">
                       <label className="block text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2 group-hover:text-blue-500 transition-colors">Kelab / Persatuan</label>
                       <select 
                         name="club" 
                         defaultValue={editingStudent.units.club} 
                         className="w-full bg-transparent outline-none font-bold text-black text-lg appearance-none cursor-pointer relative z-10"
                       >
                          {CLUBS.map(u => <option key={u} value={u}>{u}</option>)}
                       </select>
                       <ChevronDown className="absolute right-5 bottom-6 text-slate-300 z-0" size={20} />
                    </div>

                    {/* Card Soalan: Sukan */}
                    <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all group relative">
                       <label className="block text-[10px] font-black text-orange-400 uppercase tracking-widest mb-2 group-hover:text-blue-500 transition-colors">Sukan / Permainan</label>
                       <select 
                         name="sport" 
                         defaultValue={editingStudent.units.sport} 
                         className="w-full bg-transparent outline-none font-bold text-black text-lg appearance-none cursor-pointer relative z-10"
                       >
                          {SPORTS.map(u => <option key={u} value={u}>{u}</option>)}
                       </select>
                       <ChevronDown className="absolute right-5 bottom-6 text-slate-300 z-0" size={20} />
                    </div>
                 </div>

                 <div className="flex gap-4 pt-4 shrink-0">
                    <button type="button" onClick={() => setEditingStudent(null)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl uppercase text-sm">Batal</button>
                    <button type="submit" className="flex-[2] py-4 bg-blue-600 text-white font-black rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all uppercase text-sm flex items-center justify-center gap-2">
                      <Save size={18} /> Simpan Perubahan
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* --- MODAL: TUKAR STATUS --- */}
      {transferringStudent && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
           <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up">
              <div className="p-8 text-center space-y-6">
                  <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto shadow-inner"><ArrowLeftRight size={40} /></div>
                  <div>
                      <h3 className="text-xl font-black text-slate-800">Tukar Status Murid</h3>
                      <p className="text-slate-500 text-sm mt-1">{transferringStudent.name}</p>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                      <button onClick={() => handleStatusUpdate('Aktif')} className="w-full p-4 border-2 border-emerald-100 text-emerald-700 font-black rounded-2xl hover:bg-emerald-50 transition-all text-sm uppercase">Tetapkan: AKTIF</button>
                      <button onClick={() => handleStatusUpdate('Pindah')} className="w-full p-4 border-2 border-amber-100 text-amber-700 font-black rounded-2xl hover:bg-amber-50 transition-all text-sm uppercase">Tetapkan: PINDAH SEKOLAH</button>
                      <button onClick={() => handleStatusUpdate('Berhenti')} className="w-full p-4 border-2 border-red-100 text-red-700 font-black rounded-2xl hover:bg-red-50 transition-all text-sm uppercase">Tetapkan: BERHENTI / KELUAR</button>
                  </div>
                  <button onClick={() => setTransferringStudent(null)} className="w-full py-4 text-slate-400 font-bold hover:text-slate-600 uppercase text-xs tracking-widest">Batalkan Tindakan</button>
              </div>
           </div>
        </div>
      )}

      {/* --- MODAL: PADAM REKOD --- */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/90 backdrop-blur-md p-4 animate-fade-in">
           <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up border border-white/20">
              <div className="p-8 text-center">
                 <div className="w-20 h-20 bg-red-50 text-red-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner animate-bounce-slow">
                    <Trash2 size={40} />
                 </div>
                 <h3 className="text-2xl font-black text-slate-800 mb-2">Hapus Rekod Murid?</h3>
                 <p className="text-slate-500 text-sm leading-relaxed mb-8 px-4">
                    Adakah anda pasti mahu memadam profil <br/>
                    <span className="font-black text-slate-800 italic">"{deleteCandidate.name}"</span>? <br/><br/>
                    Tindakan ini akan mengemaskini pangkalan data induk dan tidak boleh dikembalikan.
                 </p>
                 
                 <div className="flex gap-4">
                    <button 
                      onClick={() => setDeleteCandidate(null)}
                      className="flex-1 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all text-sm uppercase"
                    >
                       Batal
                    </button>
                    <button 
                      onClick={confirmDelete}
                      className="flex-1 py-4 bg-red-600 text-white font-black rounded-2xl shadow-xl shadow-red-100 hover:bg-red-700 transition-all flex items-center justify-center gap-2 text-sm uppercase"
                    >
                       <Trash2 size={18} /> Ya, Padam
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
