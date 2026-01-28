
import React, { useState, useRef, useEffect } from 'react';
import { User, Mail, Phone, Lock, Save, Shield, Camera, Upload, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Koleksi Avatar Sistem untuk PK
const SYSTEM_AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Zack",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Sara",
];

export const PKSettings = () => {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '+60 12-345 6789',
    bio: 'Penolong Kanan Kokurikulum SRKS.'
  });

  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatar || null);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
        setFormData(prev => ({ ...prev, name: user.name, email: user.email }));
        if (user.avatar) setAvatarUrl(user.avatar);
    }
  }, [user]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
          alert("Saiz gambar terlalu besar! Sila pilih gambar di bawah 1MB.");
          return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
        setIsAvatarModalOpen(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    setIsSaving(true);
    setTimeout(() => {
        updateProfile({
            name: formData.name,
            avatar: avatarUrl || undefined
        });
        setIsSaving(false);
        alert('Profil pentadbir berjaya dikemaskini.');
    }, 800);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.new !== passwordForm.confirm) {
        alert("Kata laluan baru tidak sepadan!");
        return;
    }
    setIsSaving(true);
    setTimeout(() => {
        setIsSaving(false);
        setPasswordForm({ current: '', new: '', confirm: '' });
        alert('Kata laluan admin berjaya ditukar!');
    }, 1000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-10">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Tetapan Profil Pentadbir</h2>
        <p className="text-slate-500 text-sm">Urus maklumat akaun Penolong Kanan Kokurikulum.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row overflow-hidden min-h-[600px]">
        <div className="w-full md:w-64 bg-slate-50 border-r border-slate-100 p-3 space-y-1">
           {[
             { id: 'profile', label: 'Profil Saya', icon: <User size={18} /> },
             { id: 'security', label: 'Kata Laluan', icon: <Lock size={18} /> },
           ].map(item => (
             <button
               key={item.id}
               onClick={() => setActiveTab(item.id)}
               className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                 activeTab === item.id ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
               }`}
             >
               {item.icon}
               {item.label}
             </button>
           ))}
        </div>

        <div className="flex-1 p-8 overflow-y-auto">
           {activeTab === 'profile' && (
             <div className="space-y-8 animate-fade-in">
                <div className="flex flex-col md:flex-row items-center gap-8 pb-8 border-b border-slate-100">
                   <div className="relative group cursor-pointer" onClick={() => setIsAvatarModalOpen(true)}>
                      <div className="w-28 h-28 rounded-full border-4 border-white shadow-lg overflow-hidden bg-slate-800 relative">
                          {avatarUrl ? (
                              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                              <div className="w-full h-full flex items-center justify-center text-white text-3xl font-bold">
                                  {formData.name.charAt(0)}
                              </div>
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                              <Camera size={24} />
                          </div>
                      </div>
                   </div>
                   
                   <div className="text-center md:text-left">
                       <h3 className="text-xl font-bold text-slate-800">{formData.name}</h3>
                       <p className="text-slate-500 text-sm mb-3">Penolong Kanan Kokurikulum</p>
                       <button onClick={() => setIsAvatarModalOpen(true)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-medium rounded-lg text-sm hover:bg-slate-50 transition-colors">
                           Tukar Gambar
                       </button>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Nama Penuh</label>
                      <div className="relative">
                         <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                         <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full pl-10 pr-4 py-2 bg-transparent outline-none text-slate-800 font-semibold" />
                      </div>
                   </div>

                   <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 shadow-sm">
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Emel Rasmi</label>
                      <div className="relative">
                         <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                         <input type="email" value={formData.email} disabled className="w-full pl-10 pr-4 py-2 bg-transparent outline-none text-slate-500 font-medium cursor-not-allowed" />
                      </div>
                   </div>

                   <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">No Telefon</label>
                      <div className="relative">
                         <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                         <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full pl-10 pr-4 py-2 bg-transparent outline-none text-slate-800 font-semibold" />
                      </div>
                   </div>
                </div>

                <div className="pt-4 flex justify-end">
                   <button onClick={handleSaveProfile} disabled={isSaving} className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-black transition-all flex items-center gap-2 disabled:opacity-70">
                     {isSaving ? 'Menyimpan...' : <><Save size={18} /> Simpan Profil</>}
                   </button>
                </div>
             </div>
           )}

           {activeTab === 'security' && (
              <div className="max-w-lg mx-auto space-y-8 animate-fade-in py-6">
                 <div className="text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Shield size={32} className="text-slate-600" />
                    </div>
                    <h3 className="font-bold text-slate-800 text-xl">Keselamatan Akaun Admin</h3>
                 </div>

                 <form onSubmit={handleSavePassword} className="space-y-5">
                    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Kata Laluan Semasa</label>
                        <input type="password" required value={passwordForm.current} onChange={e => setPasswordForm({...passwordForm, current: e.target.value})} className="w-full bg-transparent outline-none text-slate-800 font-semibold" />
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Kata Laluan Baru</label>
                        <input type="password" required value={passwordForm.new} onChange={e => setPasswordForm({...passwordForm, new: e.target.value})} className="w-full bg-transparent outline-none text-slate-800 font-semibold" />
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Sahkan Kata Laluan</label>
                        <input type="password" required value={passwordForm.confirm} onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})} className="w-full bg-transparent outline-none text-slate-800 font-semibold" />
                    </div>
                    <button type="submit" disabled={isSaving} className="w-full py-3.5 bg-red-600 text-white rounded-xl font-bold shadow-lg hover:bg-red-700 transition-all flex justify-center items-center gap-2 disabled:opacity-70">
                       {isSaving ? 'Mengemaskini...' : 'Tukar Kata Laluan'}
                    </button>
                 </form>
              </div>
           )}
        </div>
      </div>

      {isAvatarModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
           <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                 <h3 className="text-lg font-bold text-slate-800">Tukar Gambar Profil</h3>
                 <button onClick={() => setIsAvatarModalOpen(false)} className="text-slate-400 hover:text-slate-800 transition-colors"><X size={20} /></button>
              </div>
              <div className="p-6">
                 <div className="mb-6">
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-3">Avatar Sistem</h4>
                    <div className="grid grid-cols-4 gap-4">
                        {SYSTEM_AVATARS.map((url, index) => (
                           <button key={index} onClick={() => { setAvatarUrl(url); setIsAvatarModalOpen(false); }} className="aspect-square rounded-full overflow-hidden border-2 border-slate-200 hover:border-indigo-500 transition-all">
                              <img src={url} alt={`Avatar ${index}`} className="w-full h-full object-cover" />
                           </button>
                        ))}
                    </div>
                 </div>
                 <div className="flex items-center gap-4 my-6"><div className="h-px bg-slate-200 flex-1"></div><span className="text-xs text-slate-400 font-medium">ATAU</span><div className="h-px bg-slate-200 flex-1"></div></div>
                 <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 hover:border-indigo-400 transition-colors">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-3"><Upload size={20} /></div>
                    <p className="font-bold text-slate-700 text-sm">Muat Naik Gambar</p>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
