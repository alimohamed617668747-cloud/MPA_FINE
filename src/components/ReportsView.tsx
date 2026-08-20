import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { 
  FileSpreadsheet, 
  Printer, 
  Download, 
  Edit3,
  Eye,
  Search, 
  Calendar, 
  FileText, 
  Filter, 
  Activity,
  Award,
  Sparkles,
  Trash2,
  X,
  Save,
  Camera,
  Image as ImageIcon,
  ScanLine,
  Upload
} from 'lucide-react';
import { Violation, Warning, Fine, Payment, Appeal } from '../types';

const recordNumber = (record: any) => record.id || record.receiptNumber || record.fineId || 'N/A';
const evidencePhoto = (record: any): string =>
  record?.evidence?.photo || record?.evidencePhoto || record?.photo || '';

const escapeHtml = (value: unknown) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

const imageAsDataUrl = (source: string): Promise<string> => new Promise((resolve, reject) => {
  if (source.startsWith('data:')) return resolve(source);
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d')?.drawImage(image, 0, 0);
    try { resolve(canvas.toDataURL('image/jpeg', 0.9)); } catch (error) { reject(error); }
  };
  image.onerror = reject;
  image.src = source;
});

/**
 * Keep the payload short and human-readable. A smaller payload produces larger
 * QR modules, while labelled text gives phone cameras a useful scan result
 * instead of exposing a dense JSON object.
 */
const qrPayload = (kind: string, record: any) => {
  const detailsByKind: Record<string, Array<[string, unknown]>> = {
    Violation: [
      ['Name', record.violatorName],
      ['Violation', record.type],
      ['Date', record.date],
      ['Location', record.location],
      ['Status', record.status]
    ],
    Warning: [
      ['Name', record.employeeName],
      ['Violation', record.violationType],
      ['Level', record.warningLevel],
      ['Date', record.date],
      ['Status', record.status]
    ],
    Fine: [
      ['Name', record.violatorName],
      ['Violation', record.violationType],
      ['Amount', record.amount != null ? `${record.currency || ''} ${record.amount}`.trim() : undefined],
      ['Due date', record.dueDate],
      ['Status', record.status]
    ],
    Payment: [
      ['Name', record.violatorName],
      ['Fine No', record.fineId],
      ['Amount', record.amount != null ? `${record.currency || ''} ${record.amount}`.trim() : undefined],
      ['Paid on', record.paymentDate],
      ['Method', record.paymentMethod]
    ],
    Appeal: [
      ['Name', record.violatorName],
      ['Fine No', record.fineId],
      ['Decision', record.decision],
      ['Decision date', record.decisionDate]
    ]
  };

  const details = detailsByKind[kind] || [
    ['Name', record.violatorName || record.employeeName],
    ['Status', record.status || record.decision],
    ['Date', record.date || record.issueDate || record.paymentDate]
  ];

  return [
    'PORT FINE & VIOLATION MANAGEMENT SYSTEM',
    'OFFICIAL RECORD',
    `Type: ${kind}`,
    `Record No: ${recordNumber(record)}`,
    ...details.filter(([, value]) => value !== undefined && value !== null && value !== '')
      .map(([label, value]) => `${label}: ${String(value)}`)
  ].join('\n');
};

const qrOptions = (width: number) => ({
  width,
  margin: 4,
  errorCorrectionLevel: 'H' as const,
  color: { dark: '#071D35', light: '#FFFFFF' }
});

const QrCodeImage = ({ kind, record, size = 150 }: { kind: string; record: any; size?: number }) => {
  const [source, setSource] = useState('');
  useEffect(() => {
    QRCode.toDataURL(qrPayload(kind, record), qrOptions(Math.max(size * 2, 320)))
      .then(setSource)
      .catch(() => setSource(''));
  }, [kind, record, size]);
  return source ? (
    <img
      src={source}
      width={size}
      height={size}
      className="block bg-white p-1 [image-rendering:pixelated]"
      alt={`Scannable QR code for ${recordNumber(record)}`}
    />
  ) : null;
};

