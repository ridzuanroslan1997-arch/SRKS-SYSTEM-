
import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, MapPin, 
  Clock, MoreVertical, X, Save, Edit, Trash2, Download
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { SchoolEvent } from '../types';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const PKTakwim = () => {
  const { events, addEvent, updateEvent, deleteEvent } = useData();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [viewEvent, setViewEvent] = useState<SchoolEvent | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<SchoolEvent | null>(null);
  
  // Form State
  const [newEvent, setNewEvent] = useState<Partial<SchoolEvent>>({
    title: '', date: '', time: '14:00', type: 'Sekolah', location: '', description: ''
  });

  // --- CALENDAR LOGIC ---
  const monthNames = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
  const dayNames = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handlePrev = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setDate(newDate.getDate() - 7);
    }
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else {
      newDate.setDate(newDate.getDate() + 7);
    }
    setCurrentDate(newDate);
  };

  const generateMonthGrid = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const startDay = getFirstDayOfMonth(year, month);
    
    const days = [];
    for (let i = 0; i < startDay; i++) days.push({ day: null, dateStr: '' });
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      days.push({ day: i, dateStr });
    }
    while (days.length < 35) days.push({ day: null, dateStr: '' });
    return days;
  };

  const generateWeekGrid = () => {
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day; 
    startOfWeek.setDate(diff);

    const days = [];
    for (let i = 0; i < 7; i++) {
       const d = new Date(startOfWeek);
       d.setDate(startOfWeek.getDate() + i);
       const year = d.getFullYear();
       const month = String(d.getMonth() + 1).padStart(2, '0');
       const dayNum = String(d.getDate()).padStart(2, '0');
       const dateStr = `${year}-${month}-${dayNum}`;
       
       days.push({ day: d.getDate(), dayName: dayNames[d.getDay()], dateStr, fullDate: d });
    }
    return days;
  };

  // --- ACTIONS (CRUD) ---
  
  const handleOpenCreate = () => {
    setIsEditMode(false);
    setNewEvent({ title: '', date: new Date().toISOString().split('T')[0], time: '14:00', type: 'Sekolah', location: '', description: '' });
    setIsModalOpen(true);
  };

  const handleEditEvent = (event: SchoolEvent) => {
    setNewEvent({ ...event });
    setIsEditMode(true);
    setViewEvent(null);
    setIsModalOpen(true);
  };

  const handleDeleteTrigger = (event: SchoolEvent) => {
    setDeleteCandidate(event);
    setViewEvent(null);
  };

  const handleConfirmDelete = () => {
    if (deleteCandidate) {
      deleteEvent(deleteCandidate.id);
      setDeleteCandidate(null);
    }
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (newEvent.title && newEvent.date) {
      if (isEditMode && newEvent.id) {
        updateEvent(newEvent.id, newEvent);
      } else {
        addEvent({
          id: `EV-${Date.now()}`,
          title: newEvent.title!,
          date: newEvent.date!,
          time: newEvent.time || '08:00',
          type: newEvent.type as any || 'Sekolah',
          location: newEvent.location || 'Sekolah',
          description: newEvent.description || 'Acara ditambah oleh PK Kokurikulum.'
        });
      }
      setIsModalOpen(false);
      setNewEvent({ title: '', date: '', time: '14:00', type: 'Sekolah', location: '', description: '' });
      setIsEditMode(false);
    }
  };

  // --- PDF DOWNLOAD ---
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("TAKWIM KOKURIKULUM SEKOLAH", pageWidth / 2, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text(`Sesi 2026/2027`, pageWidth / 2, 27, { align: "center" });
    
    const sortedEvents = [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const tableRows = sortedEvents.map((ev, i) => [
        i + 1,
        ev.date,
        ev.time,
        ev.title,
        ev.type.toUpperCase(),
        ev.location || '-'
    ]);

    autoTable(doc, {
        startY: 35,
        head: [['Bil', 'Tarikh', 'Masa', 'Acara', 'Kategori', 'Tempat']],
        body: tableRows,
        theme: 'grid',
        headStyles: { fillColor: [79, 70, 229] }
    });

    doc.save("Takwim_Sekolah_SRKS.pdf");
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'Sekolah': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case 'Sukan': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Kelab': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Uniform': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const headerTitle = viewMode === 'month' 
    ? `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`
    : `Minggu ${Math.ceil(currentDate.getDate() / 7)} - ${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

  return (
    <div className="space-y-6 animate-fade-in relative pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Takwim Kokurikulum</h2>
          <p className="text-slate-500 text-sm">Jadual induk aktiviti kokurikulum peringkat sekolah (Admin View).</p>
        </div>
        <div className="flex items-center gap-3">
            <button 
                onClick={handleDownloadPDF}
                className="bg-white border border-slate-200 text-slate-700 px-5 py-2.5 rounded-xl font-bold hover:bg-slate-50 transition-all flex items-center gap-2 text-sm"
            >
                <Download size={18} /> PDF
            </button>
            <button 
                onClick={handleOpenCreate}
                className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center gap-2 text-sm"
            >
                <Plus size={18} /> Acara Baru
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Calendar Area */}
        <div className="lg:col-span-3">
           <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden min-h-[650px] flex flex-col">
              
              {/* Calendar Toolbar */}
              <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-white">
                 <div className="flex items-center gap-6">
                    <h3 className="text-2xl font-black text-slate-800 w-64 tracking-tight">{headerTitle}</h3>
                    <div className="flex gap-2">
                       <button onClick={handlePrev} className="w-10 h-10 flex items-center justify-center rounded-full border border-slate-200 text-slate-900 hover:bg-slate-100 transition-colors shadow-sm">
                          <ChevronLeft size={20} strokeWidth={2.5}/>
                       </button>
                       <button onClick={handleNext} className="w-10 h-10 flex items-center justify-center rounded-full border border-slate-200 text-slate-900 hover:bg-slate-100 transition-colors shadow-sm">
                          <ChevronRight size={20} strokeWidth={2.5}/>
                       </button>
                    </div>
                 </div>
                 <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                    <button 
                      onClick={() => setViewMode('month')}
                      className={`px-6 py-2 text-xs font-bold rounded-lg transition-all ${viewMode === 'month' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      BULAN
                    </button>
                    <button 
                      onClick={() => setViewMode('week')}
                      className={`px-6 py-2 text-xs font-bold rounded-lg transition-all ${viewMode === 'week' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      MINGGU
                    </button>
                 </div>
              </div>
              
              {/* Calendar Grid Body */}
              <div className="flex-1 bg-slate-50/20">
                 {viewMode === 'month' ? (
                   <>
                     {/* Month Header */}
                     <div className="grid grid-cols-7 border-b border-slate-100 bg-white">
                        {dayNames.map(day => (
                          <div key={day} className="p-4 text-center text-[11px] font-black text-slate-400 uppercase tracking-widest">{day}</div>
                        ))}
                     </div>
                     {/* Month Cells */}
                     <div className="grid grid-cols-7 h-full auto-rows-fr bg-slate-100 gap-px border-b border-slate-200">
                        {generateMonthGrid().map((cell, i) => {
                           const dayEvents = events.filter(e => e.date === cell.dateStr);
                           return (
                             <div key={i} className={`bg-white p-2 min-h-[120px] hover:bg-slate-50 transition-colors relative flex flex-col gap-1.5 ${!cell.day ? 'bg-slate-50/50' : ''}`}>
                                {cell.day && (
                                  <span className={`text-xs font-bold w-7 h-7 flex items-center justify-center rounded-full ${
                                     cell.dateStr === new Date().toISOString().split('T')[0] ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500'
                                  }`}>
                                     {cell.day}
                                  </span>
                                )}
                                
                                {dayEvents.map(ev => (
                                   <div 
                                      key={ev.id} 
                                      onClick={() => setViewEvent(ev)}
                                      className={`px-2 py-1.5 rounded-md border-l-[3px] text-[10px] font-bold truncate cursor-pointer hover:opacity-80 transition-all shadow-sm ${getEventColor(ev.type)}`}
                                   >
                                      {ev.time} {ev.title}
                                   </div>
                                ))}
                             </div>
                           )
                        })}
                     </div>
                   </>
                 ) : (
                   /* WEEK VIEW */
                   <div className="grid grid-cols-7 h-full divide-x divide-slate-200 bg-white">
                      {generateWeekGrid().map((day, i) => {
                         const dayEvents = events.filter(e => e.date === day.dateStr);
                         const isToday = day.dateStr === new Date().toISOString().split('T')[0];
                         
                         return (
                           <div key={i} className={`flex flex-col h-full group transition-colors hover:bg-slate-50/50 ${isToday ? 'bg-indigo-50/10' : ''}`}>
                              <div className={`p-4 text-center border-b border-slate-100 ${isToday ? 'bg-indigo-50' : 'bg-white'}`}>
                                 <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isToday ? 'text-indigo-600' : 'text-slate-400'}`}>{day.dayName}</p>
                                 <div className={`w-10 h-10 rounded-2xl flex items-center justify-center mx-auto text-lg font-bold shadow-sm ${isToday ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-700'}`}>
                                    {day.day}
                                 </div>
                              </div>
                              <div className="flex-1 p-3 space-y-3 bg-slate-50/20">
                                 {dayEvents.map(ev => (
                                    <div 
                                      key={ev.id} 
                                      onClick={() => setViewEvent(ev)}
                                      className={`p-3 rounded-xl border shadow-sm cursor-pointer hover:-translate-y-1 transition-transform ${getEventColor(ev.type)}`}
                                    >
                                       <div className="flex justify-between items-start mb-1">
                                          <span className="text-[9px] font-black opacity-60 uppercase">{ev.type}</span>
                                          <span className="text-[9px] font-bold opacity-80 bg-white/50 px-1.5 rounded">{ev.time}</span>
                                       </div>
                                       <p className="text-xs font-bold leading-tight line-clamp-2 mb-2">{ev.title}</p>
                                       <div className="flex items-center gap-1 text-[9px] font-medium opacity-70">
                                          <MapPin size={10} /> {ev.location}
                                       </div>
                                    </div>
                                 ))}
                              </div>
                           </div>
                         )
                      })}
                   </div>
                 )}
              </div>
           </div>
        </div>

        {/* Sidebar Event List */}
        <div className="space-y-6">
           <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-full flex flex-col">
              <div className="flex items-center justify-between mb-6">
                 <h3 className="font-bold text-slate-800">Senarai Acara</h3>
              </div>
              <div className="space-y-4 flex-1 overflow-y-auto max-h-[600px] pr-2">
                 {events.sort((a,b) => a.date.localeCompare(b.date)).map(e => (
                   <div 
                      key={e.id} 
                      onClick={() => setViewEvent(e)} 
                      className="p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-300 hover:shadow-md hover:bg-white transition-all cursor-pointer group"
                   >
                      <div className="flex justify-between items-start mb-2">
                         <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase border ${getEventColor(e.type)}`}>
                            {e.type}
                         </span>
                         <MoreVertical size={14} className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-800 mb-2">{e.title}</h4>
                      <div className="space-y-1.5">
                         <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                            <CalendarIcon size={12} className="text-indigo-400" /> {new Date(e.date).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric'})}
                         </div>
                         <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                            <Clock size={12} className="text-indigo-400" /> {e.time}
                         </div>
                         <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                            <MapPin size={12} className="text-indigo-400" /> {e.location}
                         </div>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>

      {/* --- MODAL BUTIRAN ACARA (POP UP) --- */}
      {viewEvent && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
           <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden animate-slide-up border border-slate-100">
              <div className="relative h-32 bg-slate-900 flex items-center justify-center overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mt-10 -mr-10 blur-2xl"></div>
                 <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-500/20 rounded-full -mb-10 -ml-10 blur-2xl"></div>
                 <div className="relative z-10 flex flex-col items-center">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-2 border ${getEventColor(viewEvent.type)}`}>
                       {viewEvent.type}
                    </span>
                    <h3 className="text-white font-black text-xl text-center px-6 leading-tight">{viewEvent.title}</h3>
                 </div>
                 <button 
                   onClick={() => setViewEvent(null)}
                   className="absolute top-4 right-4 p-2 bg-white/10 text-white hover:bg-white/20 rounded-full transition-colors backdrop-blur-sm"
                 >
                    <X size={20} />
                 </button>
              </div>
              
              <div className="p-8 space-y-6">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tarikh</p>
                       <div className="flex items-center gap-2 font-bold text-slate-700 text-sm">
                          <CalendarIcon size={16} className="text-indigo-500"/> {viewEvent.date}
                       </div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Masa</p>
                       <div className="flex items-center gap-2 font-bold text-slate-700 text-sm">
                          <Clock size={16} className="text-indigo-500"/> {viewEvent.time}
                       </div>
                    </div>
                 </div>

                 <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Lokasi</p>
                    <div className="flex items-center gap-2 font-bold text-slate-800">
                       <MapPin size={18} className="text-red-500"/> {viewEvent.location}
                    </div>
                 </div>

                 <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Catatan / Deskripsi</p>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium">
                       {viewEvent.description || 'Tiada catatan tambahan untuk acara ini.'}
                    </p>
                 </div>

                 <div className="flex gap-3 pt-4 border-t border-slate-50">
                    <button 
                      onClick={() => handleEditEvent(viewEvent)}
                      className="flex-1 py-3 bg-indigo-50 text-indigo-700 font-bold rounded-xl hover:bg-indigo-100 transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2"
                    >
                       <Edit size={16} /> Sunting
                    </button>
                    <button 
                      onClick={() => handleDeleteTrigger(viewEvent)}
                      className="flex-1 py-3 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2"
                    >
                       <Trash2 size={16} /> Padam
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* --- MODAL ACARA BARU / EDIT (CREATE/UPDATE) --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in">
           <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up">
              <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg"><CalendarIcon size={24} /></div>
                    <div>
                       <h3 className="text-xl font-bold text-slate-800">{isEditMode ? 'Sunting Acara' : 'Tambah Acara'}</h3>
                       <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Takwim Sekolah</p>
                    </div>
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400"><X size={24} /></button>
              </div>
              
              <form onSubmit={handleSaveEvent} className="p-8 space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nama Acara</label>
                    <input 
                      required 
                      type="text" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 font-bold text-slate-800" 
                      placeholder="cth: Latihan Rumah Sukan"
                      value={newEvent.title}
                      onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kategori</label>
                       <select 
                         className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-bold text-slate-800"
                         value={newEvent.type}
                         onChange={e => setNewEvent({...newEvent, type: e.target.value as any})}
                       >
                          <option value="Sekolah">Sekolah</option>
                          <option value="Uniform">Uniform</option>
                          <option value="Kelab">Kelab</option>
                          <option value="Sukan">Sukan</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tempat</label>
                       <input 
                         required
                         type="text" 
                         className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-bold text-slate-800" 
                         placeholder="cth: Padang A"
                         value={newEvent.location}
                         onChange={e => setNewEvent({...newEvent, location: e.target.value})}
                       />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tarikh</label>
                       <input 
                         required
                         type="date" 
                         className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-bold text-slate-800"
                         value={newEvent.date}
                         onChange={e => setNewEvent({...newEvent, date: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Masa</label>
                       <input 
                         required
                         type="time" 
                         className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-bold text-slate-800"
                         value={newEvent.time}
                         onChange={e => setNewEvent({...newEvent, time: e.target.value})}
                       />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Catatan</label>
                    <textarea 
                      rows={3}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 font-bold text-slate-800 resize-none" 
                      placeholder="Maklumat tambahan..."
                      value={newEvent.description}
                      onChange={e => setNewEvent({...newEvent, description: e.target.value})}
                    />
                 </div>

                 <div className="pt-4 flex gap-4">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest">Batal</button>
                    <button type="submit" className="flex-[2] py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2">
                       <Save size={18} /> {isEditMode ? 'Kemaskini Acara' : 'Simpan Acara'}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/90 backdrop-blur-md p-4 animate-fade-in">
           <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up">
              <div className="p-8 text-center">
                 <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                    <Trash2 size={40} />
                 </div>
                 <h3 className="text-2xl font-bold text-slate-800 mb-2">Hapus Acara?</h3>
                 <p className="text-slate-500 text-sm leading-relaxed mb-8 px-4">
                    Adakah anda pasti mahu memadam acara <br/>
                    <span className="font-bold text-slate-800 italic">"{deleteCandidate.title}"</span>? <br/><br/>
                    Tindakan ini tidak boleh dikembalikan.
                 </p>
                 
                 <div className="flex gap-4">
                    <button 
                      onClick={() => setDeleteCandidate(null)}
                      className="flex-1 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest"
                    >
                       Batal
                    </button>
                    <button 
                      onClick={handleConfirmDelete}
                      className="flex-1 py-4 bg-red-600 text-white font-bold rounded-2xl shadow-xl shadow-red-100 hover:bg-red-700 transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
                    >
                       Ya, Padam
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
