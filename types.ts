
export enum UserRole {
  ADMIN = 'ADMIN',
  PK_KO = 'PK_KO',
  SECRETARY = 'SECRETARY',
  TEACHER = 'TEACHER'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  schoolId: string;
  avatar?: string;
}

export interface Unit {
  id: string;
  name: string;
  category: 'Uniform' | 'Club' | 'Sport';
  advisor: string;
  status: {
    attendance: 'Complete' | 'Partial' | 'Missing';
    activities: 'Updated' | 'Not Updated';
    minutes: 'Available' | 'Missing';
    report: 'Submitted' | 'Not Yet' | 'Accepted' | 'Needs Fix';
  };
  lastUpdated: string;
}

export interface Student {
  id: string;
  name: string;
  class: string;
  studentNo: string;
  status: 'Active' | 'Transferred' | 'Left';
  units: string[]; // IDs of units joined
  position?: string;
  // Fields added for Analytics/PK View consistency
  uniform?: string;
  club?: string;
  sport?: string;
  attendanceAverage?: number;
  cocuStatus?: 'Cemerlang' | 'Baik' | 'Sederhana' | 'Kritikal';
}

export interface Submission {
  id: string;
  unitName: string;
  submittedBy: string;
  date: string;
  type: string;
  status: 'New' | 'In Review' | 'Need Fix' | 'Accepted';
  comment?: string;
}

export interface PKPackage {
  id: string;
  title: string;
  dateSent: string;
  status: 'Draft' | 'Sent' | 'Viewed' | 'Approved' | 'Returned';
  reportCount: number;
}

export interface Activity {
  id: string;
  unitId: string; // 'SCHOOL' for school-wide
  title: string;
  date: string;
  time: string;
  location: string;
  category: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'Submitted';
  attendanceStatus?: 'Not Started' | 'Completed';
  attendanceRate?: number;
}

// Added description, images, and url to the Report interface
export interface Report {
  id: string;
  title: string;
  type: string;
  generatedDate: string;
  status: 'Ready' | 'Submitted' | 'Accepted' | 'Needs Fix';
  description?: string;
  images?: string[];
  url?: string;
}

// New Interface for Reminders/Notifications
export interface Reminder {
  id: string;
  recipientName: string; // Matches User.name or Unit.advisor
  message: string;
  dateSent: string;
  isRead: boolean;
  priority: 'Normal' | 'Urgent';
}

// Interface untuk Takwim Sekolah (Updated for Secretary Parity)
export interface SchoolEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  type: 'Sekolah' | 'Sukan' | 'Kelab' | 'Uniform';
  location?: string;
  description?: string;
}
