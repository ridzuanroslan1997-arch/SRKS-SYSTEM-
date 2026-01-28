import React, { useState, useRef, useEffect } from 'react';
import { User, Mail, Phone, Lock, Save, Shield, Camera, Upload, X, Check, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Koleksi Avatar Sistem (Mock API dari DiceBear)
const SYSTEM_AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Zack",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Sara",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Mimi",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Bella",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Leo"
];

export const Settings = () => {
  const { user, updateProfile } = useAuth(); // Import updateProfile
  const [activeTab, setActiveTab] = useState('profile');
  
  // State Data Pengguna
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '+60 12-345 6789',
    bio: 'Guru Penasihat Pengakap dan Kelab Bahasa Inggeris.'
  });

  // State Avatar
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatar || null);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  
  // State Kata Laluan
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync local state if user context changes externally (good practice)
  useEffect(() => {
    if (user) {
        setFormData(prev => ({
            ...prev,
            name: user.name,
            email: user.email
        }));
        if (user.avatar) {
            setAvatarUrl(user.avatar);
        }
    }
  }, [user]);

  // Fungsi: Handle Upload Gambar Sendiri
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (Limit to 1MB to prevent LocalStorage Quota Exceeded)
      if (file.size > 1024 * 1024) {
          alert("Saiz gambar terlalu besar! Sila pilih gambar di bawah 1MB.");
          return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
        setIsAvatarModalOpen(false); // Tutup modal selepas upload
      };
      reader.readAsDataURL(file);
    }
  };

  // Fungsi: Simpan Profil
  const handleSaveProfile = () => {
    setIsSaving(true);
    
    // Simulate API Latency
    setTimeout(() => {
        // Update Global Context (This triggers re-renders in Layout & Dashboard)
        updateProfile({
            name: formData.name,
            avatar: avatarUrl || undefined
        });

        setIsSaving(false);
        alert('Profil berjaya dikemaskini! Perubahan telah disimpan secara kekal.');
    }, 800);
  };

  // Fungsi: Simpan Kata Laluan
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
        alert('Kata laluan berjaya ditukar!');
    }, 1000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-10">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Tetapan Akaun</h2>
        <p className="text-slate-500 text-sm">Urus profil peribadi dan keselamatan akaun anda.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row overflow-hidden min-h-[600px]">
        {/* Sidebar Navigation */}
        <div className="w-full md:w-64 bg-slate-50 border-r border-slate-100 p-3 space-y-1">
           {[
             { id: 'profile', label: 'Profil Saya', icon: <User size={18} /> },
             { id: 'security', label: 'Kata Laluan', icon: <Lock size={18} /> },
           ].map(item => (
             <button
               key={item.id}
               onClick={() => setActiveTab(item.id)}
               className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                 activeTab === item.id ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
               }`}
             >
               {item.icon}
               {item.label}
             </button>
           ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 p-8 overflow-y-auto">
           
           {/* --- TAB: PROFIL SAYA --- */}
           {activeTab === 'profile' && (
             <div className="space-y-8 animate-fade-in">
                
                {/* Avatar Section */}
                <div className="flex flex-col md:flex-row items-center gap-8 pb-8 border-b border-slate-100">
                   <div className="relative group cursor-pointer" onClick={() => setIsAvatarModalOpen(true)}>
                      <div className="w-28 h-28 rounded-full border-4 border-white shadow-lg overflow-hidden bg-slate-100 relative">
                          {avatarUrl ? (
                              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                              <div className="w-full h-full flex items-center justify-center bg-indigo-100 text-indigo-600 text-3xl font-bold">
                                  {formData.name.charAt(0)}
                              </div>
                          )}
                          
                          {/* Hover Overlay */}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                              <Camera size={24} />
                          </div>
                      </div>
                      <div className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full border-2 border-white shadow-sm">
                          <Camera size={14} />
                      </div>
                   </div>
                   
                   <div className="text-center md:text-left">
                       <h3 className="text-xl font-bold text-slate-800">{formData.name}</h3>
                       <p className="text-slate-500 text-sm mb-3">Guru Penasihat • SK Rumah Kedai</p>
                       <button 
                         onClick={() => setIsAvatarModalOpen(true)}
                         className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-medium rounded-lg text-sm hover:bg-slate-50 transition-colors"
                       >
                           Tukar Avatar
                       </button>
                   </div>
                </div>

                {/* Form Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {/* Nama Penuh */}
                   <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2 group-hover:text-indigo-600">Nama Penuh</label>
                      <div className="relative">
                         <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                         <input 
                           type="text" 
                           value={formData.name}
                           onChange={(e) => setFormData({...formData, name: e.target.value})}
                           className="w-full pl-10 pr-4 py-2 bg-transparent outline-none text-slate-800 font-semibold" 
                        />
                      </div>
                   </div>

                   {/* Email (Read Only) */}
                   <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 shadow-sm">
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Alamat Emel (Rasmi)</label>
                      <div className="relative">
                         <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                         <input 
                           type="email" 
                           value={formData.email}
                           disabled
                           className="w-full pl-10 pr-4 py-2 bg-transparent outline-none text-slate-500 font-medium cursor-not-allowed" 
                        />
                      </div>
                   </div>

                   {/* No Telefon */}
                   <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2 group-hover:text-indigo-600">Nombor Telefon</label>
                      <div className="relative">
                         <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                         <input 
                           type="tel" 
                           value={formData.phone}
                           onChange={(e) => setFormData({...formData, phone: e.target.value})}
                           className="w-full pl-10 pr-4 py-2 bg-transparent outline-none text-slate-800 font-semibold" 
                        />
                      </div>
                   </div>

                   {/* Bio / Peranan */}
                   <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2 group-hover:text-indigo-600">Biodata / Peranan</label>
                      <textarea 
                         rows={3}
                         value={formData.bio}
                         onChange={(e) => setFormData({...formData, bio: e.target.value})}
                         className="w-full bg-transparent outline-none text-slate-800 resize-none font-normal leading-relaxed" 
                      />
                   </div>
                </div>

                <div className="pt-4 flex justify-end">
                   <button 
                     onClick={handleSaveProfile}
                     disabled={isSaving}
                     className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-70"
                   >
                     {isSaving ? 'Menyimpan...' : <><Save size={18} /> Simpan Profil</>}
                   </button>
                </div>
             </div>
           )}

           {/* --- TAB: KATA LALUAN --- */}
           {activeTab === 'security' && (
              <div className="max-w-lg mx-auto space-y-8 animate-fade-in py-6">
                 <div className="text-center">
                    <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Shield size={32} className="text-indigo-600" />
                    </div>
                    <h3 className="font-bold text-slate-800 text-xl">Tukar Kata Laluan</h3>
                    <p className="text-slate-500 text-sm mt-1">Pastikan akaun anda dilindungi dengan kata laluan yang kukuh.</p>
                 </div>

                 <form onSubmit={handleSavePassword} className="space-y-5">
                    
                    {/* Kata Laluan Lama */}
                    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:border-indigo-300 transition-all">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Kata Laluan Semasa</label>
                        <input 
                           type="password" 
                           required
                           value={passwordForm.current}
                           onChange={e => setPasswordForm({...passwordForm, current: e.target.value})}
                           placeholder="••••••••"
                           className="w-full bg-transparent outline-none text-slate-800 font-semibold" 
                        />
                    </div>

                    <div className="border-t border-slate-100 my-4"></div>

                    {/* Kata Laluan Baru */}
                    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:border-indigo-300 transition-all">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Kata Laluan Baru</label>
                        <input 
                           type="password" 
                           required
                           value={passwordForm.new}
                           onChange={e => setPasswordForm({...passwordForm, new: e.target.value})}
                           placeholder="Minima 8 aksara"
                           className="w-full bg-transparent outline-none text-slate-800 font-semibold" 
                        />
                    </div>

                    {/* Sahkan Kata Laluan */}
                    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:border-indigo-300 transition-all">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Sahkan Kata Laluan Baru</label>
                        <input 
                           type="password" 
                           required
                           value={passwordForm.confirm}
                           onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})}
                           placeholder="Ulang kata laluan baru"
                           className="w-full bg-transparent outline-none text-slate-800 font-semibold" 
                        />
                    </div>

                    <button 
                       type="submit"
                       disabled={isSaving} 
                       className="w-full py-3.5 bg-slate-800 text-white rounded-xl font-bold shadow-lg hover:bg-slate-900 transition-all flex justify-center items-center gap-2 disabled:opacity-70"
                    >
                       {isSaving ? 'Mengemaskini...' : 'Kemaskini Kata Laluan'}
                    </button>
                 </form>
              </div>
           )}
        </div>
      </div>

      {/* --- MODAL PILIH AVATAR --- */}
      {isAvatarModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
           <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                 <h3 className="text-lg font-bold text-slate-800">Tukar Avatar Profil</h3>
                 <button onClick={() => setIsAvatarModalOpen(false)} className="text-slate-400 hover:text-slate-800 transition-colors">
                    <X size={20} />
                 </button>
              </div>

              <div className="p-6">
                 {/* Option 1: System Avatars */}
                 <div className="mb-6">
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-3">Pilih dari Galeri Sistem</h4>
                    <div className="grid grid-cols-4 gap-4">
                        {SYSTEM_AVATARS.map((url, index) => (
                           <button 
                             key={index}
                             onClick={() => { setAvatarUrl(url); setIsAvatarModalOpen(false); }}
                             className={`aspect-square rounded-full overflow-hidden border-2 transition-all ${avatarUrl === url ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-slate-200 hover:border-indigo-300'}`}
                           >
                              <img src={url} alt={`Avatar ${index}`} className="w-full h-full object-cover" />
                           </button>
                        ))}
                    </div>
                 </div>

                 <div className="flex items-center gap-4 my-6">
                    <div className="h-px bg-slate-200 flex-1"></div>
                    <span className="text-xs text-slate-400 font-medium">ATAU</span>
                    <div className="h-px bg-slate-200 flex-1"></div>
                 </div>

                 {/* Option 2: Upload Device */}
                 <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 hover:border-indigo-400 transition-colors group"
                 >
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <Upload size={20} />
                    </div>
                    <p className="font-bold text-slate-700 text-sm">Muat Naik Gambar Sendiri</p>
                    <p className="text-xs text-slate-400 mt-1">Format: JPG, PNG (Maks 1MB)</p>
                    <input 
                       type="file" 
                       ref={fileInputRef} 
                       onChange={handleFileUpload} 
                       accept="image/*" 
                       className="hidden" 
                    />
                 </div>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};