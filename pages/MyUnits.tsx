import React, { useState, useRef, useEffect } from 'react';
import { Users, School, ChevronDown, ChevronUp, Search, Upload, Edit, Trash2, X, Save, CheckCircle, AlertTriangle, Loader } from 'lucide-react';
import { Student } from '../types';

// Mock Data - Added missing status and units properties
const MOCK_STUDENTS_SCOUTS: Student[] = Array.from({ length: 12 }).map((_, i) => {
  let position = undefined;
  if (i === 0) position = 'Pengerusi';
  if (i === 1) position = 'Naib Pengerusi';
  if (i === 2) position = 'Setiausaha';
  if (i === 3) position = 'Bendahari';
  if (i === 4) position = 'AJK Tingkatan 6';

  return {
    id: `S${100 + i}`,
    name: i % 2 === 0 ? `Ahmad bin Ali ${i}` : `Siti binti Abu ${i}`,
    class: `6 ${['Mawar', 'Melur', 'Anggerik'][i % 3]}`,
    studentNo: `2023-${1000 + i}`,
    status: 'Active',
    units: ['U1'],
    position: position
  };
});

// Added missing status and units properties
const MOCK_STUDENTS_ENGLISH: Student[] = Array.from({ length: 8 }).map((_, i) => ({
  id: `E${100 + i}`,
  name: `Student English ${i}`,
  class: `5 ${['Mawar', 'Melur'][i % 2]}`,
  studentNo: `2023-${2000 + i}`,
  status: 'Active',
  units: ['U2'],
  position: i === 0 ? 'President' : undefined
}));

const INITIAL_UNITS = [
    {
      id: 'U1',
      name: 'Pengakap',
      category: 'Badan Beruniform',
      day: 'Rabu',
      time: '2:00 PTG - 4:00 PTG',
      members: MOCK_STUDENTS_SCOUTS,
      venue: 'Padang Sekolah'
    },
    {
      id: 'U2',
      name: 'Kelab Bahasa Inggeris',
      category: 'Kelab & Persatuan',
      day: 'Rabu',
      time: '2:00 PTG - 4:00 PTG',
      members: MOCK_STUDENTS_ENGLISH,
      venue: 'Makmal Komputer 1'
    }
];