interface ReportsViewProps {
  violations: Violation[];
  warnings: Warning[];
  fines: Fine[];
  payments: Payment[];
  appeals: Appeal[];
  onUpdateViolation: (id: string, updates: Partial<Violation>) => void;
  onDeleteViolation: (id: string) => void;
  onUpdateWarning: (id: string, updates: Partial<Warning>) => void;
  onDeleteWarning: (id: string) => void;
  onUpdateFine: (id: string, updates: Partial<Fine>) => void;
  onDeleteFine: (id: string) => void;
  onUpdateAppeal: (id: string, updates: Partial<Appeal>) => void;
  onDeleteAppeal: (id: string) => void;
}

type ReportType = 
  | 'Daily Violations' 
  | 'Weekly Violations' 
  | 'Monthly Violations' 
  | 'Department Report' 
  | 'Fine Collection Report' 
  | 'Outstanding Fine Report' 
  | 'Warning Report'
  | 'Repeat Offender Report'
  | 'Appeal Report';

export default function ReportsView({
  violations,
  warnings,
  fines,
  payments,
  appeals,
  onUpdateViolation,
  onDeleteViolation,
  onUpdateWarning,
  onDeleteWarning,
  onUpdateFine,
  onDeleteFine,
  onUpdateAppeal,
  onDeleteAppeal
}: ReportsViewProps) {
  const [activeReport, setActiveReport] = useState<ReportType>('Monthly Violations');
  const [viewingRecord, setViewingRecord] = useState<{ kind: string; data: any } | null>(null);
  const [editingRecord, setEditingRecord] = useState<{ kind: string; data: any } | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerMessage, setScannerMessage] = useState('Point the camera at a PortSafe QR code.');
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerStreamRef = useRef<MediaStream | null>(null);

  // Calculation utilities
  const totalFinesValue = fines.reduce((sum, f) => sum + f.amount, 0);
  const collectedFinesValue = payments.reduce((sum, p) => sum + p.amount, 0);
  const outstandingFinesValue = totalFinesValue - collectedFinesValue;

  const handlePrintReport = () => {
    window.print();
  };

  const handleExportSimulate = (format: 'Excel' | 'CSV' | 'PDF') => {
    alert(`Exporting "${activeReport}" as ${format} spreadsheet structure...\nCompilation complete. Downloading has initialized.`);
  };

  const findScannedRecord = (rawValue: string) => {
    const kind = rawValue.match(/^Type:\s*(.+)$/mi)?.[1]?.trim();
    const id = rawValue.match(/^Record No:\s*(.+)$/mi)?.[1]?.trim();
    if (!kind || !id) return null;
    const collections: Record<string, any[]> = { Violation: violations, Warning: warnings, Fine: fines, Payment: payments, Appeal: appeals };
    const record = collections[kind]?.find(item => recordNumber(item) === id);
    return record ? { kind, data: record } : null;
  };

  const closeScanner = () => {
    scannerStreamRef.current?.getTracks().forEach(track => track.stop());
    scannerStreamRef.current = null;
    setIsScannerOpen(false);
  };

  useEffect(() => {
    if (!isScannerOpen) return;
    let cancelled = false;
    let frameId = 0;

    const startScanner = async () => {
      try {
        const BarcodeDetectorClass = (window as any).BarcodeDetector;
        if (!BarcodeDetectorClass) {
          setScannerMessage('QR scanning is not supported by this browser. Please use the latest Chrome or Edge.');
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
        if (cancelled) return stream.getTracks().forEach(track => track.stop());
        scannerStreamRef.current = stream;
        if (!videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        const detector = new BarcodeDetectorClass({ formats: ['qr_code'] });

        const scanFrame = async () => {
          if (cancelled || !videoRef.current) return;
          try {
            const results = await detector.detect(videoRef.current);
            if (results[0]?.rawValue) {
              const match = findScannedRecord(results[0].rawValue);
              if (match) {
                closeScanner();
                setViewingRecord(match);
                return;
              }
              setScannerMessage('QR code was read, but its record was not found in this system.');
            }
          } catch { /* Camera may not have produced a frame yet. */ }
          frameId = requestAnimationFrame(scanFrame);
        };
        scanFrame();
      } catch {
        setScannerMessage('Camera access was denied or unavailable. Allow camera permission and try again.');
      }
    };

    startScanner();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      scannerStreamRef.current?.getTracks().forEach(track => track.stop());
      scannerStreamRef.current = null;
    };
  }, [isScannerOpen, violations, warnings, fines, payments, appeals]);

  const handleDownloadRecordPdf = async (kind: string, record: any) => {
    const { jsPDF } = await import('jspdf');
    const qrSource = await QRCode.toDataURL(qrPayload(kind, record), qrOptions(600));
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 16;
    const id = recordNumber(record);
    const fields = Object.entries(record).filter(([, value]) => value !== undefined && value !== null && typeof value !== 'object');

    const drawHeader = (showQr = false) => {
      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, pageWidth, 34, 'F');
      pdf.setFillColor(249, 115, 22);
      pdf.rect(0, 34, pageWidth, 1.5, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(16);
      pdf.text('PORTSAFE', margin, 14);
      pdf.setFontSize(8);
      pdf.setTextColor(203, 213, 225);
      pdf.text('FINE & VIOLATION MANAGEMENT SYSTEM', margin, 20);
      pdf.setFontSize(10);
      pdf.setTextColor(255, 255, 255);
      pdf.text(`${kind.toUpperCase()} OFFICIAL RECORD`, margin, 29);
      if (showQr) {
        pdf.setFillColor(255, 255, 255);
        pdf.roundedRect(pageWidth - 43, 4, 29, 29, 2, 2, 'F');
        pdf.addImage(qrSource, 'PNG', pageWidth - 40.5, 6.5, 24, 24);
      }
    };

    drawHeader(true);
    let y = 45;
    pdf.setTextColor(15, 23, 42);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(18);
    pdf.text(`${kind} Record`, margin, y);
    pdf.setFontSize(9);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`Record No: ${id}`, margin, y + 6);
    pdf.text(`Generated: ${new Date().toLocaleString()}`, margin, y + 11);
    y += 21;

    for (const [key, rawValue] of fields) {
      const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase());
      const valueLines = pdf.splitTextToSize(String(rawValue), pageWidth - (margin * 2) - 46);
      const rowHeight = Math.max(12, valueLines.length * 4.2 + 6);
      if (y + rowHeight > pageHeight - 22) {
        pdf.addPage();
        drawHeader();
        y = 44;
      }
      pdf.setFillColor(248, 250, 252);
      pdf.setDrawColor(226, 232, 240);
      pdf.roundedRect(margin, y, pageWidth - margin * 2, rowHeight, 1.5, 1.5, 'FD');
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(100, 116, 139);
      pdf.setFontSize(8);
      pdf.text(label.toUpperCase(), margin + 4, y + 7);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(15, 23, 42);
      pdf.setFontSize(9.5);
      pdf.text(valueLines, margin + 46, y + 7);
      y += rowHeight + 3;
    }

    const photo = evidencePhoto(record);
    if (photo) {
      try {
        const photoData = await imageAsDataUrl(photo);
        pdf.addPage();
        drawHeader();
        pdf.setTextColor(15, 23, 42);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(13);
        pdf.text('PHOTOGRAPHIC EVIDENCE', margin, 48);
        pdf.setFillColor(249, 115, 22);
        pdf.rect(margin, 52, 42, 1, 'F');
        const properties = pdf.getImageProperties(photoData);
        const maxWidth = pageWidth - margin * 2;
        const maxHeight = 190;
        const ratio = Math.min(maxWidth / properties.width, maxHeight / properties.height);
        const imageWidth = properties.width * ratio;
        const imageHeight = properties.height * ratio;
        const imageX = (pageWidth - imageWidth) / 2;
        pdf.setFillColor(248, 250, 252);
        pdf.setDrawColor(203, 213, 225);
        pdf.roundedRect(margin, 59, maxWidth, maxHeight + 8, 2, 2, 'FD');
        pdf.addImage(photoData, properties.fileType, imageX, 63 + (maxHeight - imageHeight) / 2, imageWidth, imageHeight);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(100, 116, 139);
        pdf.text(`Verified evidence attached to ${id}`, pageWidth / 2, 271, { align: 'center' });
      } catch { /* Keep the PDF downloadable if a remote image blocks export. */ }
    }

    const pageCount = pdf.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      pdf.setPage(page);
      pdf.setDrawColor(226, 232, 240);
      pdf.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);
      pdf.addImage(qrSource, 'PNG', margin, pageHeight - 14, 10, 10);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`SCAN TO VERIFY  •  ${id}`, margin + 13, pageHeight - 8);
      pdf.text(`Page ${page} of ${pageCount}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
    }

    pdf.save(`PortSafe-${kind}-${id}.pdf`);
  };

  const handleDeleteRecord = (kind: string, id: string) => {
    if (!confirm(`Delete ${kind} record ${id}?`)) return;
    if (kind === 'Violation') onDeleteViolation(id);
    if (kind === 'Warning') onDeleteWarning(id);
    if (kind === 'Fine') onDeleteFine(id);
    if (kind === 'Appeal') onDeleteAppeal(id);
  };

  const handleSaveEdit = () => {
    if (!editingRecord) return;
    const { kind, data } = editingRecord;
    if (kind === 'Violation') onUpdateViolation(data.id, data);
    if (kind === 'Warning') onUpdateWarning(data.id, data);
    if (kind === 'Fine') onUpdateFine(data.id, { ...data, amount: Number(data.amount) || 0 });
    if (kind === 'Appeal') onUpdateAppeal(data.id, data);
    setEditingRecord(null);
  };

  const handleEvidenceChange = (file?: File) => {
    if (!editingRecord || !file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => setEditingRecord(current => current ? ({
      ...current,
      data: { ...current.data, evidence: { ...(current.data.evidence || {}), photo: String(reader.result) } }
    }) : current);
    reader.readAsDataURL(file);
  };

  const RecordActions = ({ kind, record }: { kind: string; record: any }) => (
    <div className="flex justify-end items-center gap-1 no-print">
      <button onClick={() => setViewingRecord({ kind, data: record })} className="p-1.5 rounded-lg text-gray-500 hover:text-port-blue-700 hover:bg-port-blue-50 cursor-pointer" title="View">
        <Eye className="w-4 h-4" />
      </button>
      <button onClick={() => setEditingRecord({ kind, data: { ...record } })} className="p-1.5 rounded-lg text-gray-500 hover:text-amber-700 hover:bg-amber-50 cursor-pointer" title="Edit">
        <Edit3 className="w-4 h-4" />
      </button>
      <button onClick={() => handleDownloadRecordPdf(kind, record)} className="p-1.5 rounded-lg text-gray-500 hover:text-green-700 hover:bg-green-50 cursor-pointer" title="Download modern PDF">
        <Download className="w-4 h-4" />
      </button>
      <button onClick={() => handleDeleteRecord(kind, record.id)} className="p-1.5 rounded-lg text-gray-500 hover:text-red-700 hover:bg-red-50 cursor-pointer" title="Delete">
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header and Print Actions */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 no-print">
        <div>
          <h2 className="text-xl font-display font-bold text-port-blue-900 flex items-center gap-2">
            <FileSpreadsheet className="text-port-orange-500 w-6 h-6" />
            HSE Audits & Financial Reports
          </h2>
          <p className="text-xs text-gray-500 mt-1">Compile comprehensive performance reports, export tabular logistics logs, and print regulatory safety records.</p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={() => { setScannerMessage('Point the camera at a PortSafe QR code.'); setIsScannerOpen(true); }}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <ScanLine className="w-4 h-4" />
            Scan QR
          </button>
          <button
            onClick={() => handleExportSimulate('Excel')}
            className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Excel
          </button>
          <button
            onClick={handlePrintReport}
            className="px-4 py-2 bg-port-blue-600 hover:bg-port-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
        </div>
      </div>

      {/* Reports selector menu */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 no-print bg-gray-50 p-2.5 rounded-2xl border border-gray-100">
        {[
          'Daily Violations',
          'Weekly Violations',
          'Monthly Violations',
          'Department Report',
          'Warning Report',
          'Fine Collection Report',
          'Outstanding Fine Report',
          'Repeat Offender Report',
          'Appeal Report'
        ].map((report) => (
          <button
            key={report}
            onClick={() => setActiveReport(report as ReportType)}
            className={`px-3 py-2 text-[11px] font-bold rounded-xl transition-all cursor-pointer truncate ${
              activeReport === report 
                ? 'bg-white text-port-blue-900 shadow-xs border border-gray-200' 
                : 'text-gray-500 hover:text-gray-900'
            }`}
            title={report}
          >
            {report}
          </button>
        ))}
      </div>

      {/* Main printable report body */}
      <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm print-card space-y-6">
        {/* Letterhead */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-gray-200 gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1 bg-port-orange-50 text-port-orange-600 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Mombasa-Mogadishu Logistics Channel
            </div>
            <h1 className="text-xl font-display font-bold text-port-blue-900 tracking-tight">Mogadishu Port Terminal HSE Operations</h1>
            <p className="text-xs text-gray-400 font-mono">Document Ref: HSE-REP-2026-07 • Security Auditing</p>
          </div>
          <div className="text-right sm:text-right font-mono text-[10px] text-gray-500 space-y-0.5">
            <div>Report Category: <span className="font-bold text-gray-900">{activeReport}</span></div>
            <div>Date Extracted: <span className="font-bold text-gray-900">2026-07-08</span></div>
            <div>Auditor Signoff: <span className="font-bold text-gray-900">HSE Superintendent</span></div>
          </div>
        </div>

        {/* Dynamic summary counts */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-xl text-xs">
          <div>
            <div className="text-gray-400 font-semibold uppercase">Total Infractions</div>
            <div className="text-lg font-bold text-port-blue-950 font-mono mt-1">{violations.length}</div>
          </div>
          <div>
            <div className="text-gray-400 font-semibold uppercase">Active Fines Issued</div>
            <div className="text-lg font-bold text-port-orange-600 font-mono mt-1">${totalFinesValue}</div>
          </div>
          <div>
            <div className="text-gray-400 font-semibold uppercase">Revenue Cleared</div>
            <div className="text-lg font-bold text-green-600 font-mono mt-1">${collectedFinesValue}</div>
          </div>
          <div>
            <div className="text-gray-400 font-semibold uppercase">Outstanding Fines</div>
            <div className="text-lg font-bold text-red-600 font-mono mt-1">${outstandingFinesValue}</div>
          </div>
        </div>

        {/* Tabular data depending on report selection */}
        <div className="overflow-x-auto pt-4">
          <h3 className="text-sm font-display font-bold text-gray-900 mb-4 uppercase tracking-wider">{activeReport} Details</h3>
          
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-200 pb-2 text-gray-400 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Identifier</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Detail Description</th>
                <th className="py-3 px-4">Operational Zone</th>
                <th className="py-3 px-4 text-center">Amount / Code</th>
                <th className="py-3 px-4 text-right">Status Date</th>
                <th className="py-3 px-4 text-right no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {activeReport.includes('Violations') && (
                violations.map((v, i) => (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-mono font-bold text-port-blue-800">{v.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-950">{v.violatorName}</div>
                      <div className="text-[10px] text-gray-500 font-mono">{v.violatorId}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-gray-900">
                      {v.type}
                      <div className="text-[10px] text-gray-400 font-normal mt-0.5 max-w-xs truncate">{v.description}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-600">{v.location}</td>
                    <td className="py-3 px-4 text-center font-bold text-gray-500">{v.category}</td>
                    <td className="py-3 px-4 text-right font-mono">{v.date}</td>
                    <td className="py-3 px-4 text-right"><RecordActions kind="Violation" record={v} /></td>
                  </tr>
                ))
              )}

              {activeReport === 'Department Report' && (
                violations.map((v, i) => (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-mono font-bold text-port-blue-800">{v.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-950">{v.department}</div>
                      <div className="text-[10px] text-gray-500">{v.company}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-gray-900">{v.type}</span>
                    </td>
                    <td className="py-3 px-4">{v.location}</td>
                    <td className="py-3 px-4 text-center font-bold text-gray-700">{v.violatorName}</td>
                    <td className="py-3 px-4 text-right font-mono">{v.date}</td>
                    <td className="py-3 px-4 text-right"><RecordActions kind="Violation" record={v} /></td>
                  </tr>
                ))
              )}

              {activeReport === 'Warning Report' && (
                warnings.map((w, i) => (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-mono font-bold text-port-blue-800">{w.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-950">{w.employeeName}</div>
                      <div className="text-[10px] text-gray-500 font-mono">{w.employeeId}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-gray-900">{w.violationType}</td>
                    <td className="py-3 px-4 max-w-xs truncate">{w.reason}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="bg-orange-50 border border-orange-200 text-orange-700 px-2 py-0.5 rounded font-bold text-[9px]">{w.warningLevel}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{w.date}</td>
                    <td className="py-3 px-4 text-right"><RecordActions kind="Warning" record={w} /></td>
                  </tr>
                ))
              )}

              {activeReport === 'Fine Collection Report' && (
                fines.map((f, i) => (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-mono font-bold text-port-blue-800">{f.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">{f.violatorName}</div>
                      <div className="text-[10px] text-gray-400 font-mono">{f.violatorId}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-gray-900">{f.violationType}</td>
                    <td className="py-3 px-4">{f.department} • {f.company}</td>
                    <td className="py-3 px-4 text-center font-bold text-green-700 font-mono">${f.amount}</td>
                    <td className="py-3 px-4 text-right">
                      <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${f.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{f.status}</span>
                    </td>
                    <td className="py-3 px-4 text-right"><RecordActions kind="Fine" record={f} /></td>
                  </tr>
                ))
              )}

              {activeReport === 'Outstanding Fine Report' && (
                fines.filter(f => f.status === 'Pending' || f.status === 'Overdue').map((f, i) => (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-mono font-bold text-red-600">{f.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">{f.violatorName}</div>
                      <div className="text-[10px] text-gray-400 font-mono">{f.violatorId}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-gray-900">{f.violationType}</td>
                    <td className="py-3 px-4">{f.department}</td>
                    <td className="py-3 px-4 text-center font-bold text-red-600 font-mono">${f.amount}</td>
                    <td className="py-3 px-4 text-right font-mono text-red-500">{f.dueDate}</td>
                    <td className="py-3 px-4 text-right"><RecordActions kind="Fine" record={f} /></td>
                  </tr>
                ))
              )}

              {activeReport === 'Repeat Offender Report' && (
                violations.slice(0, 3).map((v, i) => (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-mono font-bold text-port-blue-800">{v.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">{v.violatorName}</div>
                      <div className="text-[10px] text-gray-400">{v.violatorId}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-gray-900">{v.type}</td>
                    <td className="py-3 px-4">{v.department} • {v.company}</td>
                    <td className="py-3 px-4 text-center font-bold text-gray-600">Active Warns</td>
                    <td className="py-3 px-4 text-right font-mono text-gray-500">{v.date}</td>
                    <td className="py-3 px-4 text-right"><RecordActions kind="Violation" record={v} /></td>
                  </tr>
                ))
              )}

              {activeReport === 'Appeal Report' && (
                appeals.map((a, i) => (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-mono font-bold text-port-blue-800">{a.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">{a.violatorName}</div>
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate italic">"{a.reason}"</td>
                    <td className="py-3 px-4 font-mono">{a.fineId}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="bg-amber-50 border border-amber-200 text-amber-700 px-2 py-0.5 rounded font-bold text-[9px]">{a.decision}</span>
                    </td>
                    <td className="py-3 px-4 text-right">{a.decisionDate || 'Under Review'}</td>
                    <td className="py-3 px-4 text-right"><RecordActions kind="Appeal" record={a} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Audit signatures */}
        <div className="grid grid-cols-2 gap-8 border-t border-gray-200 pt-12 text-center text-xs text-gray-500">
          <div className="space-y-4">
            <div className="h-10"></div>
            <div className="border-t border-dashed border-gray-300 pt-2 w-48 mx-auto">HSE Operations Lead</div>
          </div>
          <div className="space-y-4">
            <div className="h-10"></div>
            <div className="border-t border-dashed border-gray-300 pt-2 w-48 mx-auto">Finance Superintendent</div>
          </div>
        </div>
      </div>

      {viewingRecord && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-2xl border border-gray-100">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <div>
                <div className="text-[10px] font-bold text-port-orange-600 uppercase tracking-wider">View Record</div>
                <h3 className="text-base font-display font-bold text-gray-900">{viewingRecord.kind} {viewingRecord.data.id}</h3>
              </div>
              <button onClick={() => setViewingRecord(null)} className="p-1.5 hover:bg-gray-200 text-gray-500 rounded-lg cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {evidencePhoto(viewingRecord.data) && (
                <div className="sm:col-span-2 overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-lg">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-white">
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider"><ImageIcon className="h-4 w-4 text-port-orange-500" /> Photographic Evidence</div>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-300">VERIFIED ATTACHMENT</span>
                  </div>
                  <img src={evidencePhoto(viewingRecord.data)} alt={`Evidence for ${recordNumber(viewingRecord.data)}`} className="h-64 w-full object-contain bg-slate-900" />
                  <div className="px-4 py-2 text-center text-[10px] text-slate-400">Primary evidence • {recordNumber(viewingRecord.data)}</div>
                </div>
              )}
              <div className="sm:col-span-2 flex flex-col items-center rounded-2xl border border-port-blue-100 bg-port-blue-50/40 p-4">
                <div className="overflow-hidden rounded-xl border-4 border-white bg-white shadow-sm">
                  <QrCodeImage kind={viewingRecord.kind} record={viewingRecord.data} size={210} />
                </div>
                <div className="mt-3 font-bold text-port-blue-900">Scan to verify official record</div>
                <div className="mt-0.5 font-mono text-[11px] text-gray-500">{recordNumber(viewingRecord.data)}</div>
                <div className="mt-2 max-w-sm text-center text-[10px] leading-relaxed text-gray-400">Point your camera at the code. The record number and key details will appear in a clear, readable format.</div>
              </div>
              {Object.entries(viewingRecord.data)
                .filter(([, value]) => value !== undefined && typeof value !== 'object')
                .map(([key, value]) => (
                  <div key={key} className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{key}</div>
                    <div className="mt-1 font-semibold text-gray-900 break-words">{String(value)}</div>
                  </div>
                ))}
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => handleDownloadRecordPdf(viewingRecord.kind, viewingRecord.data)} className="px-4 py-2 rounded-xl bg-port-blue-700 text-white text-xs font-semibold flex items-center gap-2"><Download className="w-4 h-4" /> Download PDF with QR</button>
            </div>
          </div>
        </div>
      )}

      {editingRecord && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-2xl border border-gray-100">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <div>
                <div className="text-[10px] font-bold text-port-orange-600 uppercase tracking-wider">Edit Record</div>
                <h3 className="text-base font-display font-bold text-gray-900">{editingRecord.kind} {editingRecord.data.id}</h3>
              </div>
              <button onClick={() => setEditingRecord(null)} className="p-1.5 hover:bg-gray-200 text-gray-500 rounded-lg cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {editingRecord.kind === 'Violation' && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800"><ImageIcon className="h-4 w-4 text-port-orange-500" /> Evidence Photo</div>
                      <p className="mt-0.5 text-[10px] text-slate-500">Review or replace the photographic evidence.</p>
                    </div>
                    <label className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[10px] font-bold text-port-blue-700 shadow-sm ring-1 ring-slate-200 hover:bg-port-blue-50">
                      <Upload className="h-3.5 w-3.5" /> Replace Photo
                      <input type="file" accept="image/*" className="hidden" onChange={event => handleEvidenceChange(event.target.files?.[0])} />
                    </label>
                  </div>
                  {evidencePhoto(editingRecord.data) ? (
                    <img src={evidencePhoto(editingRecord.data)} alt="Evidence preview" className="h-56 w-full rounded-xl border border-slate-200 bg-slate-900 object-contain shadow-sm" />
                  ) : (
                    <label className="flex h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white text-slate-400 hover:border-port-blue-400 hover:text-port-blue-600">
                      <Camera className="mb-2 h-7 w-7" />
                      <span className="text-xs font-semibold">Add evidence photo</span>
                      <input type="file" accept="image/*" className="hidden" onChange={event => handleEvidenceChange(event.target.files?.[0])} />
                    </label>
                  )}
                </div>
              )}
              {editingRecord.kind === 'Violation' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input value={editingRecord.data.violatorName || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, violatorName: e.target.value } })} placeholder="Violator Name" className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input value={editingRecord.data.type || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, type: e.target.value } })} placeholder="Violation Type" className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input value={editingRecord.data.location || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, location: e.target.value } })} placeholder="Location" className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <select value={editingRecord.data.status || 'Pending'} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, status: e.target.value } })} className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500">
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                  <textarea value={editingRecord.data.description || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, description: e.target.value } })} placeholder="Description" rows={3} className="sm:col-span-2 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 resize-none" />
                </div>
              )}

              {editingRecord.kind === 'Warning' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input value={editingRecord.data.employeeName || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, employeeName: e.target.value } })} placeholder="Employee Name" className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input value={editingRecord.data.violationType || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, violationType: e.target.value } })} placeholder="Violation Type" className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <select value={editingRecord.data.status || 'Active'} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, status: e.target.value } })} className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500">
                    <option value="Active">Active</option>
                    <option value="Reset">Reset</option>
                  </select>
                  <input value={editingRecord.data.date || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, date: e.target.value } })} type="date" className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <textarea value={editingRecord.data.reason || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, reason: e.target.value } })} placeholder="Reason" rows={3} className="sm:col-span-2 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 resize-none" />
                </div>
              )}

              {editingRecord.kind === 'Fine' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input value={editingRecord.data.violatorName || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, violatorName: e.target.value } })} placeholder="Violator Name" className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input value={editingRecord.data.violationType || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, violationType: e.target.value } })} placeholder="Violation Type" className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input value={editingRecord.data.amount || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, amount: e.target.value } })} type="number" placeholder="Amount" className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <select value={editingRecord.data.status || 'Pending'} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, status: e.target.value } })} className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500">
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                  <textarea value={editingRecord.data.reason || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, reason: e.target.value } })} placeholder="Reason" rows={3} className="sm:col-span-2 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 resize-none" />
                </div>
              )}

              {editingRecord.kind === 'Appeal' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input value={editingRecord.data.violatorName || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, violatorName: e.target.value } })} placeholder="Violator Name" className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <select value={editingRecord.data.decision || 'Pending'} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, decision: e.target.value } })} className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500">
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                  <textarea value={editingRecord.data.reason || ''} onChange={(e) => setEditingRecord({ ...editingRecord, data: { ...editingRecord.data, reason: e.target.value } })} placeholder="Reason" rows={3} className="sm:col-span-2 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 resize-none" />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button onClick={() => setEditingRecord(null)} className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs cursor-pointer">Cancel</button>
                <button onClick={handleSaveEdit} className="px-5 py-2 rounded-xl bg-port-orange-500 hover:bg-port-orange-600 text-white font-semibold text-xs cursor-pointer flex items-center gap-2">
                  <Save className="w-4 h-4" /> Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isScannerOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm no-print">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Secure Record Verification</div>
                <h3 className="mt-1 text-base font-bold">PortSafe QR Scanner</h3>
              </div>
              <button onClick={closeScanner} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-4">
              <div className="relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-black">
                <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
                <div className="pointer-events-none absolute inset-[12%] rounded-2xl border-2 border-emerald-400 shadow-[0_0_0_999px_rgba(0,0,0,0.35)]">
                  <span className="absolute left-0 right-0 top-1/2 h-0.5 bg-emerald-400 shadow-[0_0_12px_#34d399]" />
                </div>
              </div>
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                <ScanLine className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <p className="text-xs leading-relaxed text-slate-300">{scannerMessage}</p>
              </div>
              <p className="mt-3 text-center text-[10px] text-slate-500">After a successful scan, the full record and its evidence photo will open automatically.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
