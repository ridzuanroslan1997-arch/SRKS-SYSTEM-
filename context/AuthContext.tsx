import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, role: UserRole) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Semak sesi semasa (Session Check)
    const storedSession = localStorage.getItem('srks_session_user');
    if (storedSession) {
      setUser(JSON.parse(storedSession));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, role: UserRole) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // 1. Cuba cari profil yang pernah disimpan (Simulate Database Fetch)
    const dbKey = `srks_db_profile_${email}`;
    const savedProfile = localStorage.getItem(dbKey);
    
    let userToLogin: User;

    if (savedProfile) {
        // Jika ada rekod lama, guna data tersebut (termasuk Avatar)
        const parsedProfile = JSON.parse(savedProfile);
        userToLogin = { ...parsedProfile, role }; // Update role just in case
    } else {
        // Jika pengguna baru, buat mock data
        userToLogin = {
            id: '123',
            name: email.split('@')[0].toUpperCase(),
            email,
            role,
            schoolId: 'SCH-001',
            avatar: undefined 
        };
    }
    
    // 2. Simpan sesi aktif
    setUser(userToLogin);
    localStorage.setItem('srks_session_user', JSON.stringify(userToLogin));
    
    // 3. Simpan ke 'Database' juga untuk rujukan masa depan
    localStorage.setItem(dbKey, JSON.stringify(userToLogin));
    
    setIsLoading(false);
  };

  const register = async (data: any) => {
     setIsLoading(true);
     await new Promise(resolve => setTimeout(resolve, 1000));
     setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('srks_session_user');
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!user) return;

    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);

    try {
        // Update Session
        localStorage.setItem('srks_session_user', JSON.stringify(updatedUser));
        
        // Update 'Database' Record (Persistence)
        const dbKey = `srks_db_profile_${user.email}`;
        localStorage.setItem(dbKey, JSON.stringify(updatedUser));
    } catch (e) {
        console.error("Storage Error", e);
        alert("Gagal menyimpan perubahan. Mungkin saiz gambar terlalu besar (Maksimum 2MB disarankan).");
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};