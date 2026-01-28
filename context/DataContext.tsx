
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Activity, Report, Student, Unit, Reminder, SchoolEvent } from '../types';

interface DataContextType {
  activities: Activity[];
  reports: Report[];
  students: Student[];
  units: Unit[];
  reminders: Reminder[];
  events: SchoolEvent[];
  addActivity: (activity: Activity) => void;
  updateActivity: (id: string, updates: Partial<Activity>) => void;
  addReport: (report: Report) => void;
  updateReport: (id: string, updates: Partial<Report>) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  updateUnit: (id: string, updates: Partial<Unit>) => void;
  addReminder: (reminder: Reminder) => void;
  markReminderRead: (id: string) => void;
  addEvent: (event: SchoolEvent) => void;
  updateEvent: (id: string, updates: Partial<SchoolEvent>) => void;
  deleteEvent: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// --- INITIAL MOCK DATA ---

const INITIAL_UNITS: Unit[] = [
    {
      id: 'U1',
      name: 'Pengakap',
      category: 'Uniform',
      advisor: 'CIKGU AHMAD',
      status: { attendance: 'Complete', activities: 'Updated', minutes: 'Available', report: 'Accepted' },
      lastUpdated: '2026-10-20'
    },
    {
      id: 'U2',
      name: 'Kelab Bahasa Inggeris',
      category: 'Club',
      advisor: 'CIKGU SITI',
      status: { attendance: 'Partial', activities: 'Updated', minutes: 'Missing', report: 'Not Yet' },
      lastUpdated: '2026-10-18'
    },
    {
      id: 'U3',
      name: 'Bola Sepak',
      category: 'Sport',
      advisor: 'CIKGU RIZAL',
      status: { attendance: 'Complete', activities: 'Updated', minutes: 'Available', report: 'Submitted' },
      lastUpdated: '2026-10-19'
    },
    {
      id: 'U4',
      name: 'Kadet Remaja Sekolah',
      category: 'Uniform',
      advisor: 'CIKGU AMINAH',
      status: { attendance: 'Complete', activities: 'Updated', minutes: 'Available', report: 'Accepted' },
      lastUpdated: '2026-10-21'
    },
    {
      id: 'U5',
      name: 'Kelab Robotik',
      category: 'Club',
      advisor: 'CIKGU JACK',
      status: { attendance: 'Missing', activities: 'Not Updated', minutes: 'Missing', report: 'Needs Fix' },
      lastUpdated: '2026-09-15'
    },
    {
        id: 'U6',
        name: 'Bola Jaring',
        category: 'Sport',
        advisor: 'CIKGU NORA',
        status: { attendance: 'Partial', activities: 'Not Updated', minutes: 'Missing', report: 'Not Yet' },
        lastUpdated: '2026-10-05'
    }
];

const INITIAL_ACTIVITIES: Activity[] = [
  { id: '1', unitId: 'U1', title: 'Kawad Kaki Asas 1', date: '2026-10-18', time: '14:00', location: 'Padang Sekolah', category: 'Aktiviti Unit', status: 'Scheduled', attendanceStatus: 'Not Started', attendanceRate: 0 },
  { id: '2', unitId: 'U1', title: 'Ikatan & Simpulan', date: '2026-10-11', time: '14:00', location: 'Dewan Terbuka', category: 'Aktiviti Unit', status: 'Completed', attendanceStatus: 'Completed', attendanceRate: 92 },
  { id: '3', unitId: 'U1', title: 'Mesyuarat Kem Tahunan', date: '2026-10-04', time: '14:30', location: 'Bilik Darjah 6A', category: 'Mesyuarat', status: 'Submitted', attendanceStatus: 'Completed', attendanceRate: 100 },
  { id: '4', unitId: 'U2', title: 'Public Speaking', date: '2026-10-18', time: '14:00', location: 'Makmal Komputer', category: 'Aktiviti Unit', status: 'Completed', attendanceStatus: 'Completed', attendanceRate: 85 },
  { id: '5', unitId: 'U5', title: 'Pengenalan Arduino', date: '2026-09-15', time: '14:00', location: 'Makmal Sains', category: 'Aktiviti Unit', status: 'Scheduled', attendanceStatus: 'Not Started', attendanceRate: 0 },
];

// STATUS: 'Submitted' = Masuk ke Inbox PK. 'Accepted' = Masuk ke Arkib PK.
const INITIAL_REPORTS: Report[] = [
  { 
      id: 'R1', 
      title: 'Laporan Kehadiran - Oktober', 
      type: 'Attendance Summary', 
      generatedDate: '2026-11-01', 
      status: 'Submitted',
      description: 'Laporan penuh kehadiran bagi bulan Oktober. Purata kehadiran sekolah mencapai 92%.'
  },
  { 
      id: 'R2', 
      title: 'Laporan Bergambar - Perkhemahan', 
      type: 'Unit Report', 
      generatedDate: '2026-10-15', 
      status: 'Submitted',
      description: 'Dokumentasi bergambar aktiviti perkhemahan perdana unit beruniform.' 
  },
  { 
      id: 'R3', 
      title: 'Ringkasan Aktiviti - Penggal 1', 
      type: 'Activity Summary', 
      generatedDate: '2026-09-15', 
      status: 'Accepted',
      description: 'Rumusan semua aktiviti kokurikulum bagi penggal pertama sesi 2026.' 
  },
  {
      id: 'R4',
      title: 'Kertas Kerja Hari Sukan 2027',
      type: 'Unit Report',
      generatedDate: '2026-10-25',
      status: 'Submitted',
      description: 'Cadangan pelaksanaan dan anggaran perbelanjaan Hari Sukan Tahunan.'
  }
];

const INITIAL_STUDENTS: Student[] = [
  { id: 'S001', name: 'ALI BIN ABU', class: '6 MAWAR', studentNo: 'A001', status: 'Active', units: [], uniform: 'Pengakap', club: 'Robotik', sport: 'Bola Sepak', attendanceAverage: 95, cocuStatus: 'Cemerlang' },
  { id: 'S002', name: 'SITI AMINAH', class: '5 MELUR', studentNo: 'A002', status: 'Active', units: [], uniform: 'KRS', club: 'Catur', sport: 'Badminton', attendanceAverage: 88, cocuStatus: 'Baik' },
  { id: 'S003', name: 'CHONG WEI', class: '4 ANGGERIK', studentNo: 'A003', status: 'Active', units: [], uniform: 'BSMM', club: 'Sains', sport: 'Ping Pong', attendanceAverage: 40, cocuStatus: 'Kritikal' },
  { id: 'S004', name: 'MUTHUSAMY', class: '6 BESTARI', studentNo: 'A004', status: 'Active', units: [], uniform: 'Pengakap', club: 'B.Inggeris', sport: 'Hoki', attendanceAverage: 92, cocuStatus: 'Cemerlang' },
  { id: 'S005', name: 'NURUL HUDA', class: '5 CERDIK', studentNo: 'A005', status: 'Active', units: [], uniform: 'Tunas Puteri', club: 'Kebudayaan', sport: 'Bola Jaring', attendanceAverage: 75, cocuStatus: 'Sederhana' },
  { id: 'S006', name: 'LEE KIAN SENG', class: '4 MAWAR', studentNo: 'A006', status: 'Active', units: [], uniform: 'BSMM', club: 'Robotik', sport: 'Badminton', attendanceAverage: 30, cocuStatus: 'Kritikal' },
  { id: 'S007', name: 'SARAH JANE', class: '6 MAWAR', studentNo: 'A007', status: 'Active', units: [], uniform: 'KRS', club: 'Catur', sport: 'Olahraga', attendanceAverage: 100, cocuStatus: 'Cemerlang' },
  { id: 'S008', name: 'AHMAD ZAKI', class: '5 MELUR', studentNo: 'A008', status: 'Active', units: [], uniform: 'Pengakap', club: 'Sains', sport: 'Bola Sepak', attendanceAverage: 85, cocuStatus: 'Baik' },
  { id: 'S009', name: 'ADAM MUKHRIZ', class: '4 MAWAR', studentNo: 'A009', status: 'Active', units: [], uniform: 'TKRS', club: 'Komputer', sport: 'Bola Sepak', attendanceAverage: 92, cocuStatus: 'Cemerlang' },
  { id: 'S010', name: 'TAN MEI LING', class: '5 ANGGERIK', studentNo: 'A010', status: 'Active', units: [], uniform: 'BSMM', club: 'B.Cina', sport: 'Ping Pong', attendanceAverage: 88, cocuStatus: 'Baik' },
];

const INITIAL_REMINDERS: Reminder[] = [
    { id: 'REM-1', recipientName: 'CIKGU AHMAD', message: 'Sila lengkapkan laporan kehadiran bulan lepas sebelum Jumaat.', dateSent: '2026-10-22', isRead: false, priority: 'Normal' },
];

const INITIAL_EVENTS: SchoolEvent[] = [
    { id: 'EV-1', title: 'Mesyuarat Agung Tahunan', date: '2026-10-15', time: '14:30', type: 'Sekolah', location: 'Dewan Utama', description: 'Kehadiran semua guru dan murid wajib.' },
    { id: 'EV-2', title: 'Latihan Kebakaran', date: '2026-10-20', time: '09:00', type: 'Sekolah', location: 'Padang Sekolah', description: 'Latihan keselamatan berkala.' },
    { id: 'EV-3', title: 'Hari Sukan Negara', date: '2026-10-25', time: '07:30', type: 'Sukan', location: 'Dataran Perhimpunan', description: 'Pakaian sukan lengkap.' },
];

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize State from LocalStorage (Lazy Initialization)
  const [activities, setActivities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem('srks_activities');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
  });

  const [reports, setReports] = useState<Report[]>(() => {
    const saved = localStorage.getItem('srks_reports');
    return saved ? JSON.parse(saved) : INITIAL_REPORTS;
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('srks_students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });

  const [units, setUnits] = useState<Unit[]>(() => {
    const saved = localStorage.getItem('srks_units_master');
    return saved ? JSON.parse(saved) : INITIAL_UNITS;
  });

  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem('srks_reminders');
    return saved ? JSON.parse(saved) : INITIAL_REMINDERS;
  });

  const [events, setEvents] = useState<SchoolEvent[]>(() => {
    const saved = localStorage.getItem('srks_events');
    return saved ? JSON.parse(saved) : INITIAL_EVENTS;
  });

  // Save to LocalStorage whenever data changes
  useEffect(() => { localStorage.setItem('srks_activities', JSON.stringify(activities)); }, [activities]);
  useEffect(() => { localStorage.setItem('srks_reports', JSON.stringify(reports)); }, [reports]);
  useEffect(() => { localStorage.setItem('srks_students', JSON.stringify(students)); }, [students]);
  useEffect(() => { localStorage.setItem('srks_units_master', JSON.stringify(units)); }, [units]);
  useEffect(() => { localStorage.setItem('srks_reminders', JSON.stringify(reminders)); }, [reminders]);
  useEffect(() => { localStorage.setItem('srks_events', JSON.stringify(events)); }, [events]);

  const addActivity = (activity: Activity) => {
    setActivities(prev => [activity, ...prev]);
  };

  const updateActivity = (id: string, updates: Partial<Activity>) => {
    setActivities(prev => prev.map(act => act.id === id ? { ...act, ...updates } : act));
  };

  const addReport = (report: Report) => {
    setReports(prev => [report, ...prev]);
  };

  const updateReport = (id: string, updates: Partial<Report>) => {
    setReports(prev => prev.map(rep => rep.id === id ? { ...rep, ...updates } : rep));
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const updateUnit = (id: string, updates: Partial<Unit>) => {
    setUnits(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
  };

  const addReminder = (reminder: Reminder) => {
    setReminders(prev => [reminder, ...prev]);
  };

  const markReminderRead = (id: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, isRead: true } : r));
  };

  const addEvent = (event: SchoolEvent) => {
    setEvents(prev => [...prev, event]);
  };

  const updateEvent = (id: string, updates: Partial<SchoolEvent>) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const deleteEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  return (
    <DataContext.Provider value={{ 
        activities, reports, students, units, reminders, events,
        addActivity, updateActivity, addReport, updateReport, updateStudent, updateUnit, addReminder, markReminderRead,
        addEvent, updateEvent, deleteEvent
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
