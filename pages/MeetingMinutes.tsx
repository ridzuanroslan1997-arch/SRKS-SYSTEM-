import React, { useState } from 'react';
import { Save, FileText, Plus, Trash2 } from 'lucide-react';

export const MeetingMinutes = () => {
  const [activeSection, setActiveSection] = useState('agenda');
  const [minutes, setMinutes] = useState({
    agenda: '',
    decisions: [{ id: 1, text: 'The annual camp will be held at Semenyih Eco Venture.' }],
    actionItems: [{ id: 1, task: 'Collect camp fees', pic: 'Cikgu Sarah', deadline: '2023-11-01' }]
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
         <div>
            <h2 className="text-2xl font-bold text-slate-800">Meeting Minutes</h2>
            <p className="text-slate-500">Drafting minutes for: <span className="font-semibold text-slate-700">AJK Meeting #4</span></p>
         </div>
         <div className="flex gap-3">
            <button className="px-4 py-2 text-slate-600 bg-white border border-slate-200 rounded-xl font-medium hover:bg-slate-50">Save Draft</button>
            <button className="px-4 py-2 text-white bg-indigo-600 rounded-xl font-medium shadow-md shadow-indigo-200 hover:bg-indigo-700">Submit for Approval</button>
         </div>
      </div>

      <div className="flex gap-6 items-start">
        {/* Sidebar Navigation for Minutes */}
        <div className="w-64 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden sticky top-24">
           <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-700 text-sm">Sections</div>
           <nav className="p-2 space-y-1">
             {['Attendance', 'Agenda', 'Discussion', 'Action Items', 'Conclusion'].map((sec) => (
               <button 
                 key={sec}
                 onClick={() => setActiveSection(sec.toLowerCase().replace(' ', ''))}
                 className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeSection === sec.toLowerCase().replace(' ', '') 
                    ? 'bg-indigo-50 text-indigo-700' 
                    : 'text-slate-600 hover:bg-slate-50'
                 }`}
               >
                 {sec}
               </button>
             ))}
           </nav>
        </div>

        {/* Editor Area */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-100 min-h-[500px] p-8">
           {activeSection === 'agenda' && (
             <div className="space-y-4 animate-fade-in">
                <h3 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">Meeting Agenda</h3>
                <textarea 
                  className="w-full h-64 p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50/50 transition-all resize-none text-slate-700"
                  placeholder="1. Perlantikan AJK..."
                  defaultValue="1. Chairperson Address
2. Confirmation of previous minutes
3. Financial Report
4. Planning for Annual Camp
5. Other matters"
                />
             </div>
           )}

           {activeSection === 'actionitems' && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">Action Items</h3>
                <div className="space-y-3">
                   {minutes.actionItems.map((item) => (
                      <div key={item.id} className="flex gap-3 items-start p-4 bg-slate-50 rounded-xl border border-slate-100 group">
                         <div className="flex-1 grid grid-cols-12 gap-4">
                            <div className="col-span-6">
                               <label className="text-xs font-bold text-slate-400 uppercase">Task</label>
                               <input type="text" defaultValue={item.task} className="w-full bg-transparent border-b border-transparent focus:border-indigo-300 outline-none font-medium text-slate-700" />
                            </div>
                            <div className="col-span-3">
                               <label className="text-xs font-bold text-slate-400 uppercase">Person In Charge</label>
                               <input type="text" defaultValue={item.pic} className="w-full bg-transparent border-b border-transparent focus:border-indigo-300 outline-none text-slate-600" />
                            </div>
                            <div className="col-span-3">
                               <label className="text-xs font-bold text-slate-400 uppercase">Due Date</label>
                               <input type="date" defaultValue={item.deadline} className="w-full bg-transparent border-b border-transparent focus:border-indigo-300 outline-none text-slate-600" />
                            </div>
                         </div>
                         <button className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 size={18} />
                         </button>
                      </div>
                   ))}
                   <button className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-500 font-medium hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2">
                      <Plus size={18} /> Add Action Item
                   </button>
                </div>
              </div>
           )}
           
           {(activeSection !== 'agenda' && activeSection !== 'actionitems') && (
              <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                 <FileText size={48} className="mb-4 opacity-50" />
                 <p>Section editor for {activeSection} would go here.</p>
              </div>
           )}
        </div>
      </div>
    </div>
  );
};
