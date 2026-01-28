
import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, FileText, ExternalLink, Download, BookOpen, MessageCircle, AlertCircle, Loader, ShieldCheck, Database, Inbox, Send, LayoutDashboard, Printer } from 'lucide-react';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const PKHelp = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [isDownloading, setIsDownloading] = useState(false);

  // --- PDF GENERATION LOGIC (PK SPECIALIZED) ---
  const generatePKManual = async () => {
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
        doc.text(`MODUL PENTADBIR: ${title}`, 15, 18);

        // Footer
        doc.setDrawColor(200);
        doc.line(15, pageHeight - 15, pageWidth - 15, pageHeight - 15);
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.text("Dokumen Kawalan Dalaman Sekolah - Sulit & Persendirian", 15, pageHeight - 10);
        doc.text(`Muka Surat ${pageNo}`, pageWidth - 20, pageHeight - 10, { align: 'right' });
    };

    // --- MUKA 1: KULIT BUKU (COVER) ---
    doc.setFillColor(79, 70, 229); // Indigo 600 (Matching Teacher Theme in PDF Cover too)
    doc.rect(0, 0, pageWidth, pageHeight, "F");
    
    // Decorative Elements
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(1);
    doc.rect(15, 15, pageWidth - 30, pageHeight - 30);
    
    doc.setTextColor(255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(32);
    doc.text("BUKU PANDUAN", pageWidth / 2, 100, { align: "center" });
    doc.text("PENGURUSAN", pageWidth / 2, 115, { align: "center" });
    
    doc.setFontSize(16);
    doc.setFont("helvetica", "normal");
    doc.text("SISTEM PENGURUSAN KOKURIKULUM DIGITAL", pageWidth / 2, 130, { align: "center" });
    
    doc.setLineWidth(2);
    doc.line(pageWidth / 2 - 40, 140, pageWidth / 2 + 40, 140);

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("EDISI PENOLONG KANAN KOKURIKULUM", pageWidth / 2, 155, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Versi 2.0 (2026/2027)", pageWidth / 2, 250, { align: "center" });
    doc.text("Sekolah Kebangsaan Rumah Kedai (SRKS)", pageWidth / 2, 255, { align: "center" });

    // --- MUKA 2: DASHBOARD AUDIT ---
    doc.addPage();
    addPageLayout(2, "Fungsi Papan Pemuka & Audit");
    doc.setTextColor(0);

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("1.0 PAPAN PEMUKA EKSEKUTIF", 15, 40);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Papan pemuka PK Kokurikulum direka untuk pemantauan tahap tinggi dan pengurusan risiko.", 15, 48);

    autoTable(doc, {
        startY: 55,
        head: [['Komponen', 'Fungsi Utama', 'Tindakan']],
        body: [
            ['KPI Semasa', 'Memaparkan peratusan kehadiran sekolah dan skor audit.', 'Pantau trend kenaikan/penurunan.'],
            ['Laporan Masuk', 'Senarai laporan yang dihantar oleh Setiausaha untuk kelulusan.', 'Klik untuk semak dan sahkan.'],
            ['Unit Berisiko', 'Unit yang gagal mencapai KPI kehadiran atau laporan.', 'Keluarkan surat tunjuk sebab.'],
            ['Pematuhan Audit', 'Status fail induk unit (Perlembagaan, Takwim, dll).', 'Semak "Mod Audit Aktif".']
        ],
        theme: 'grid',
        headStyles: { fillColor: [79, 70, 229] }, // Indigo
        styles: { fontSize: 9 }
    });

    // --- MUKA 3: PROSES KELULUSAN ---
    doc.addPage();
    addPageLayout(3, "Proses Pengesahan Laporan");
    
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("2.0 ALIRAN KERJA PENGESAHAN", 15, 40);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Sebagai pentadbir, anda bertanggungjawab mengesahkan laporan sebelum ia diarkibkan.", 15, 48);

    const stepsY = 55;
    doc.setDrawColor(200);
    doc.setFillColor(245, 247, 250);
    
    // Step 1
    doc.roundedRect(15, stepsY, 180, 20, 2, 2, 'F');
    doc.text("1. Terima notifikasi laporan baru di menu 'Laporan Masuk'.", 20, stepsY + 12);
    
    // Step 2
    doc.roundedRect(15, stepsY + 25, 180, 20, 2, 2, 'F');
    doc.text("2. Semak kandungan laporan. Anda boleh melihat bukti gambar dan data kehadiran.", 20, stepsY + 37);

    // Step 3
    doc.roundedRect(15, stepsY + 50, 180, 20, 2, 2, 'F');
    doc.text("3. Klik 'Luluskan & Sahkan' jika berpuas hati, atau 'Tolak' untuk pembetulan.", 20, stepsY + 62);

    // Step 4
    doc.roundedRect(15, stepsY + 75, 180, 20, 2, 2, 'F');
    doc.text("4. Laporan yang lulus akan disimpan kekal di 'Arkib Lulus'.", 20, stepsY + 87);

    // --- MUKA 4: PEMANTAUAN PRESTASI ---
    doc.addPage();
    addPageLayout(4, "Pemantauan Prestasi Guru & Unit");
    
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("3.0 ANALISIS PRESTASI", 15, 40);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Menu 'Pemantauan Unit' dan 'Prestasi Guru' memberikan data masa nyata.", 15, 48);
    doc.text("- Gunakan graf kehadiran untuk mengenalpasti corak ketidakhadiran murid.", 15, 55);
    doc.text("- Hantar peringatan (Nudge) kepada guru yang lewat menghantar laporan.", 15, 62);

    // Save PDF
    doc.save("Manual_Pengurusan_PK_Koku_SRKS.pdf");
    setIsDownloading(false);
  };

  const faqsPK = [
    {
      question: "Apakah tindakan jika unit berstatus 'Kritikal'?",
      answer: "Anda perlu menyemak menu 'Unit Berisiko'. Sistem akan menyenaraikan sebab status tersebut (contoh: Kehadiran < 50% atau Laporan tertunggak). Anda boleh mencetak surat peringatan terus dari sistem."
    },
    {
      question: "Bolehkah saya membatalkan kelulusan laporan yang telah disahkan?",
      answer: "Laporan yang telah masuk ke 'Arkib Lulus' adalah dokumen kekal dan tidak boleh dipadam oleh pengguna biasa. Sila hubungi Admin Sistem jika terdapat kesilapan teknikal yang serius."
    },
    {
      question: "Bagaimana cara menyemak prestasi guru penasihat secara individu?",
      answer: "Pergi ke menu 'Prestasi Guru'. Anda boleh melihat statistik penghantaran laporan dan kehadiran aktiviti bagi setiap guru. Anda juga boleh menghantar notifikasi peringatan secara peribadi."
    },
    {
      question: "Di mana saya boleh melihat Takwim Sekolah?",
      answer: "Menu 'Takwim Sekolah' memaparkan semua aktiviti yang telah dirancang. Sebagai PK, anda mempunyai kuasa untuk menambah, menyunting, atau membatalkan acara rasmi sekolah."
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">
             Pusat Rujukan PK Kokurikulum
           </h2>
           <p className="text-slate-500">
             Panduan lengkap pengurusan sistem kokurikulum dan dokumentasi rasmi.
           </p>
        </div>
      </div>

      {/* Featured Manual Section - MATCHING TEACHER DASHBOARD STYLE (Purple Gradient) */}
      <div className="rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden bg-gradient-to-br from-indigo-700 via-purple-700 to-indigo-900 group">
         {/* Decorative Background */}
         <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-white opacity-5 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-1000"></div>
         <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-indigo-400 opacity-10 rounded-full blur-3xl"></div>

         <div className="relative z-10 flex flex-col lg:flex-row items-center gap-10">
            <div className="p-6 bg-white/10 backdrop-blur-md rounded-[2rem] border border-white/20 shadow-xl flex flex-col items-center text-center w-full lg:w-auto">
                <BookOpen size={64} className="text-indigo-200 mb-4 drop-shadow-md" />
                <p className="font-black text-xs uppercase tracking-[0.2em] text-indigo-200">Dokumen Pentadbir</p>
            </div>
            
            <div className="flex-1 text-center lg:text-left space-y-4">
                <h3 className="text-3xl font-black leading-tight tracking-tight">Manual Pengguna Lengkap <br/><span className="text-indigo-300">Edisi Pentadbir (PK)</span></h3>
                <p className="text-indigo-100 text-sm leading-relaxed max-w-xl mx-auto lg:mx-0 font-medium">
                    Dokumen PDF ini mengandungi panduan visual khusus untuk Penolong Kanan Kokurikulum. Termasuk tatacara audit unit, proses kelulusan laporan, dan analisis data prestasi sekolah.
                </p>
                
                <div className="flex flex-wrap gap-4 justify-center lg:justify-start pt-2">
                    <button 
                      onClick={generatePKManual}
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
                        <LayoutDashboard size={16} /> Modul Audit & Pantau
                    </div>
                </div>
            </div>
         </div>
      </div>

      {/* Quick Access Cards - MATCHING TEACHER STYLE (Orange & Blue) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-lg transition-all group cursor-pointer relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600 mb-6 group-hover:bg-orange-600 group-hover:text-white transition-colors shadow-sm">
                   <AlertCircle size={28} />
                </div>
                <h3 className="font-bold text-slate-800 text-xl mb-2">Lapor Isu Teknikal</h3>
                <p className="text-sm text-slate-500 mb-6 font-medium">Jika terdapat ralat data atau masalah teknikal pada papan pemuka.</p>
                <button className="text-orange-600 font-black text-xs uppercase tracking-widest flex items-center gap-2 group-hover:gap-3 transition-all">
                   Hubungi Admin Teknikal <ExternalLink size={14}/>
                </button>
            </div>
         </div>

         <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-lg transition-all group cursor-pointer relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors shadow-sm">
                   <MessageCircle size={28} />
                </div>
                <h3 className="font-bold text-slate-800 text-xl mb-2">Bantuan Setiausaha</h3>
                <p className="text-sm text-slate-500 mb-6 font-medium">Hubungi Setiausaha Kokurikulum untuk pertanyaan mengenai laporan yang dihantar.</p>
                <button className="text-blue-600 font-black text-xs uppercase tracking-widest flex items-center gap-2 group-hover:gap-3 transition-all">
                   Direktori Staf <ExternalLink size={14}/>
                </button>
            </div>
         </div>
      </div>

      {/* FAQ Section - MATCHING TEACHER STYLE */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
         <div className="p-8 border-b border-slate-50 bg-slate-50/30">
            <h3 className="font-black text-slate-800 text-xl tracking-tight">Soalan Lazim Pentadbir (Q&A)</h3>
            <p className="text-sm text-slate-500 font-medium mt-1">Panduan pantas untuk fungsi kritikal PK Kokurikulum.</p>
         </div>
         
         <div className="divide-y divide-slate-50">
            {faqsPK.map((faq, index) => (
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
          Sistem Pengurusan Kokurikulum SRKS v2.0 &bull; Modul Pentadbir Sekolah
      </div>
    </div>
  );
};
