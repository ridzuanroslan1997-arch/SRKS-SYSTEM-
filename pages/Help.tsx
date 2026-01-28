
import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, FileText, ExternalLink, Download, BookOpen, MessageCircle, AlertCircle, Loader, ShieldCheck, Database, Inbox, Send, LayoutDashboard, Printer } from 'lucide-react';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

export const Help = () => {
  const { user } = useAuth();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [isDownloading, setIsDownloading] = useState(false);

  // --- PDF GENERATION LOGIC (SECRETARY SPECIALIZED) ---
  const generateSecretaryManual = async () => {
    setIsDownloading(true);
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate processing UI

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    
    // --- HELPER: HEADER & FOOTER ---
    const addPageLayout = (pageNo: number, title: string) => {
        // Header
        doc.setFillColor(30, 41, 59); // Slate 900
        doc.rect(0, 0, pageWidth, 25, 'F');
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(255);
        doc.text("MANUAL PENGGUNA SISTEM PENGURUSAN KOKURIKULUM SRKS", 15, 12);
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(200);
        doc.text(`MODUL SETIAUSAHA: ${title}`, 15, 18);

        // Footer
        doc.setDrawColor(200);
        doc.line(15, pageHeight - 15, pageWidth - 15, pageHeight - 15);
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.text("Dokumen Kawalan Dalaman Sekolah", 15, pageHeight - 10);
        doc.text(`Muka Surat ${pageNo}`, pageWidth - 20, pageHeight - 10, { align: 'right' });
    };

    // --- MUKA 1: KULIT BUKU (COVER) ---
    doc.setFillColor(79, 70, 229); // Indigo 600
    doc.rect(0, 0, pageWidth, pageHeight, "F");
    
    // Decorative Elements
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(1);
    doc.rect(15, 15, pageWidth - 30, pageHeight - 30);
    
    doc.setTextColor(255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(32);
    doc.text("BUKU PANDUAN", pageWidth / 2, 100, { align: "center" });
    doc.text("PENGGUNA", pageWidth / 2, 115, { align: "center" });
    
    doc.setFontSize(16);
    doc.setFont("helvetica", "normal");
    doc.text("SISTEM PENGURUSAN KOKURIKULUM DIGITAL", pageWidth / 2, 130, { align: "center" });
    
    doc.setLineWidth(2);
    doc.line(pageWidth / 2 - 40, 140, pageWidth / 2 + 40, 140);

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("EDISI SETIAUSAHA KOKURIKULUM", pageWidth / 2, 155, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Versi 2.0 (2026/2027)", pageWidth / 2, 250, { align: "center" });
    doc.text("Sekolah Kebangsaan Rumah Kedai (SRKS)", pageWidth / 2, 255, { align: "center" });

    // --- MUKA 2: PENGENALAN & PAPARAN VISUAL ---
    doc.addPage();
    addPageLayout(2, "Paparan Papan Pemuka (Dashboard)");
    doc.setTextColor(0);

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("1.0 ANTARA MUKA UTAMA", 15, 40);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Berikut adalah panduan visual susun atur papan pemuka Setiausaha Kokurikulum.", 15, 48);

    // --- DRAWING THE DASHBOARD MOCKUP (VISUAL) ---
    const startY = 55;
    
    // 1. Sidebar (Kiri)
    doc.setFillColor(241, 245, 249); // Slate 100
    doc.rect(15, startY, 40, 100, 'F');
    doc.setDrawColor(200);
    doc.rect(15, startY, 40, 100);
    
    // Sidebar Items
    doc.setFillColor(79, 70, 229); // Active Item
    doc.rect(18, startY + 20, 34, 8, 'F'); 
    doc.setTextColor(255); doc.setFontSize(6); doc.text("Papan Utama", 25, startY + 25);
    
    doc.setFillColor(255); // Other Items
    doc.rect(18, startY + 30, 34, 8, 'F'); doc.setTextColor(100); doc.text("Status Unit", 25, startY + 35);
    doc.rect(18, startY + 40, 34, 8, 'F'); doc.text("Takwim Sekolah", 25, startY + 45);
    doc.rect(18, startY + 50, 34, 8, 'F'); doc.text("Pengurusan Murid", 25, startY + 55);

    // 2. Header (Atas)
    doc.setFillColor(255);
    doc.rect(55, startY, 140, 15, 'F');
    doc.rect(55, startY, 140, 15);
    doc.setTextColor(50); doc.setFontSize(10); doc.text("Menara Kawalan Kokurikulum", 60, startY + 10);

    // 3. KPI Cards (Grid)
    const kpiW = 30; const kpiH = 20;
    doc.setFillColor(255);
    for(let i=0; i<4; i++) {
        doc.rect(60 + (i * 32), startY + 20, kpiW, kpiH);
        doc.setFillColor(240); doc.circle(65 + (i * 32), startY + 25, 3, 'F'); // Icon placeholder
        doc.setFillColor(255);
    }

    // 4. Main Content (Unit Status Table)
    doc.rect(60, startY + 45, 80, 50); // Left big panel
    doc.line(60, startY + 55, 140, startY + 55); // Table header line
    doc.setTextColor(150); doc.text("Senarai Status Unit", 65, startY + 52);

    // 5. Side Panel (Inbox/Actions)
    doc.rect(145, startY + 45, 45, 50); // Right panel
    doc.setTextColor(150); doc.text("Peti Masuk", 150, startY + 52);

    // --- ANNOTATIONS (Red Circles) ---
    const drawAnnotation = (x: number, y: number, label: string) => {
        doc.setFillColor(220, 38, 38); // Red
        doc.circle(x, y, 4, 'F');
        doc.setTextColor(255);
        doc.setFontSize(7);
        doc.setFont("helvetica", "bold");
        doc.text(label, x, y + 1, { align: 'center' });
    };

    drawAnnotation(35, startY + 5, "A"); // Sidebar
    drawAnnotation(180, startY + 10, "B"); // Header Actions
    drawAnnotation(75, startY + 30, "C"); // KPI Stats
    drawAnnotation(100, startY + 70, "D"); // Main Data
    drawAnnotation(167, startY + 70, "E"); // Side Widgets

    // --- LEGEND (KETERANGAN VISUAL) ---
    doc.setTextColor(0);
    autoTable(doc, {
        startY: startY + 110,
        head: [['Label', 'Bahagian', 'Fungsi Utama']],
        body: [
            ['A', 'Menu Navigasi Sisi', 'Akses ke semua modul utama sistem (Takwim, Murid, Laporan).'],
            ['B', 'Bar Tindakan Pantas', 'Notifikasi sistem dan profil pengguna.'],
            ['C', 'Statistik Ringkas (KPI)', 'Gambaran data masa nyata (Jumlah Ahli, Kehadiran, Isu).'],
            ['D', 'Jadual Utama', 'Paparan data terperinci bagi modul yang dipilih.'],
            ['E', 'Panel Sisi', 'Maklumat tambahan seperti Peti Masuk atau Kalendar ringkas.']
        ],
        theme: 'grid',
        headStyles: { fillColor: [79, 70, 229] },
        styles: { fontSize: 9 }
    });

    // --- MUKA 3: FUNGSI MENU & BUTANG ---
    doc.addPage();
    addPageLayout(3, "Perincian Fungsi Menu");
    
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("2.0 FUNGSI MENU NAVIGASI", 15, 40);

    autoTable(doc, {
        startY: 45,
        head: [['Ikon / Menu', 'Kategori', 'Penerangan & Kegunaan']],
        body: [
            ['Status Unit', 'Pemantauan', 'Melihat status penghantaran laporan mingguan bagi setiap unit. Warna hijau menandakan selesai, merah bermaksud tertunda.'],
            ['Takwim Sekolah', 'Perancangan', 'Menambah dan menyunting acara rasmi kokurikulum. Guru penasihat akan melihat acara ini di dashboard mereka.'],
            ['Pengurusan Murid', 'Data Induk', 'Pangkalan data semua murid. Anda boleh melihat profil, menukar status (Aktif/Berhenti), dan melihat penglibatan silang.'],
            ['Minit Mesyuarat', 'Pentadbiran', 'Merekod dan menyimpan minit mesyuarat jawatankuasa secara digital. Boleh dieksport ke PDF.'],
            ['Bulk Import', 'Data Induk', 'Memuat naik senarai nama murid secara pukal menggunakan fail CSV. Wajib dilakukan pada awal tahun.'],
            ['Peti Masuk', 'Laporan', 'Menyemak laporan aktiviti yang dihantar oleh guru. Anda boleh sahkan (Accept) atau minta pembetulan (Need Fix).'],
            ['Hantar ke PK', 'Pelaporan', 'Membundel semua laporan unit yang telah disahkan menjadi satu "Buku Laporan Bersepadu" untuk dihantar kepada PK Kokurikulum.']
        ],
        theme: 'striped',
        styles: { fontSize: 10, cellPadding: 4 },
        columnStyles: { 0: { fontStyle: 'bold', width: 40 }, 1: { width: 30 } }
    });

    // --- MUKA 4: PANDUAN BUTANG TINDAKAN ---
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("3.0 PANDUAN BUTANG TINDAKAN UTAMA", 15, (doc as any).lastAutoTable.finalY + 20);

    const buttonY = (doc as any).lastAutoTable.finalY + 25;
    
    // Button 1: Bulk Import
    doc.setFillColor(255); doc.setDrawColor(200); doc.roundedRect(15, buttonY, 180, 25, 2, 2);
    doc.setFontSize(11); doc.text("Butang: Import Data (CSV)", 20, buttonY + 8);
    doc.setFontSize(9); doc.setFont("helvetica", "normal");
    doc.text("Digunakan di halaman 'Bulk Import'. Membolehkan anda memuat naik senarai murid dari Excel/CSV.", 20, buttonY + 15);
    doc.text("PENTING: Pastikan susunan lajur mengikut templat yang disediakan.", 20, buttonY + 20);

    // Button 2: Sahkan Laporan
    const btn2Y = buttonY + 30;
    doc.roundedRect(15, btn2Y, 180, 25, 2, 2);
    doc.setFontSize(11); doc.setFont("helvetica", "bold"); doc.text("Butang: Terima Laporan / Sahkan", 20, btn2Y + 8);
    doc.setFontSize(9); doc.setFont("helvetica", "normal");
    doc.text("Terdapat di dalam 'Peti Masuk'. Tekan butang ini jika laporan guru adalah lengkap.", 20, btn2Y + 15);
    doc.text("Laporan yang disahkan akan dikunci dan tidak boleh diubah oleh guru lagi.", 20, btn2Y + 20);

    // Button 3: Jana Pakej
    const btn3Y = btn2Y + 30;
    doc.roundedRect(15, btn3Y, 180, 25, 2, 2);
    doc.setFontSize(11); doc.setFont("helvetica", "bold"); doc.text("Butang: Jana & Hantar (Ke PK)", 20, btn3Y + 8);
    doc.setFontSize(9); doc.setFont("helvetica", "normal");
    doc.text("Fungsi ini menggabungkan semua laporan unit menjadi satu fail PDF utama.", 20, btn3Y + 15);
    doc.text("Digunakan pada setiap hujung bulan untuk tujuan pelaporan rasmi kepada pentadbir.", 20, btn3Y + 20);

    // Save PDF
    doc.save("Manual_Lengkap_Setiausaha_SRKS_v2.pdf");
    setIsDownloading(false);
  };

  const faqsSecretary = [
    {
      question: "Bagaimana jika guru penasihat salah hantar laporan?",
      answer: "Anda boleh pergi ke 'Peti Masuk', buka laporan tersebut, dan klik butang 'Perlu Baiki'. Masukkan ulasan pembetulan, dan laporan akan dipulangkan kepada dashboard guru tersebut untuk disunting."
    },
    {
      question: "Adakah saya perlu masukkan nama murid satu per satu?",
      answer: "Tidak perlu. Gunakan menu 'Bulk Import' untuk memuat naik fail CSV/Excel senarai murid dari APDM. Sistem akan mendaftarkan mereka secara automatik mengikut kelas dan unit."
    },
    {
      question: "Bagaimana cara mencetak buku laporan akhir tahun?",
      answer: "Pergi ke menu 'Hantar ke PK'. Klik 'Pratonton Buku' untuk melihat draf. Kemudian klik 'Jana & Hantar' untuk sistem menggabungkan semua laporan unit menjadi satu fail PDF lengkap."
    },
    {
      question: "Bolehkah saya menyunting minit mesyuarat yang telah disimpan?",
      answer: "Ya, selagi minit tersebut berstatus 'Draft', anda boleh menyuntingnya di menu 'Minit Mesyuarat'. Jika telah disahkan, anda perlu membatalkan pengesahan dahulu."
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">
             Pusat Rujukan Setiausaha
           </h2>
           <p className="text-slate-500">
             Panduan lengkap pengurusan sistem kokurikulum dan dokumentasi rasmi.
           </p>
        </div>
      </div>

      {/* Featured Manual Section - VISUAL & PROFESSIONAL DESIGN */}
      <div className="rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden bg-gradient-to-br from-indigo-700 via-purple-700 to-indigo-900 group">
         {/* Decorative Background */}
         <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-white opacity-5 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-1000"></div>
         <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-indigo-400 opacity-10 rounded-full blur-3xl"></div>

         <div className="relative z-10 flex flex-col lg:flex-row items-center gap-10">
            <div className="p-6 bg-white/10 backdrop-blur-md rounded-[2rem] border border-white/20 shadow-xl flex flex-col items-center text-center w-full lg:w-auto">
                <BookOpen size={64} className="text-indigo-200 mb-4 drop-shadow-md" />
                <p className="font-black text-xs uppercase tracking-[0.2em] text-indigo-200">Dokumen Rasmi</p>
            </div>
            
            <div className="flex-1 text-center lg:text-left space-y-4">
                <h3 className="text-3xl font-black leading-tight tracking-tight">Manual Pengguna Lengkap <br/><span className="text-indigo-300">Edisi Setiausaha 2026</span></h3>
                <p className="text-indigo-100 text-sm leading-relaxed max-w-xl mx-auto lg:mx-0 font-medium">
                    Dokumen PDF ini mengandungi panduan visual langkah demi langkah penggunaan dashboard. Termasuk rajah antaramuka, fungsi setiap butang, dan carta aliran kerja dari pendaftaran murid hingga pelaporan akhir.
                </p>
                
                <div className="flex flex-wrap gap-4 justify-center lg:justify-start pt-2">
                    <button 
                      onClick={generateSecretaryManual}
                      disabled={isDownloading}
                      className="px-8 py-4 bg-white text-indigo-900 font-bold rounded-2xl shadow-xl hover:bg-indigo-50 transition-all flex items-center justify-center gap-3 transform active:scale-95 disabled:opacity-80"
                    >
                      {isDownloading ? (
                          <><Loader size={20} className="animate-spin" /> Menjana PDF...</>
                      ) : (
                          <><Printer size={20} /> Muat Turun Buku Manual</>
                      )}
                    </button>
                    <div className="flex items-center gap-2 px-6 py-4 border border-white/20 rounded-2xl text-indigo-100 text-xs font-bold uppercase tracking-widest bg-white/5">
                        <LayoutDashboard size={16} /> Termasuk Visual Dashboard
                    </div>
                </div>
            </div>
         </div>
      </div>

      {/* Quick Access Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-lg transition-all group cursor-pointer relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600 mb-6 group-hover:bg-orange-600 group-hover:text-white transition-colors shadow-sm">
                   <AlertCircle size={28} />
                </div>
                <h3 className="font-bold text-slate-800 text-xl mb-2">Lapor Isu Teknikal</h3>
                <p className="text-sm text-slate-500 mb-6 font-medium">Sistem perlahan atau terdapat ralat (bug)? Laporkan terus kepada pasukan ICT.</p>
                <button className="text-orange-600 font-black text-xs uppercase tracking-widest flex items-center gap-2 group-hover:gap-3 transition-all">
                   Buka Tiket Aduan <ExternalLink size={14}/>
                </button>
            </div>
         </div>

         <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-lg transition-all group cursor-pointer relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors shadow-sm">
                   <MessageCircle size={28} />
                </div>
                <h3 className="font-bold text-slate-800 text-xl mb-2">Talian Bantuan Admin</h3>
                <p className="text-sm text-slate-500 mb-6 font-medium">Perlukan bantuan penetapan akaun guru atau akses unit baru?</p>
                <button className="text-blue-600 font-black text-xs uppercase tracking-widest flex items-center gap-2 group-hover:gap-3 transition-all">
                   Hubungi Admin <ExternalLink size={14}/>
                </button>
            </div>
         </div>
      </div>

      {/* FAQ Section */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
         <div className="p-8 border-b border-slate-50 bg-slate-50/30">
            <h3 className="font-black text-slate-800 text-xl tracking-tight">Soalan Lazim (Q&A)</h3>
            <p className="text-sm text-slate-500 font-medium mt-1">Jawapan pantas untuk persoalan utama Setiausaha.</p>
         </div>
         
         <div className="divide-y divide-slate-50">
            {faqsSecretary.map((faq, index) => (
                <div key={index} className="group">
                <button 
                    onClick={() => setOpenIndex(openIndex === index ? null : index)}
                    className="w-full flex items-center justify-between p-8 text-left hover:bg-slate-50 transition-colors focus:outline-none"
                >
                    <div className="flex gap-6 items-start">
                        <span className="font-black text-indigo-200 text-2xl group-hover:text-indigo-500 transition-colors leading-none">0{index + 1}</span>
                        <span className="font-bold text-slate-700 text-lg leading-tight pt-1">{faq.question}</span>
                    </div>
                    {openIndex === index ? 
                        <ChevronUp size={24} className="text-indigo-600 shrink-0" /> : 
                        <ChevronDown size={24} className="text-slate-400 group-hover:text-slate-600 shrink-0" />
                    }
                </button>
                {openIndex === index && (
                    <div className="px-8 pb-8 ml-[4.5rem] text-slate-600 text-sm leading-relaxed font-medium animate-fade-in border-l-4 border-indigo-100 pl-6">
                        {faq.answer}
                    </div>
                )}
                </div>
            ))}
         </div>
      </div>
      
      {/* Footer Note */}
      <div className="text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-8">
          Sistem Pengurusan Kokurikulum SRKS v2.0 &bull; Dibangunkan oleh Unit ICT Sekolah
      </div>
    </div>
  );
};