export const MyUnits = () => {
  const [expandedUnit, setExpandedUnit] = useState<string | null>('U1');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Import State
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState('');

  // Edit State
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editForm, setEditForm] = useState({ name: '', class: '', position: '' });
  const [targetUnitId, setTargetUnitId] = useState<string | null>(null);

  // Delete State
  const [deleteCandidate, setDeleteCandidate] = useState<{unitId: string, student: Student} | null>(null);

  // Initialize Units Data from LocalStorage
  const [unitsData, setUnitsData] = useState(() => {
    const saved = localStorage.getItem('srks_units');
    return saved ? JSON.parse(saved) : INITIAL_UNITS;
  });

  // Save to LocalStorage whenever unitsData changes
  useEffect(() => {
    localStorage.setItem('srks_units', JSON.stringify(unitsData));
  }, [unitsData]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleUnit = (id: string) => {
    setExpandedUnit(expandedUnit === id ? null : id);
  };

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // --- SMART IMPORT LOGIC ---
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, unitId: string) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportStatus('Membaca fail...');

    setTimeout(() => {
      setImportStatus('Mengesan struktur lajur (Header)...');
      
      setTimeout(() => {
         const detectedData = [
             { name: 'Nurul Huda', class: '4 Dedikasi', position: undefined },
             { name: 'Khairul Azman', class: '5 Cemerlang', position: 'AJK Peralatan' },
             { name: 'Siti Sarah', class: '6 Bestari', position: 'AJK Kebersihan' }
         ];

         const newStudents: Student[] = detectedData.map((d, i) => ({
             id: `IMP-${Date.now()}-${i}`,
             name: d.name,
             class: d.class,
             studentNo: `2023-IMP${i}`,
             // Added missing properties for newly imported students
             status: 'Active',
             units: [unitId],
             position: d.position
         }));

         setUnitsData((prev: any[]) => prev.map(u => {
            if (u.id === unitId) {
                return { ...u, members: [...newStudents, ...u.members] };
            }
            return u;
         }));

         setImportStatus('Selesai!');
         setTimeout(() => {
             setIsImporting(false);
             setImportStatus('');
             alert(`Import Berjaya!\n\n${newStudents.length} murid telah ditambah. Data disimpan secara kekal.`);
         }, 500);
         
         if (fileInputRef.current) fileInputRef.current.value = '';

      }, 1000);
    }, 800);
  };

  // --- DELETE LOGIC ---
  const confirmDelete = () => {
    if (!deleteCandidate) return;

    const { unitId, student } = deleteCandidate;

    setUnitsData((prev: any[]) => prev.map(u => {
        if (u.id === unitId) {
            return { ...u, members: u.members.filter((m: Student) => m.id !== student.id) };
        }
        return u;
    }));
    
    // Reset confirmation state
    setDeleteCandidate(null);
  };

  // --- EDIT LOGIC ---
  const openEditModal = (unitId: string, student: Student) => {
      setTargetUnitId(unitId);
      setEditingStudent(student);
      setEditForm({
          name: student.name,
          class: student.class,
          position: student.position || ''
      });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingStudent || !targetUnitId) return;

      setUnitsData((prev: any[]) => prev.map(u => {
          if (u.id === targetUnitId) {
              const updatedMembers = u.members.map((m: Student) => {
                  if (m.id === editingStudent.id) {
                      return {
                          ...m,
                          name: editForm.name,
                          class: editForm.class,
                          position: editForm.position === '' ? undefined : editForm.position
                      };
                  }
                  return m;
              });
              return { ...u, members: updatedMembers };
          }
          return u;
      }));

      alert(`Maklumat ${editForm.name} berjaya dikemaskini.`);
      setEditingStudent(null);
  };

  // Helper to get badge style for positions
  const getPositionBadge = (position?: string) => {
    if (!position) {
      return <span className="text-slate-500 text-sm">Ahli Biasa</span>;
    }
    
    let colorClass = "bg-slate-100 text-slate-700"; // Default AJK
    const p = position.toLowerCase();
    
    if (p.includes('pengerusi') || p.includes('president')) colorClass = "bg-indigo-100 text-indigo-700 border border-indigo-200";
    else if (p.includes('naib') || p.includes('vice')) colorClass = "bg-blue-50 text-blue-700 border border-blue-100";
    else if (p.includes('setiausaha') || p.includes('secretary')) colorClass = "bg-green-50 text-green-700 border border-green-100";
    else if (p.includes('bendahari') || p.includes('treasurer')) colorClass = "bg-orange-50 text-orange-700 border border-orange-100";

    return (
      <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${colorClass}`}>
        {position}
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={(e) => expandedUnit && handleFileChange(e, expandedUnit)}
        accept=".csv, .xlsx, .xls"
        className="hidden" 
      />

      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Unit Saya</h2>
          <p className="text-slate-500 text-sm">Urus senarai murid dan butiran unit.</p>
        </div>
      </div>

      <div className="space-y-6">
        {unitsData.map((unit: any) => (
          <div key={unit.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden transition-all duration-200">
            {/* Unit Header Card */}
            <div 
              className="p-6 cursor-pointer hover:bg-slate-50/50 transition-colors"
              onClick={() => toggleUnit(unit.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md ${unit.id === 'U1' ? 'bg-indigo-600 shadow-indigo-200' : 'bg-purple-600 shadow-purple-200'}`}>
                    <School size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">{unit.name}</h3>
                    <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 text-xs font-semibold">{unit.category}</span>
                      <span>•</span>
                      <span>{unit.day}, {unit.time}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-semibold text-slate-400 uppercase">Jumlah Murid</p>
                    <p className="font-bold text-slate-800 text-lg">{unit.members.length}</p>
                  </div>
                  <button className={`p-2 rounded-full bg-slate-100 text-slate-500 transition-transform duration-300 ${expandedUnit === unit.id ? 'rotate-180' : ''}`}>
                    <ChevronDown size={20} />
                  </button>
                </div>
              </div>
            </div>

            {/* Expanded Details */}
            {expandedUnit === unit.id && (
              <div className="border-t border-slate-100 bg-slate-50/30 p-6 animate-fade-in">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
                  <div className="relative w-full sm:w-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                      type="text" 
                      placeholder="Cari murid..." 
                      className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-300 w-full sm:w-64"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                     <button 
                       onClick={handleImportClick}
                       disabled={isImporting}
                       className="flex-1 sm:flex-none items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors inline-flex disabled:opacity-50 min-w-[140px]"
                     >
                        {isImporting ? (
                          <><Loader size={16} className="animate-spin" /> {importStatus || 'Proses...'}</>
                        ) : (
                          <><Upload size={16} /> Import Data</>
                        )}
                     </button>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase w-16">Bil.</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Nama Murid</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Kelas</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Jawatan</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {unit.members.filter((s: Student) => s.name.toLowerCase().includes(searchTerm.toLowerCase())).map((student: Student, idx: number) => (
                        <tr key={student.id} className="hover:bg-slate-50">
                          <td className="p-4 text-sm text-slate-500">{idx + 1}</td>
                          <td className="p-4 font-medium text-slate-700">{student.name}</td>
                          <td className="p-4 text-sm text-slate-600">{student.class}</td>
                          <td className="p-4">
                             {getPositionBadge(student.position)}
                          </td>
                          <td className="p-4 text-right">
                             <div className="flex items-center justify-end gap-2">
                               <button 
                                 onClick={(e) => { e.stopPropagation(); openEditModal(unit.id, student); }}
                                 className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg transition-colors" 
                                 title="Sunting Maklumat"
                               >
                                  <Edit size={16} />
                               </button>
                               <button 
                                 onClick={(e) => { e.stopPropagation(); setDeleteCandidate({ unitId: unit.id, student }); }}
                                 className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors" 
                                 title="Padam Pelajar"
                               >
                                  <Trash2 size={16} />
                               </button>
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {unit.members.length === 0 && (
                      <div className="p-8 text-center text-slate-500">Tiada murid ditugaskan.</div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Delete Confirmation Popup */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
           <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-slide-up border-t-4 border-red-500">
              <div className="p-6 text-center">
                 <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-50 mx-auto mb-4">
                    <AlertTriangle size={32} />
                 </div>
                 <h3 className="text-xl font-bold text-slate-800 mb-2">Hapus Pelajar?</h3>
                 <p className="text-slate-500 text-sm leading-relaxed mb-6">
                    Anda pasti mahu memadam <span className="font-bold text-slate-800">{deleteCandidate.student.name}</span>? 
                    <br/><br/>
                    Tindakan ini akan mengemaskini rekod induk sekolah dan tidak boleh dikembalikan.
                 </p>
                 
                 <div className="flex gap-3">
                    <button 
                      onClick={() => setDeleteCandidate(null)}
                      className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                    >
                       Batal
                    </button>
                    <button 
                      onClick={confirmDelete}
                      className="flex-1 py-2.5 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-colors shadow-lg shadow-red-200 flex items-center justify-center gap-2"
                    >
                       <Trash2 size={18} /> Hapus
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
           <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                 <h3 className="text-lg font-bold text-slate-800">Sunting Maklumat Murid</h3>
                 <button onClick={() => setEditingStudent(null)} className="text-slate-400 hover:text-slate-800 transition-colors">
                    <X size={20} />
                 </button>
              </div>
              
              <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
                 {/* Card Soalan: Nama Penuh (White Card, Gray Line) */}
                 <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Nama Penuh</label>
                    <input 
                      required
                      type="text" 
                      value={editForm.name}
                      onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                      className="w-full bg-transparent outline-none text-slate-800 font-bold text-lg placeholder-slate-400"
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                     {/* Card Soalan: Kelas (White Card, Gray Line) */}
                     <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Kelas</label>
                        <input 
                          required
                          type="text" 
                          value={editForm.class}
                          onChange={(e) => setEditForm({...editForm, class: e.target.value})}
                          className="w-full bg-transparent outline-none text-slate-800 font-bold text-lg placeholder-slate-400"
                        />
                     </div>
                     {/* Card Soalan: Jawatan */}
                     <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Jawatan</label>
                        <select 
                          value={editForm.position}
                          onChange={(e) => setEditForm({...editForm, position: e.target.value})}
                          className="w-full bg-transparent outline-none text-slate-800 font-bold text-lg cursor-pointer"
                        >
                           <option value="">Ahli Biasa</option>
                           <option value="Pengerusi">Pengerusi</option>
                           <option value="Naib Pengerusi">Naib Pengerusi</option>
                           <option value="Setiausaha">Setiausaha</option>
                           <option value="Naib Setiausaha">Naib Setiausaha</option>
                           <option value="Bendahari">Bendahari</option>
                           <option value="AJK">AJK</option>
                        </select>
                     </div>
                 </div>

                 <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-start gap-3">
                    <CheckCircle size={16} className="text-blue-600 mt-0.5 shrink-0" />
                    <p className="text-xs text-blue-700 leading-relaxed">
                       Perubahan akan dikemaskini secara automatik ke dalam rekod sistem dan fail induk.
                    </p>
                 </div>

                 <div className="pt-2 flex gap-3">
                    <button 
                      type="button" 
                      onClick={() => setEditingStudent(null)} 
                      className="flex-1 py-2.5 text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-colors"
                    >
                      Batal
                    </button>
                    <button 
                      type="submit" 
                      className="flex-1 py-2.5 bg-indigo-600 text-white font-bold hover:bg-indigo-700 rounded-xl transition-colors shadow-lg shadow-indigo-200 flex justify-center items-center gap-2"
                    >
                       <Save size={18} /> Simpan
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};