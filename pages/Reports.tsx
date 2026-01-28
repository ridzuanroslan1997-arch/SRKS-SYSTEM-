import React, { useState, useRef } from 'react';
import { FileText, Download, Clock, CheckCircle, FileBarChart, Image as ImageIcon, Plus, X, UploadCloud, ChevronLeft, Calendar, ChevronDown, Loader, Eye } from 'lucide-react';
import { Report } from '../types';
import { useEvidence, EvidenceCategory } from '../context/EvidenceContext';
import { useData } from '../context/DataContext';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const Reports = () => {
  const { addEvidence } = useEvidence(); // Use Context
  const { reports, addReport, activities } = useData(); // Use Global Data & Activities
  const [view, setView] = useState<'list' | 'create'>('list');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  
  // State untuk melihat laporan (Modal View)
  const [viewingReport, setViewingReport] = useState<Report | null>(null);

  // State untuk Laporan Bergambar (Input Form)
  const [reportTitle, setReportTitle] = useState('');
  const [reportDesc, setReportDesc] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper: Convert File to Base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  // Fungsi: Handle Upload Gambar
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files) as File[];
      const remainingSlots = 5 - images.length;

      if (remainingSlots <= 0) {
        alert("Maaf, maksimum 5 gambar sahaja dibenarkan.");
        return;
      }

      const filesToAdd = filesArray.slice(0, remainingSlots);
      
      // Create local preview URLs
      const newPreviews = filesToAdd.map(file => URL.createObjectURL(file));

      setImages([...images, ...filesToAdd]);
      setPreviewUrls([...previewUrls, ...newPreviews]);
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    const newPreviews = [...previewUrls];
    
    // Revoke URL to prevent memory leak
    URL.revokeObjectURL(newPreviews[index]);

    newImages.splice(index, 1);
    newPreviews.splice(index, 1);

    setImages(newImages);
    setPreviewUrls(newPreviews);
  };

  // --- PDF DOWNLOAD LOGIC ---
  const handleDownloadPDF = async (report: Report) => {
    setDownloadingId(report.id);
    
    // Simulate short processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.width;

        // 1. Header Standard Sekolah
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text("SEKOLAH KEBANGSAAN RUMAH KEDAI (SRKS)", pageWidth / 2, 20, { align: "center" });
        doc.setFontSize(12);
        doc.text("UNIT KOKURIKULUM - PENGAKAP", pageWidth / 2, 27, { align: "center" });
        doc.setLineWidth(0.5);
        doc.line(20, 32, pageWidth - 20, 32);

        // 2. Report Info
        doc.setFontSize(16);
        doc.text(report.title.toUpperCase(), pageWidth / 2, 45, { align: "center" });
        
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100);
        doc.text(`Tarikh Dijana: ${report.generatedDate}`, pageWidth / 2, 52, { align: "center" });
        doc.text(`Jenis Laporan: ${report.type}`, pageWidth / 2, 57, { align: "center" });
        doc.setTextColor(0);

        // 3. Content Logic based on Type
        if (report.type === 'Activity Summary') {
            // -- FORMAT: RINGKASAN AKTIVITI --
            
            // Statistik Ringkas
            doc.setFillColor(240, 248, 255);
            doc.roundedRect(20, 65, pageWidth - 40, 25, 3, 3, "F");
            doc.setFontSize(10);
            doc.text(`Jumlah Aktiviti: ${activities.length}`, 30, 75);
            doc.text(`Purata Kehadiran: 92%`, 30, 82);
            doc.text(`Status Unit: Aktif`, 120, 75);

            // Table
            const tableColumn = ["Tarikh", "Aktiviti", "Lokasi", "Kehadiran (%)", "Status"];
            const tableRows = activities.map(act => [
                act.date,
                act.title,
                act.location,
                `${act.attendanceRate}%`,
                act.status
            ]);

            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 100,
                theme: 'grid',
                headStyles: { fillColor: [79, 70, 229] },
            });

        } else if (report.type === 'Attendance Summary') {
            // -- FORMAT: KEHADIRAN BULANAN --

            doc.text("Analisis Kehadiran Bulanan", 20, 70);
            
            // Mock Attendance Data rows
            const mockStudents = [
                ["Ahmad bin Ali", "6 Mawar", "100%", "Hadir"],
                ["Siti Aminah", "6 Melur", "100%", "Hadir"],
                ["Chong Wei", "6 Anggerik", "80%", "Hadir"],
                ["Muthusamy", "5 Bestari", "0%", "Tidak Hadir (Sakit)"],
                ["Nurul Izzah", "4 Cerdik", "100%", "Hadir"]
            ];

            autoTable(doc, {
                head: [["Nama Murid", "Kelas", "% Kehadiran", "Status Terkini"]],
                body: mockStudents,
                startY: 80,
                theme: 'striped',
                headStyles: { fillColor: [22, 163, 74] }, // Green header
            });

        } else if (report.type === 'Unit Report') {
            // -- FORMAT: LAPORAN BERGAMBAR (PHOTO REPORT) --
            
            let yPos = 70;

            // Description Box
            doc.setFontSize(11);
            doc.setFont("helvetica", "bold");
            doc.text("1.0 KETERANGAN AKTIVITI", 20, yPos);
            yPos += 7;
            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            
            // Use Actual Description or Fallback
            const desc = report.description || "Tiada keterangan disediakan.";
            const splitDesc = doc.splitTextToSize(desc, pageWidth - 40);
            doc.text(splitDesc, 20, yPos);
            
            // Calculate height of text to push images down
            const textHeight = splitDesc.length * 5; 
            yPos += textHeight + 15;

            // Images Layout
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.text("2.0 LAMPIRAN GAMBAR", 20, yPos);
            yPos += 10;

            if (report.images && report.images.length > 0) {
                // Render Actual Images
                const imgWidth = 80;
                const imgHeight = 60;
                const margin = 10;
                let xPos = 20;

                report.images.forEach((imgData, index) => {
                    // Check for page overflow
                    if (yPos + imgHeight > 280) {
                        doc.addPage();
                        yPos = 20;
                    }

                    try {
                        doc.addImage(imgData, 'JPEG', xPos, yPos, imgWidth, imgHeight);
                        doc.setFontSize(9);
                        doc.setTextColor(100);
                        doc.text(`Gambar ${index + 1}`, xPos + (imgWidth/2), yPos + imgHeight + 5, { align: "center" });
                        doc.setTextColor(0);
                    } catch (err) {
                        console.error("Error adding image to PDF", err);
                        // Fallback placeholder if image data is corrupt
                        doc.setDrawColor(200);
                        doc.setFillColor(245);
                        doc.rect(xPos, yPos, imgWidth, imgHeight, "FD");
                        doc.text("Ralat Imej", xPos + (imgWidth/2), yPos + 30, { align: "center" });
                    }

                    // Move grid logic
                    if ((index + 1) % 2 === 0) {
                        xPos = 20; // Reset X
                        yPos += imgHeight + 15; // Move Y down
                    } else {
                        xPos += imgWidth + margin; // Move X right
                    }
                });
            } else {
                // Placeholder if no images found
                doc.setFontSize(10);
                doc.setTextColor(150);
                doc.text("(Tiada gambar dilampirkan)", 20, yPos + 5);
            }
        }

        // Footer
        const totalPages = doc.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(150);
            doc.text("Dijana oleh Sistem SRKS", 20, 290);
            doc.text(`Mukasurat ${i} dari ${totalPages}`, pageWidth - 20, 290, { align: "right" });
        }

        // Save File
        const cleanTitle = report.title.replace(/[^a-zA-Z0-9]/g, '_');
        doc.save(`${cleanTitle}.pdf`);

    } catch (error) {
        console.error("PDF Error:", error);
        alert("Ralat menjana PDF.");
    } finally {
        setDownloadingId(null);
    }
  };


  const handleGenerate = async () => {
      if (selectedType === 'photo' && images.length === 0) {
          alert("Sila muat naik sekurang-kurangnya 1 gambar.");
          return;
      }

      setGenerating(true);

      // Convert Images to Base64
      const base64Images: string[] = [];
      if (selectedType === 'photo') {
          for (const file of images) {
              try {
                  const base64 = await fileToBase64(file);
                  base64Images.push(base64);
              } catch (e) {
                  console.error("Failed to convert image", e);
              }
          }
      }
      
      // Simulasi Generate & Auto-Save to Evidence
      setTimeout(() => {
          setGenerating(false);
          
          // Determine Category and Filename based on selection
          let evidenceCategory: EvidenceCategory = 'photo';
          let fileType: 'document' | 'image' = 'document';
          let finalTitle = reportTitle;

          if (!finalTitle) finalTitle = `Laporan ${selectedType} - ${new Date().toLocaleDateString()}`;

          if (selectedType === 'photo') {
             evidenceCategory = 'photo';
             fileType = 'document'; // Assuming it generates a PDF compiling images
          } else if (selectedType === 'activity') {
             evidenceCategory = 'activity';
          } else if (selectedType === 'attendance') {
             evidenceCategory = 'attendance';
          } else if (selectedType === 'full') {
             evidenceCategory = 'full';
          }

          // 1. Add to Evidence Context (Auto-Save to correct folder)
          addEvidence({
             id: Date.now().toString(),
             title: `${finalTitle}.pdf`,
             category: evidenceCategory,
             type: fileType,
             date: new Date().toISOString().split('T')[0],
             activity: 'Dijana Automatik',
             size: '1.2 MB',
             sizeValue: 1.2
          });
          
          // 2. Add to Global Report History (WITH CONTENT)
          const newReport: Report = {
              id: `R${Date.now()}`,
              title: finalTitle,
              type: selectedType === 'photo' ? 'Unit Report' : selectedType === 'attendance' ? 'Attendance Summary' : 'Activity Summary',
              generatedDate: new Date().toISOString().split('T')[0],
              status: 'Ready',
              description: reportDesc, // Store description
              images: base64Images // Store actual images
          };
          addReport(newReport); // Update global state

          alert(`Laporan berjaya dijana dan disimpan secara automatik ke dalam folder Bukti/Lampiran (${evidenceCategory})!`);

          // Reset Form
          setView('list');
          setSelectedType(null);
          setImages([]);
          setPreviewUrls([]);
          setReportTitle('');
          setReportDesc('');

      }, 1500);
  };

  const handleBack = () => {
    if (selectedType) {
        // Jika sedang dalam form laporan, kembali ke pilihan jenis laporan
        setSelectedType(null);
    } else {
        // Jika di menu pilihan laporan, kembali ke senarai utama
        setView('list');
    }
  };

  // Paparan: Senarai Laporan (Dashboard Laporan)
  if (view === 'list') {
    return (
      <div className="space-y-6 animate-fade-in relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
           <div>
             <h2 className="text-2xl font-bold text-slate-800">Laporan Unit</h2>
             <p className="text-slate-500 text-sm">Urus, jana dan muat turun laporan rasmi unit anda.</p>
           </div>
           <button 
             onClick={() => setView('create')}
             className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors flex items-center gap-2"
           >
             <Plus size={20} /> Buat Laporan Baru
           </button>
        </div>

        {/* Ringkasan Cepat */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-green-600">
                 <FileText size={24} />
              </div>
              <div>
                 <p className="text-slate-500 text-xs font-bold uppercase">Laporan Dijana</p>
                 <p className="text-2xl font-bold text-slate-800">{reports.length}</p>
              </div>
           </div>
           {/* Placeholder stats */}
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                 <Clock size={24} />
              </div>
              <div>
                 <p className="text-slate-500 text-xs font-bold uppercase">Terkini</p>
                 <p className="text-sm font-bold text-slate-800">2026</p>
              </div>
           </div>
        </div>

        {/* Jadual Sejarah */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">Sejarah Laporan</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50">
                      <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Nama Laporan</th>
                      <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Jenis Format</th>
                      <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Tarikh Dijana</th>
                      <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
                      <th className="p-4 text-xs font-semibold text-slate-500 uppercase text-right">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                      {reports.map(report => (
                          <tr key={report.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 font-medium text-slate-800">
                                <div className="flex items-center gap-2">
                                   <FileText size={16} className="text-slate-400"/>
                                   {report.title}
                                </div>
                              </td>
                              <td className="p-4 text-sm text-slate-600">
                                {report.type === 'Attendance Summary' && 'Kehadiran Bulanan'}
                                {report.type === 'Activity Summary' && 'Ringkasan Aktiviti'}
                                {report.type === 'Unit Report' && 'Laporan Penuh / Bergambar'}
                              </td>
                              <td className="p-4 text-sm text-slate-500 flex items-center gap-1">
                                  <Clock size={14} /> {report.generatedDate}
                              </td>
                              <td className="p-4">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
                                      <CheckCircle size={12} /> {report.status === 'Ready' ? 'Sedia' : 'Diproses'}
                                  </span>
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  {/* View Button */}
                                  <button
                                    onClick={() => setViewingReport(report)}
                                    className="text-slate-500 hover:text-indigo-600 hover:bg-slate-100 p-2 rounded-lg transition-colors flex items-center gap-1"
                                    title="Lihat Laporan"
                                  >
                                    <Eye size={16} />
                                  </button>

                                  {/* Download Button */}
                                  <button 
                                    onClick={() => handleDownloadPDF(report)}
                                    disabled={downloadingId === report.id}
                                    className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50"
                                    title="Muat Turun PDF"
                                  >
                                      {downloadingId === report.id ? <Loader size={16} className="animate-spin" /> : <Download size={16} />}
                                      <span className="text-xs font-bold hidden sm:inline">{downloadingId === report.id ? '...' : 'PDF'}</span>
                                  </button>
                                </div>
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
            </div>
        </div>

        {/* Modal View Report */}
        {viewingReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
             <div className="bg-slate-100 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden animate-slide-up max-h-[90vh] flex flex-col">
                <div className="bg-white px-6 py-4 border-b border-slate-200 flex justify-between items-center sticky top-0 z-10">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 leading-tight">Pratonton Dokumen</h3>
                        <p className="text-slate-500 text-xs mt-1">{viewingReport.title}</p>
                    </div>
                    <button onClick={() => setViewingReport(null)} className="text-slate-400 hover:text-slate-800 transition-colors p-1 bg-slate-50 rounded-full border border-slate-200 hover:bg-slate-100">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-8 overflow-y-auto bg-slate-100 flex justify-center">
                    {/* PAPER VISUALIZATION */}
                    <div className="bg-white w-full max-w-[21cm] min-h-[29.7cm] shadow-xl p-[2cm] relative text-slate-900">
                        {/* Header Sekolah (Standard KPM Style) */}
                        <div className="text-center mb-8 border-b-2 border-black pb-4">
                            <h2 className="font-bold text-lg uppercase">Sekolah Kebangsaan Rumah Kedai (SRKS)</h2>
                            <h3 className="font-semibold text-base uppercase">Unit Kokurikulum - Pengakap</h3>
                            <p className="text-xs mt-1">Laporan Dijana Secara Digital</p>
                        </div>

                        {/* Title Section */}
                        <div className="text-center mb-8">
                            <h1 className="font-bold text-xl uppercase mb-2">{viewingReport.title}</h1>
                            <div className="flex justify-center gap-4 text-xs font-medium text-slate-500">
                                <span>Tarikh: {viewingReport.generatedDate}</span>
                                <span>|</span>
                                <span>Jenis: {viewingReport.type}</span>
                            </div>
                        </div>

                        {/* --- CONTENT BASED ON TYPE --- */}
                        
                        {/* 1. ACTIVITY SUMMARY TABLE */}
                        {viewingReport.type === 'Activity Summary' && (
                           <div className="space-y-6">
                              <div className="grid grid-cols-3 gap-4 mb-6">
                                 <div className="bg-slate-50 p-3 border border-slate-200 text-center">
                                    <div className="text-xs font-bold text-slate-500 uppercase">Jumlah Aktiviti</div>
                                    <div className="text-xl font-bold text-slate-800">{activities.length}</div>
                                 </div>
                                 <div className="bg-slate-50 p-3 border border-slate-200 text-center">
                                    <div className="text-xs font-bold text-slate-500 uppercase">Purata Kehadiran</div>
                                    <div className="text-xl font-bold text-slate-800">92%</div>
                                 </div>
                                 <div className="bg-slate-50 p-3 border border-slate-200 text-center">
                                    <div className="text-xs font-bold text-slate-500 uppercase">Status</div>
                                    <div className="text-xl font-bold text-green-600">Aktif</div>
                                 </div>
                              </div>

                              <table className="w-full text-left border border-slate-300 text-sm">
                                 <thead className="bg-slate-100">
                                    <tr>
                                       <th className="border border-slate-300 p-2">Tarikh</th>
                                       <th className="border border-slate-300 p-2">Aktiviti</th>
                                       <th className="border border-slate-300 p-2">Lokasi</th>
                                       <th className="border border-slate-300 p-2 text-center">% Kehadiran</th>
                                    </tr>
                                 </thead>
                                 <tbody>
                                    {activities.map((act, idx) => (
                                       <tr key={idx}>
                                          <td className="border border-slate-300 p-2">{act.date}</td>
                                          <td className="border border-slate-300 p-2 font-medium">{act.title}</td>
                                          <td className="border border-slate-300 p-2">{act.location}</td>
                                          <td className="border border-slate-300 p-2 text-center">{act.attendanceRate}%</td>
                                       </tr>
                                    ))}
                                 </tbody>
                              </table>
                           </div>
                        )}

                        {/* 2. ATTENDANCE SUMMARY TABLE */}
                        {viewingReport.type === 'Attendance Summary' && (
                            <div className="space-y-6">
                               <p className="text-sm">Berikut adalah rekod kehadiran murid bagi bulan yang dipilih.</p>
                               <table className="w-full text-left border border-slate-300 text-sm">
                                 <thead className="bg-slate-100">
                                    <tr>
                                       <th className="border border-slate-300 p-2">Bil</th>
                                       <th className="border border-slate-300 p-2">Nama Murid</th>
                                       <th className="border border-slate-300 p-2">Kelas</th>
                                       <th className="border border-slate-300 p-2 text-center">% Kehadiran</th>
                                       <th className="border border-slate-300 p-2 text-center">Status</th>
                                    </tr>
                                 </thead>
                                 <tbody>
                                    {[
                                       {name: "Ahmad bin Ali", class: "6 Mawar", rate: "100%", status: "Hadir"},
                                       {name: "Siti Aminah", class: "6 Melur", rate: "100%", status: "Hadir"},
                                       {name: "Chong Wei", class: "6 Anggerik", rate: "80%", status: "Hadir"},
                                       {name: "Muthusamy", class: "5 Bestari", rate: "0%", status: "Sakit"},
                                       {name: "Nurul Izzah", class: "4 Cerdik", rate: "100%", status: "Hadir"}
                                    ].map((stu, idx) => (
                                       <tr key={idx}>
                                          <td className="border border-slate-300 p-2 text-center">{idx + 1}</td>
                                          <td className="border border-slate-300 p-2 font-medium">{stu.name}</td>
                                          <td className="border border-slate-300 p-2">{stu.class}</td>
                                          <td className="border border-slate-300 p-2 text-center">{stu.rate}</td>
                                          <td className="border border-slate-300 p-2 text-center">{stu.status}</td>
                                       </tr>
                                    ))}
                                 </tbody>
                              </table>
                            </div>
                        )}

                        {/* 3. PHOTO REPORT VIEW */}
                        {viewingReport.type === 'Unit Report' && (
                           <>
                               <div className="mb-8">
                                   <h4 className="font-bold text-sm uppercase mb-2 border-b border-slate-300 pb-1">1.0 Keterangan Aktiviti</h4>
                                   <p className="text-sm whitespace-pre-wrap leading-relaxed text-justify">
                                       {viewingReport.description || "Tiada keterangan disediakan."}
                                   </p>
                               </div>

                               <div>
                                   <h4 className="font-bold text-sm uppercase mb-4 border-b border-slate-300 pb-1">2.0 Lampiran Gambar</h4>
                                   {viewingReport.images && viewingReport.images.length > 0 ? (
                                       <div className="grid grid-cols-2 gap-6">
                                           {viewingReport.images.map((img, idx) => (
                                               <div key={idx} className="flex flex-col items-center">
                                                   <div className="w-full aspect-video border border-slate-300 p-1 bg-white">
                                                       <img src={img} alt={`Lampiran ${idx}`} className="w-full h-full object-cover" />
                                                   </div>
                                                   <span className="text-xs mt-2 italic text-slate-500">Gambar {idx + 1}</span>
                                               </div>
                                           ))}
                                       </div>
                                   ) : (
                                       <p className="text-sm text-slate-400 italic text-center py-8 border border-dashed border-slate-300">Tiada gambar dilampirkan.</p>
                                   )}
                               </div>
                           </>
                        )}

                        {/* Footer in Paper */}
                        <div className="absolute bottom-8 left-8 right-8 border-t border-slate-300 pt-2 flex justify-between text-[10px] text-slate-400">
                           <span>Dicetak melalui Sistem SRKS</span>
                           <span>{viewingReport.id}</span>
                        </div>
                    </div>
                </div>

                <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-end gap-3 sticky bottom-0 z-10">
                    <button onClick={() => setViewingReport(null)} className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-100 transition-colors">
                        Tutup
                    </button>
                    <button 
                       onClick={() => handleDownloadPDF(viewingReport)}
                       disabled={downloadingId === viewingReport.id}
                       className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 flex items-center gap-2 disabled:opacity-70"
                    >
                       {downloadingId === viewingReport.id ? <Loader size={16} className="animate-spin" /> : <Download size={18} />}
                       Muat Turun PDF Asal
                    </button>
                </div>
             </div>
          </div>
        )}
      </div>
    );
  }

  // Paparan: Buat Laporan Baru (Wizard)
  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
       <button 
         onClick={handleBack}
         className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors font-medium text-sm"
       >
         <ChevronLeft size={18} /> {selectedType ? 'Kembali' : 'Kembali ke Senarai'}
       </button>

       <div>
         <h2 className="text-2xl font-bold text-slate-800">Jana Laporan Baru</h2>
         <p className="text-slate-500">Pilih format laporan yang ingin dijana.</p>
       </div>

       {!selectedType ? (
         // Langkah 1: Pilih Jenis Laporan
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div 
              onClick={() => setSelectedType('photo')}
              className="bg-white p-6 rounded-2xl border-2 border-slate-100 hover:border-indigo-600 hover:shadow-md cursor-pointer transition-all group"
            >
               <div className="w-14 h-14 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <ImageIcon size={28} />
               </div>
               <h3 className="font-bold text-slate-800 text-lg mb-2">Laporan Bergambar</h3>
               <p className="text-slate-500 text-sm">Buat laporan aktiviti khusus dengan memuat naik sehingga 5 keping gambar beserta keterangan.</p>
            </div>

            <div 
              onClick={() => setSelectedType('activity')}
              className="bg-white p-6 rounded-2xl border-2 border-slate-100 hover:border-blue-500 hover:shadow-md cursor-pointer transition-all group"
            >
               <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-4 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <FileBarChart size={28} />
               </div>
               <h3 className="font-bold text-slate-800 text-lg mb-2">Ringkasan Aktiviti</h3>
               <p className="text-slate-500 text-sm">Sistem akan menjana senarai semua aktiviti yang telah dijalankan mengikut bulan atau penggal.</p>
            </div>

            <div 
              onClick={() => setSelectedType('attendance')}
              className="bg-white p-6 rounded-2xl border-2 border-slate-100 hover:border-green-500 hover:shadow-md cursor-pointer transition-all group"
            >
               <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center text-green-600 mb-4 group-hover:bg-green-500 group-hover:text-white transition-colors">
                  <CheckCircle size={28} />
               </div>
               <h3 className="font-bold text-slate-800 text-lg mb-2">Kehadiran Bulanan</h3>
               <p className="text-slate-500 text-sm">Jana statistik kehadiran penuh murid untuk bulan yang dipilih.</p>
            </div>

            <div 
              onClick={() => setSelectedType('full')}
              className="bg-white p-6 rounded-2xl border-2 border-slate-100 hover:border-purple-500 hover:shadow-md cursor-pointer transition-all group"
            >
               <div className="w-14 h-14 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 mb-4 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                  <FileText size={28} />
               </div>
               <h3 className="font-bold text-slate-800 text-lg mb-2">Laporan Penuh Unit</h3>
               <p className="text-slate-500 text-sm">Laporan komprehensif merangkumi aktiviti, pencapaian dan kehadiran (biasanya untuk akhir tahun).</p>
            </div>
         </div>
       ) : (
         // Langkah 2: Isi Borang (Dynamic based on Type)
         <div className="animate-fade-in">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6 flex justify-between items-center">
               <div>
                  <h3 className="text-xl font-bold text-slate-800">
                     {selectedType === 'photo' && 'Laporan Bergambar'}
                     {selectedType === 'activity' && 'Jana Ringkasan Aktiviti'}
                     {selectedType === 'attendance' && 'Jana Laporan Kehadiran'}
                     {selectedType === 'full' && 'Laporan Penuh Unit'}
                  </h3>
                  <p className="text-slate-500 text-sm mt-1">Sila isi maklumat yang diperlukan.</p>
               </div>
               <div className="px-3 py-1 bg-slate-100 rounded-lg text-xs font-bold text-slate-600 uppercase">
                  {selectedType === 'photo' ? 'Format Manual' : 'Format Auto'}
               </div>
            </div>

            <div className="space-y-6">
               {/* --- LAPORAN BERGAMBAR (SPECIAL LAYOUT) --- */}
               {selectedType === 'photo' ? (
                 <>
                   {/* Card 1: Pilih Aktiviti (Dropdown) */}
                   <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all relative">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Pilih Aktiviti (Tajuk Laporan)</label>
                      <div className="relative">
                        <select 
                            value={reportTitle}
                            onChange={(e) => setReportTitle(e.target.value)}
                            className="w-full bg-transparent outline-none text-slate-800 font-bold text-lg cursor-pointer appearance-none relative z-10"
                        >
                            <option value="">-- Sila Pilih Aktiviti --</option>
                            {activities.map(act => (
                                <option key={act.id} value={act.title}>
                                    {act.title} ({new Date(act.date).toLocaleDateString()})
                                </option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-400 z-0" size={20} />
                      </div>
                   </div>

                   {/* Card 2: Keterangan */}
                   <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Keterangan / Laporan</label>
                      <textarea 
                        rows={5}
                        className="w-full bg-transparent outline-none text-slate-700 resize-none placeholder-slate-400"
                        placeholder="Tulis ringkasan laporan di sini..."
                        value={reportDesc}
                        onChange={(e) => setReportDesc(e.target.value)}
                      />
                   </div>

                   {/* Card 3: Upload Gambar */}
                   <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-4">
                        Muat Naik Gambar <span className="text-slate-400 font-normal">(Maksimum 5 keping)</span>
                      </label>
                      
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                         {previewUrls.map((url, idx) => (
                           <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group">
                              <img src={url} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                              <button 
                                onClick={() => removeImage(idx)}
                                className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X size={12} />
                              </button>
                           </div>
                         ))}
                         
                         {images.length < 5 && (
                           <div 
                             onClick={() => fileInputRef.current?.click()}
                             className="aspect-square rounded-xl border-2 border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50 flex flex-col items-center justify-center text-slate-400 cursor-pointer transition-colors"
                           >
                              <UploadCloud size={24} className="mb-2" />
                              <span className="text-xs font-semibold">Tambah</span>
                              <span className="text-[10px]">{images.length}/5</span>
                           </div>
                         )}
                      </div>

                      {/* Native File Input for Device Gallery Access */}
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        accept="image/*" 
                        multiple
                        className="hidden"
                      />
                   </div>
                 </>
               ) : (
                   /* --- OTHER REPORTS (STANDARD FIELDS) --- */
                   <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                        {/* Common Field: Title */}
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Tajuk Laporan</label>
                            <input 
                                type="text" 
                                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:border-indigo-400 outline-none" 
                                placeholder="cth: Laporan Kehadiran Oktober"
                                value={reportTitle}
                                onChange={(e) => setReportTitle(e.target.value)}
                            />
                        </div>

                        {selectedType === 'attendance' && (
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Pilih Bulan</label>
                                <select className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:border-indigo-400 outline-none bg-white">
                                    <option>Januari</option>
                                    <option>Februari</option>
                                    <option>Mac</option>
                                    <option>Oktober</option>
                                    <option>November</option>
                                    <option>Disember</option>
                                </select>
                            </div>
                        )}

                        {selectedType === 'activity' && (
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Pilih Tempoh</label>
                                <select className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:border-indigo-400 outline-none bg-white">
                                    <option>Penggal 1</option>
                                    <option>Penggal 2</option>
                                    <option>Penggal 3</option>
                                    <option>Sepanjang Tahun</option>
                                </select>
                            </div>
                        )}
                   </div>
               )}

               <div className="pt-6 flex justify-end gap-3">
                  <button 
                    onClick={() => setSelectedType(null)}
                    className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors bg-white"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={handleGenerate}
                    disabled={generating}
                    className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-70"
                  >
                     {generating ? 'Sedang Menjana...' : (
                        <>
                           <Download size={18} /> 
                           {selectedType === 'photo' ? 'Simpan & Hantar ke Bukti' : 'Jana & Simpan'}
                        </>
                     )}
                  </button>
               </div>
            </div>
         </div>
       )}
    </div>
  );
};