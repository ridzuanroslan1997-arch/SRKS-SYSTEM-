import React, { useState, useRef } from 'react';
import { Calendar, Clock, MapPin, Plus, Filter, Search, ChevronRight, X, Send, Eye } from 'lucide-react';
import { Activity } from '../types';
import { useData } from '../context/DataContext';

export const Activities = () => {
  const { activities, addActivity } = useData(); // Consume Global Data
  const [activeTab, setActiveTab] = useState<'Upcoming' | 'Past' | 'Draft'>('Upcoming');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewActivity, setViewActivity] = useState<Activity | null>(null); // State for viewing details
  const dateInputRef = useRef<HTMLInputElement>(null);
  
  // Form State
  const [newActivity, setNewActivity] = useState({ title: '', date: '', time: '14:00', location: '' });

  // Helper to convert "14:00" to "2:00 PM" for display
  const formatTo12Hour = (time24: string) => {
    if (!time24) return '';
    const [h, m] = time24.split(':');
    let hour = parseInt(h);
    const meridiem = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${m} ${meridiem}`;
  };

  // Helper to parse 24h string to 12h parts for the picker logic
  const parseTime = (timeStr: string) => {
    if (!timeStr) return { hour: '02', minute: '00', meridiem: 'PM' };
    const [h, m] = timeStr.split(':');
    let hour = parseInt(h);
    const meridiem = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return { hour: String(hour).padStart(2, '0'), minute: m || '00', meridiem };
  };

  // Helper to update state based on 12h parts
  const updateTime = (part: 'hour' | 'minute' | 'meridiem', value: string) => {
      const current = parseTime(newActivity.time);
      const updated = { ...current, [part]: value };
      
      let h = parseInt(updated.hour);
      if (updated.meridiem === 'PM' && h < 12) h += 12;
      if (updated.meridiem === 'AM' && h === 12) h = 0;
      
      const timeStr = `${String(h).padStart(2, '0')}:${updated.minute}`;
      setNewActivity({ ...newActivity, time: timeStr });
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const created: Activity = {
        id: Date.now().toString(),
        unitId: 'U1',
        title: newActivity.title,
        date: newActivity.date,
        time: newActivity.time,
        location: newActivity.location,
        // Added missing category property
        category: 'Aktiviti Unit',
        status: 'Scheduled', // Assuming auto-approve for demo or 'Draft'
        attendanceStatus: 'Not Started',
        attendanceRate: 0
    };
    
    // Add to global state
    addActivity(created);
    
    setActiveTab('Upcoming');
    setIsModalOpen(false);
    setNewActivity({ title: '', date: '', time: '14:00', location: '' });
    alert('Permohonan aktiviti berjaya dihantar!');
  };

  const filteredActivities = activities.filter(a => {
      if (activeTab === 'Upcoming') return a.status === 'Scheduled';
      if (activeTab === 'Past') return a.status === 'Completed' || a.status === 'Submitted';
      return a.status === 'Draft';
  });

  const safeShowPicker = (ref: React.RefObject<HTMLInputElement>) => {
    try {
      // Check if showPicker exists (modern browsers)
      if (ref.current && typeof ref.current.showPicker === 'function') {
        ref.current.showPicker();
      } else {
        ref.current?.focus();
      }
    } catch (error) {
      // If blocked (e.g., cross-origin iframe), silently fail and just focus the input
      console.log('Picker trigger blocked by environment, focusing input instead.');
      ref.current?.focus();
    }
  };

  const timeParts = parseTime(newActivity.time);

  return (
    <div className="space-y-6 animate-fade-in relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Aktiviti</h2>
          <p className="text-slate-500 text-sm">Urus aktiviti unit anda</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors flex items-center gap-2"
        >
           <Plus size={18} /> Mohon Aktiviti
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 min-h-[600px] flex flex-col">
        {/* Tabs */}
        <div className="flex items-center gap-6 px-6 border-b border-slate-100">
            {[
                { id: 'Upcoming', label: 'Akan Datang' },
                { id: 'Past', label: 'Lepas' },
                { id: 'Draft', label: 'Draf' }
            ].map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-4 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === tab.id 
                        ? 'text-indigo-600 border-indigo-600' 
                        : 'text-slate-500 border-transparent hover:text-slate-700'
                    }`}
                >
                    {tab.label}
                </button>
            ))}
        </div>

        {/* Toolbar */}
        <div className="p-4 flex items-center justify-between bg-slate-50/50">
             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input type="text" placeholder="Cari..." className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-300 w-64" />
             </div>
             <button className="flex items-center gap-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 px-3 py-2 rounded-lg hover:bg-slate-50">
                <Filter size={16} /> Tapis
             </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {filteredActivities.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-slate-400">
                    <Calendar size={48} className="mb-4 opacity-20" />
                    <p>Tiada aktiviti {activeTab === 'Upcoming' ? 'akan datang' : activeTab === 'Past' ? 'lepas' : 'draf'} dijumpai.</p>
                </div>
            ) : (
                filteredActivities.map(act => (
                    <div 
                        key={act.id} 
                        onClick={() => setViewActivity(act)}
                        className="group bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition-all flex items-center justify-between cursor-pointer"
                    >
                        <div className="flex gap-4">
                            <div className="w-14 h-14 bg-indigo-50 rounded-lg flex flex-col items-center justify-center text-indigo-700 border border-indigo-100">
                                <span className="text-xs font-bold uppercase">{new Date(act.date).toLocaleString('ms-MY', { month: 'short' })}</span>
                                <span className="text-xl font-bold">{new Date(act.date).getDate()}</span>
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800 text-lg">{act.title}</h4>
                                <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                                    <span className="flex items-center gap-1"><Clock size={14}/> {formatTo12Hour(act.time)}</span>
                                    <span className="flex items-center gap-1"><MapPin size={14}/> {act.location}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                             {act.attendanceStatus !== 'Not Started' && (
                                <div className="text-right hidden sm:block">
                                    <span className="text-xs font-semibold text-slate-400 uppercase">Kehadiran</span>
                                    <div className="font-bold text-slate-700">{act.attendanceRate}%</div>
                                </div>
                             )}
                             <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors">
                                 <ChevronRight size={20} />
                             </button>
                        </div>
                    </div>
                ))
            )}
        </div>
      </div>

      {/* View Activity Details Modal */}
      {viewActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-start">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 leading-tight">{viewActivity.title}</h3>
                        <span className={`inline-flex mt-2 px-2.5 py-0.5 rounded-md text-xs font-bold border ${
                             viewActivity.status === 'Scheduled' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                             viewActivity.status === 'Completed' ? 'bg-green-50 text-green-700 border-green-100' :
                             'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                            {viewActivity.status === 'Scheduled' ? 'Dijadualkan' : viewActivity.status === 'Completed' ? 'Selesai' : 'Draf'}
                        </span>
                    </div>
                    <button onClick={() => setViewActivity(null)} className="text-slate-400 hover:text-slate-800 transition-colors p-1 bg-white rounded-full border border-slate-200 shadow-sm">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-6 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white border border-slate-200 rounded-xl p-4">
                            <span className="block text-xs font-bold text-slate-400 uppercase mb-1 flex items-center gap-1"><Calendar size={12}/> Tarikh</span>
                            <span className="font-bold text-slate-800 text-lg">{new Date(viewActivity.date).toLocaleDateString('ms-MY', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-xl p-4">
                            <span className="block text-xs font-bold text-slate-400 uppercase mb-1 flex items-center gap-1"><Clock size={12}/> Masa</span>
                            <span className="font-bold text-slate-800 text-lg">{formatTo12Hour(viewActivity.time)}</span>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-4">
                        <span className="block text-xs font-bold text-slate-400 uppercase mb-1 flex items-center gap-1"><MapPin size={12}/> Lokasi</span>
                        <span className="font-bold text-slate-800">{viewActivity.location}</span>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                         <h4 className="font-bold text-slate-700 text-sm mb-3">Status Kehadiran</h4>
                         {viewActivity.attendanceStatus === 'Not Started' ? (
                            <div className="flex items-center gap-2 text-slate-500 text-sm italic">
                                <Clock size={16} /> Belum direkodkan
                            </div>
                         ) : (
                            <div>
                                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                                    <span>Kadar Kehadiran</span>
                                    <span>{viewActivity.attendanceRate}%</span>
                                </div>
                                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div className="h-full bg-green-500 rounded-full" style={{width: `${viewActivity.attendanceRate}%`}}></div>
                                </div>
                            </div>
                         )}
                    </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                    <button onClick={() => setViewActivity(null)} className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-100 transition-colors">
                        Tutup
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
           <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6 m-4 border-2 border-slate-100 animate-slide-up">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-xl font-bold text-slate-800">Permohonan Aktiviti Baru</h3>
                 <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-800 transition-colors">
                    <X size={24} />
                 </button>
              </div>
              
              <form onSubmit={handleSubmitRequest} className="space-y-4">
                 
                 {/* Card 1: Tajuk */}
                 <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm hover:shadow-md transition-all">
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-2 tracking-wide">Tajuk Aktiviti</label>
                    <input 
                      required 
                      type="text" 
                      className="w-full bg-transparent outline-none text-black font-semibold text-lg placeholder-slate-400" 
                      placeholder="cth: Latihan Kawad Kaki"
                      value={newActivity.title}
                      onChange={e => setNewActivity({...newActivity, title: e.target.value})}
                    />
                 </div>

                 {/* Card Group: Tarikh & Masa */}
                 <div className="grid grid-cols-2 gap-4">
                    {/* Date Input */}
                    <div 
                        onClick={() => safeShowPicker(dateInputRef)}
                        className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                    >
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-2 tracking-wide flex items-center gap-2">
                           <Calendar size={14} className="text-slate-500" /> Tarikh
                        </label>
                        <input 
                          ref={dateInputRef}
                          required 
                          type="date" 
                          // Stop propagation to prevent double trigger, but rely on native browser behavior for click
                          onClick={(e) => e.stopPropagation()}
                          className="w-full bg-transparent outline-none text-black font-semibold text-base placeholder-slate-400 cursor-pointer"
                          value={newActivity.date}
                          onChange={e => setNewActivity({...newActivity, date: e.target.value})}
                        />
                    </div>

                    {/* Custom Time Input (AM/PM) */}
                    <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-2 tracking-wide flex items-center gap-2">
                            <Clock size={14} className="text-slate-500" /> Masa
                        </label>
                        <div className="flex items-center gap-1">
                           {/* Hour */}
                           <select 
                             className="bg-transparent text-xl font-bold text-slate-800 outline-none border-b-2 border-transparent focus:border-indigo-600 transition-colors cursor-pointer text-center w-12 appearance-none p-0"
                             value={timeParts.hour}
                             onChange={(e) => updateTime('hour', e.target.value)}
                           >
                             {Array.from({length: 12}, (_, i) => i + 1).map(h => {
                               const val = String(h).padStart(2, '0');
                               return <option key={val} value={val}>{val}</option>
                             })}
                           </select>
                           <span className="text-slate-400 font-bold text-xl pb-1">:</span>
                           {/* Minute */}
                           <select 
                             className="bg-transparent text-xl font-bold text-slate-800 outline-none border-b-2 border-transparent focus:border-indigo-600 transition-colors cursor-pointer text-center w-12 appearance-none p-0"
                             value={timeParts.minute}
                             onChange={(e) => updateTime('minute', e.target.value)}
                           >
                             {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map(m => {
                               const val = String(m).padStart(2, '0');
                               return <option key={val} value={val}>{val}</option>
                             })}
                           </select>
                           
                           {/* AM/PM Toggle */}
                           <div className="flex bg-slate-100 rounded-lg p-1 ml-3">
                              <button
                                type="button"
                                onClick={() => updateTime('meridiem', 'AM')}
                                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${timeParts.meridiem === 'AM' ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
                              >
                                AM
                              </button>
                              <button
                                type="button"
                                onClick={() => updateTime('meridiem', 'PM')}
                                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${timeParts.meridiem === 'PM' ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
                              >
                                PM
                              </button>
                           </div>
                        </div>
                    </div>
                 </div>

                 {/* Card 3: Lokasi */}
                 <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm hover:shadow-md transition-all">
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-2 tracking-wide flex items-center gap-2">
                        <MapPin size={14} className="text-slate-500" /> Lokasi
                    </label>
                    <input 
                      required 
                      type="text" 
                      className="w-full bg-transparent outline-none text-black font-semibold text-lg placeholder-slate-400" 
                      placeholder="cth: Padang Sekolah"
                      value={newActivity.location}
                      onChange={e => setNewActivity({...newActivity, location: e.target.value})}
                    />
                 </div>

                 <div className="pt-4 flex gap-3">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-colors">Batal</button>
                    <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-bold hover:bg-indigo-700 rounded-xl transition-colors shadow-lg shadow-indigo-200 flex justify-center items-center gap-2">
                       <Send size={18} /> Hantar Permohonan
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};