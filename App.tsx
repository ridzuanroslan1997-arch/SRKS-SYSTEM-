
import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { EvidenceProvider } from './context/EvidenceContext';
import { DataProvider } from './context/DataContext';
import { Login } from './pages/Auth';
import { Layout } from './components/Layout';
import { SecretaryLayout } from './components/SecretaryLayout';
import { PKLayout } from './components/PKLayout'; // New Layout for PK

// Teacher Pages
import { TeacherDashboard } from './pages/TeacherDashboard';
import { Attendance } from './pages/Attendance';
import { Activities } from './pages/Activities';
import { Reports } from './pages/Reports';
import { MyUnits } from './pages/MyUnits';
import { Evidence } from './pages/Evidence';
import { Settings } from './pages/Settings';
import { Help } from './pages/Help';
import { SubmitReport } from './pages/SubmitReport';

// Secretary Pages
import { SecretaryDashboard } from './pages/SecretaryDashboard';
import { SecretarySubmissions } from './pages/SecretarySubmissions';
import { SecretaryStudents } from './pages/SecretaryStudents';
import { SecretaryUnitOverview } from './pages/SecretaryUnitOverview';
import { SecretaryCalendar } from './pages/SecretaryCalendar';
import { SecretaryMinutes } from './pages/SecretaryMinutes';
import { SecretarySendToPK } from './pages/SecretarySendToPK';
import { SecretaryBulkImport } from './pages/SecretaryBulkImport';
import { SecretaryHelp } from './pages/SecretaryHelp';

// PK Ko Pages (New)
import { PKDashboard } from './pages/PKDashboard';
import { PKIncomingReports } from './pages/PKIncomingReports';
import { PKTakwim } from './pages/PKTakwim';
import { PKMonitoring } from './pages/PKMonitoring';
import { PKStudentMonitoring } from './pages/PKStudentMonitoring';
import { PKTeacherMonitoring } from './pages/PKTeacherMonitoring';
import { PKApprovedArchive } from './pages/PKApprovedArchive'; 
import { PKHelp } from './pages/PKHelp'; 
import { PKSettings } from './pages/PKSettings'; // Isolated Settings for PK

// Placeholder
const PKCompliancePlaceholder = () => <div className="p-10 text-center text-slate-500 font-bold">Modul Pematuhan Audit</div>;

import { UserRole } from './types';

const AppContent = () => {
  const { user, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) return <Login />;

  const renderPage = () => {
    // --- ROLE: TEACHER ---
    if (user.role === UserRole.TEACHER) {
      return (
        <Layout activePage={currentPage} onNavigate={setCurrentPage}>
          {(() => {
            switch (currentPage) {
              case 'dashboard': return <TeacherDashboard onNavigate={setCurrentPage} />;
              case 'my-units': return <MyUnits />;
              case 'activities': return <Activities />;
              case 'attendance': return <Attendance />;
              case 'reports': return <Reports />;
              case 'submit-report': return <SubmitReport />;
              case 'evidence': return <Evidence />;
              case 'help': return <Help />;
              case 'settings': return <Settings />;
              default: return <TeacherDashboard onNavigate={setCurrentPage} />;
            }
          })()}
        </Layout>
      );
    }

    // --- ROLE: SECRETARY ---
    if (user.role === UserRole.SECRETARY) {
      return (
        <SecretaryLayout activePage={currentPage} onNavigate={setCurrentPage}>
          {(() => {
            switch (currentPage) {
              case 'dashboard': return <SecretaryDashboard onNavigate={setCurrentPage} />;
              case 'overview': return <SecretaryUnitOverview />;
              case 'calendar': return <SecretaryCalendar />;
              case 'minutes': return <SecretaryMinutes />;
              case 'submissions': return <SecretarySubmissions />;
              case 'send-to-pk': return <SecretarySendToPK />;
              case 'students': return <SecretaryStudents />;
              case 'bulk-import': return <SecretaryBulkImport />;
              case 'help': return <SecretaryHelp />;
              case 'settings': return <Settings />;
              default: return <SecretaryDashboard onNavigate={setCurrentPage} />;
            }
          })()}
        </SecretaryLayout>
      );
    }

    // --- ROLE: PK KOKURIKULUM (NEW) ---
    if (user.role === UserRole.PK_KO) {
      return (
        <PKLayout activePage={currentPage} onNavigate={setCurrentPage}>
          {(() => {
            switch (currentPage) {
              case 'dashboard': return <PKDashboard onNavigate={setCurrentPage} />;
              case 'incoming': return <PKIncomingReports />;
              case 'takwim': return <PKTakwim />;
              case 'monitoring-units': return <PKMonitoring />; 
              case 'monitoring-students': return <PKStudentMonitoring />; 
              case 'monitoring-teachers': return <PKTeacherMonitoring />; 
              case 'compliance': return <PKCompliancePlaceholder />;
              case 'approved': return <PKApprovedArchive />; 
              case 'help': return <PKHelp />; 
              case 'settings': return <PKSettings />; // Used Isolated Settings
              default: return <PKDashboard onNavigate={setCurrentPage} />;
            }
          })()}
        </PKLayout>
      );
    }

    return (
      <div className="h-screen flex flex-col items-center justify-center text-slate-400 bg-white">
        <h2 className="text-xl font-bold mb-2">Akses Terhad</h2>
        <p>Halaman utama untuk peranan anda sedang dikemaskini.</p>
        <button onClick={() => window.location.reload()} className="mt-4 text-indigo-600 font-bold hover:underline">Muat Semula</button>
      </div>
    );
  };

  return renderPage();
};

const App = () => (
  <AuthProvider>
    <EvidenceProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </EvidenceProvider>
  </AuthProvider>
);

export default App;
