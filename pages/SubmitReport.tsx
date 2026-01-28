import React, { useState } from 'react';
import { Send, CheckCircle, Clock, FileText, Search, Loader, AlertCircle, ChevronRight, UserCheck } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Report } from '../types';

export const SubmitReport = () => {
  const { reports, updateReport } = useData();
  const [activeTab, setActiveTab] = useState<'pending' | 'submitted'>('pending');
  const [isSubmitting, setIsSubmitting] = useState<string | null>(null);

  // Filter reports
  const pendingReports = reports.filter(r => r.status === 'Ready');
  const submittedReports = reports.filter(r => r.status === 'Submitted');

  const handleSendToSecretary = async (reportId: string) => {
    setIsSubmitting(reportId);
    
    // Simulate API call to "send" the report
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    updateReport(reportId, { status: 'Submitted' });
    
    setIsSubmitting(null);
    alert('Laporan berjaya dihantar kepada Setiausaha Kokurikulum!');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Hantar Laporan</h2>
          <p className="text-slate-500 text-sm">Hantar laporan rasmi unit anda kepada Setiausaha Kokurikulum untuk semakan.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col min-h-[500px]">
        {/* Tabs */}
        <div className="flex items-center gap-6 px-6 border-b border-slate-100">
          <button
            onClick={() => setActiveTab('pending')}
            className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'pending' 
                ? 'text-indigo-600 border-indigo-600' 
                : 'text-slate-500 border-transparent hover:text-slate-700'
            }`}
          >
            Laporan Sedia Dihantar
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'pending' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
              {pendingReports.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('submitted')}
            className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'submitted' 
                ? 'text-indigo-600 border-indigo-600' 
                : 'text-slate-500 border-transparent hover:text-slate-700'
            }`}
          >
            Sejarah Penghantaran
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'submitted' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
              {submittedReports.length}
            </span>
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6">
          {activeTab === 'pending' ? (
            <div className="space-y-4">
              {pendingReports.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <FileText size={48} className="mb-4 opacity-20" />
                  <p className="font-medium text-sm">Tiada laporan sedia untuk dihantar.</p>
                  <p className="text-xs mt-1">Sila jana laporan terlebih dahulu di menu Laporan.</p>
                </div>
              ) : (
                pendingReports.map(report => (
                  <div key={report.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-indigo-300 hover:shadow-md transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                        <FileText size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800">{report.title}</h4>
                        <p className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                          <Clock size={12} /> Dijana pada: {report.generatedDate}
                          <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{report.type}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                       <div className="hidden lg:block text-right mr-4 border-r border-slate-200 pr-4">
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Destinasi</p>
                          <p className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                            <UserCheck size={12} /> Setiausaha Kokurikulum
                          </p>
                       </div>
                       <button 
                         onClick={() => handleSendToSecretary(report.id)}
                         disabled={isSubmitting === report.id}
                         className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-70 transform active:scale-95"
                       >
                         {isSubmitting === report.id ? (
                           <>
                             <Loader size={16} className="animate-spin" />
                             <span>Menghantar...</span>
                           </>
                         ) : (
                           <>
                             <Send size={16} />
                             <span>Hantar Sekarang</span>
                           </>
                         )}
                       </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {submittedReports.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                  <Clock size={48} className="mb-4 opacity-20" />
                  <p className="font-medium text-sm">Tiada rekod penghantaran lagi.</p>
                </div>
              ) : (
                <div className="overflow-hidden border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Maklumat Laporan</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Tarikh Hantar</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Status Penerimaan</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {submittedReports.map(report => (
                        <tr key={report.id} className="hover:bg-slate-50">
                          <td className="p-4">
                             <div className="font-bold text-slate-700 text-sm">{report.title}</div>
                             <div className="text-[10px] text-slate-400 mt-1">{report.type}</div>
                          </td>
                          <td className="p-4 text-sm text-slate-600">{report.generatedDate}</td>
                          <td className="p-4">
                             <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-100">
                                <CheckCircle size={12} /> Berjaya Dihantar
                             </span>
                          </td>
                          <td className="p-4 text-right">
                             <button className="text-slate-400 hover:text-indigo-600 p-2">
                                <ChevronRight size={20} />
                             </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 flex items-start gap-4">
        <div className="p-2 bg-white rounded-lg text-indigo-600 shadow-sm shrink-0">
          <AlertCircle size={24} />
        </div>
        <div>
          <h4 className="font-bold text-indigo-900">Nota Guru Penasihat</h4>
          <p className="text-sm text-indigo-700 leading-relaxed mt-1">
            Laporan yang telah dihantar akan terus muncul di papan pemuka (Dashboard) Setiausaha Kokurikulum untuk proses kelulusan dan arkib rasmi sekolah. Sila pastikan kandungan laporan adalah tepat sebelum menekan butang hantar.
          </p>
        </div>
      </div>
    </div>
  );
};