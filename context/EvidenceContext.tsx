import React, { createContext, useContext, useState, useEffect } from 'react';

// Added 'reference' category for Unit Files (Constitution, Name List, etc.)
export type EvidenceCategory = 'photo' | 'activity' | 'attendance' | 'full' | 'reference';

export interface EvidenceItem {
  id: string;
  title: string;
  type: 'image' | 'document'; 
  category: EvidenceCategory;
  date: string;
  activity: string;
  size: string;
  sizeValue: number; // Size in MB for calculation
  // Optional data fields for Visual Preview
  description?: string;
  images?: string[];
  stats?: { label: string; value: string }[];
}

interface EvidenceContextType {
  items: EvidenceItem[];
  totalUsage: number; // Total MB used
  maxStorage: number; // Max Limit in MB
  addEvidence: (item: EvidenceItem) => void;
  deleteEvidence: (id: string) => void;
  getEvidenceByCategory: (category: EvidenceCategory | 'all') => EvidenceItem[];
}

const EvidenceContext = createContext<EvidenceContextType | undefined>(undefined);

// Initial Mock Data
const INITIAL_EVIDENCE: EvidenceItem[] = [
    { 
        id: '1', 
        title: 'Laporan_Bergambar_Kawad.pdf', 
        type: 'document', 
        category: 'photo', 
        date: '2023-10-18', 
        activity: 'Kawad Kaki', 
        size: '150.5 MB', 
        sizeValue: 150.5,
        description: 'Latihan kawad kaki asas berjalan lancar. 38 orang murid hadir. Fokus latihan adalah pusingan ke belakang dan hormat.',
        images: [
            'https://images.unsplash.com/photo-1526634333678-a3f2d01e5491?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=600&auto=format&fit=crop'
        ]
    },
    { 
        id: '2', 
        title: 'Kehadiran_Okt_2023.pdf', 
        type: 'document', 
        category: 'attendance', 
        date: '2023-10-31', 
        activity: 'Bulanan', 
        size: '1.2 MB', 
        sizeValue: 1.2,
        stats: [
            { label: 'Peratus Kehadiran', value: '92%' },
            { label: 'Jumlah Sesi', value: '4' }
        ]
    },
    { 
        id: 'REF-1', 
        title: 'Perlembagaan_Unit_Pengakap_2026.pdf', 
        type: 'document', 
        category: 'reference', 
        date: '2026-01-05', 
        activity: 'Pengurusan', 
        size: '2.4 MB', 
        sizeValue: 2.4,
        description: 'Dokumen rasmi perlembagaan unit Pengakap sesi 2026/2027.'
    },
    { 
        id: 'REF-2', 
        title: 'Senarai_Nama_Ahli_Berdaftar.pdf', 
        type: 'document', 
        category: 'reference', 
        date: '2026-01-10', 
        activity: 'Keahlian', 
        size: '1.8 MB', 
        sizeValue: 1.8 
    },
    { 
        id: 'REF-3', 
        title: 'Takwim_Tahunan_Unit.pdf', 
        type: 'document', 
        category: 'reference', 
        date: '2026-01-12', 
        activity: 'Perancangan', 
        size: '3.5 MB', 
        sizeValue: 3.5 
    },
    { 
        id: '4', 
        title: 'Ringkasan_Aktiviti_Penggal_1.pdf', 
        type: 'document', 
        category: 'activity', 
        date: '2023-06-15', 
        activity: 'Penggal 1', 
        size: '12.5 MB',
        sizeValue: 12.5,
        stats: [
            { label: 'Jumlah Aktiviti', value: '12' },
            { label: 'Pencapaian', value: 'Johan Kawad' }
        ]
    }
];

export const EvidenceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize from LocalStorage
  const [items, setItems] = useState<EvidenceItem[]>(() => {
    const saved = localStorage.getItem('srks_evidence');
    return saved ? JSON.parse(saved) : INITIAL_EVIDENCE;
  });

  const maxStorage = 50000; // 50GB Limit (in MB)
  
  // Calculate total usage
  const totalUsage = items.reduce((acc, item) => acc + item.sizeValue, 0);

  // Save to LocalStorage on change
  useEffect(() => {
    localStorage.setItem('srks_evidence', JSON.stringify(items));
  }, [items]);

  const addEvidence = (item: EvidenceItem) => {
    // Check storage limit
    if (totalUsage + item.sizeValue > maxStorage) {
        alert("Simpanan penuh! Sila padam fail lama sebelum menambah fail baru.");
        return;
    }
    setItems(prev => [item, ...prev]);
  };

  const deleteEvidence = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const getEvidenceByCategory = (category: EvidenceCategory | 'all') => {
    if (category === 'all') return items;
    return items.filter(item => item.category === category);
  };

  return (
    <EvidenceContext.Provider value={{ items, totalUsage, maxStorage, addEvidence, deleteEvidence, getEvidenceByCategory }}>
      {children}
    </EvidenceContext.Provider>
  );
};

export const useEvidence = () => {
  const context = useContext(EvidenceContext);
  if (context === undefined) {
    throw new Error('useEvidence must be used within an EvidenceProvider');
  }
  return context;
};