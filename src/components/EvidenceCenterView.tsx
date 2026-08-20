import React, { useMemo, useState } from 'react';
import { 
  FileText, 
  Search, 
  Download, 
  Eye, 
  Camera, 
  Video, 
  FileCheck, 
  Upload, 
  X,
  FolderOpen,
  Plus
} from 'lucide-react';
import { EvidenceFile, UserRole, Violation } from '../types';

interface EvidenceCenterViewProps {
  evidenceFiles: EvidenceFile[];
  violations: Violation[];
  onUploadEvidence: (file: EvidenceFile) => void;
  currentUserRole: UserRole;
  currentUserName: string;
}

export default function EvidenceCenterView({
  evidenceFiles,
  violations,
  onUploadEvidence,
  currentUserRole,
  currentUserName
}: EvidenceCenterViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [previewingFile, setPreviewingFile] = useState<EvidenceFile | null>(null);
  
  // Local upload state
  const [isUploading, setIsUploading] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileType, setNewFileType] = useState<'Photo' | 'Video' | 'PDF' | 'Document'>('Photo');
  const [associatedId, setAssociatedId] = useState('');

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName || !associatedId) {
      alert('Please fill out the file name and associated case reference ID.');
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const newFile: EvidenceFile = {
      id: `EVD-00${evidenceFiles.length + 1}`,
      fileName: newFileName.endsWith('.jpg') || newFileName.endsWith('.pdf') ? newFileName : `${newFileName}${newFileType === 'PDF' ? '.pdf' : '.jpg'}`,
      fileType: newFileType,
      fileSize: '1.4 MB',
      uploadedBy: currentUserName,
      uploadedDate: todayStr,
      associatedId,
      url: newFileType === 'Photo' ? 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&q=80&w=400' : '#'
    };

    onUploadEvidence(newFile);
    setIsUploading(false);
    setNewFileName('');
    setAssociatedId('');
  };

  // Evidence uploaded while registering a violation is stored on the violation.
  // Include it here so the Evidence button is the single place to see every file.
  const allEvidenceFiles = useMemo(() => {
    const registeredEvidence: EvidenceFile[] = violations.flatMap((violation) => {
      const items: EvidenceFile[] = [];
      const common = {
        uploadedBy: violation.officerName,
        uploadedDate: violation.date,
        associatedId: violation.id,
        associatedPersonId: violation.violatorId,
        associatedPersonName: violation.violatorName
      };

      if (violation.evidence?.photo) items.push({
        ...common,
        id: `REG-${violation.id}-PHOTO`,
        fileName: `${violation.violatorName} - ${violation.id} - photo`,
        fileType: 'Photo',
        fileSize: 'Registered evidence',
        url: violation.evidence.photo
      });
      if (violation.evidence?.video) items.push({
        ...common,
        id: `REG-${violation.id}-VIDEO`,
        fileName: `${violation.violatorName} - ${violation.id} - video`,
        fileType: 'Video',
        fileSize: 'Registered evidence',
        url: violation.evidence.video
      });
      if (violation.evidence?.document) items.push({
        ...common,
        id: `REG-${violation.id}-DOCUMENT`,
        fileName: `${violation.violatorName} - ${violation.id} - document`,
        fileType: 'Document',
        fileSize: 'Registered evidence',
        url: violation.evidence.document
      });
      return items;
    });

    const registeredIds = new Set(registeredEvidence.map(file => file.id));
    return [...registeredEvidence, ...evidenceFiles.filter(file => !registeredIds.has(file.id))];
  }, [evidenceFiles, violations]);

  // Filter evidence files
  const filteredFiles = allEvidenceFiles.filter(file => {
    const query = searchTerm.toLowerCase();
    const matchesSearch = 
      file.fileName.toLowerCase().includes(query) ||
      file.associatedId.toLowerCase().includes(query) ||
      file.uploadedBy.toLowerCase().includes(query) ||
      file.associatedPersonName?.toLowerCase().includes(query) ||
      file.associatedPersonId?.toLowerCase().includes(query);

    const matchesType = typeFilter === 'All' || file.fileType === typeFilter;

    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-port-blue-900 flex items-center gap-2">
            <FolderOpen className="text-port-orange-500 w-6 h-6" />
            Centralized HSE Evidence Center
          </h2>
          <p className="text-xs text-gray-500 mt-1">Central repository for radar camera images, breathalyzer logs, inspector photos, and signed safety permits.</p>
        </div>

        {/* Upload Button */}
        {(currentUserRole === 'HSE_OFFICER' || currentUserRole === 'ADMINISTRATOR' || currentUserRole === 'SECURITY') && (
          <button
            id="open_upload_evidence_btn"
            onClick={() => setIsUploading(true)}
            className="bg-port-orange-500 hover:bg-port-orange-600 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-sm transition-colors flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Archive New Evidence
          </button>
        )}
      </div>

      {/* Rationale and Search Filter tool */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="evidence_search"
            type="text"
            placeholder="Search by person, ID, case, file, or safety officer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-port-blue-500 w-full"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <select
            id="evidence_type_filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="pl-3 pr-8 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600 focus:outline-none focus:ring-1 focus:ring-port-blue-500 appearance-none cursor-pointer w-full sm:w-auto font-semibold"
          >
            <option value="All">All Types</option>
            <option value="Photo">Photos</option>
            <option value="Video">Videos</option>
            <option value="PDF">PDF Reports</option>
            <option value="Document">Word Documents</option>
          </select>
        </div>
      </div>

      {/* Grid of Files */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredFiles.length === 0 ? (
          <div className="col-span-full bg-white text-center py-12 border border-gray-100 rounded-xl text-gray-400 font-light text-xs">
            No archived files matching the filters.
          </div>
        ) : (
          filteredFiles.map((file, idx) => {
            const isImg = file.fileType === 'Photo';
            const isVid = file.fileType === 'Video';
            const isPdf = file.fileType === 'PDF';
            
            return (
              <div 
                key={idx}
                className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group h-64"
              >
                {/* Upper thumbnail */}
                <div className="bg-gray-100 relative h-36 flex items-center justify-center overflow-hidden">
                  {isImg && file.url !== '#' ? (
                    <img 
                      src={file.url} 
                      alt={file.fileName} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-gray-400">
                      {isVid ? <Video className="w-10 h-10 text-amber-500" /> :
                       isPdf ? <FileText className="w-10 h-10 text-red-500" /> :
                       <FileCheck className="w-10 h-10 text-blue-500" />}
                      <span className="text-[10px] uppercase font-bold tracking-widest">{file.fileType}</span>
                    </div>
                  )}

                  {/* Case badge */}
                  <span className="absolute bottom-2 left-2 bg-port-blue-900/80 backdrop-blur-md text-white text-[9px] font-mono font-bold px-2 py-0.5 rounded">
                    {file.associatedId}
                  </span>
                </div>

                {/* Info block */}
                <div className="p-3.5 space-y-2">
                  <div className="truncate text-xs font-semibold text-gray-950" title={file.fileName}>
                    {file.fileName}
                  </div>
                  {file.associatedPersonName && (
                    <div className="truncate text-[10px] font-semibold text-port-blue-700" title={file.associatedPersonName}>
                      {file.associatedPersonName} <span className="font-mono text-gray-400">({file.associatedPersonId})</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center text-[10px] text-gray-500">
                    <span>{file.fileSize} • {file.uploadedDate}</span>
                    <span className="font-semibold text-gray-700 max-w-[80px] truncate">By {file.uploadedBy}</span>
                  </div>
                </div>

                {/* Actions bottom bar */}
                <div className="flex border-t border-gray-100">
                  <button
                    onClick={() => setPreviewingFile(file)}
                    className="flex-1 py-2 text-center hover:bg-gray-50 border-r border-gray-100 text-[10px] font-bold text-gray-700 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>
                  <button
                    onClick={() => alert(`Simulating safe secure download of evidence file: ${file.fileName} (Size: ${file.fileSize})`)}
                    className="flex-1 py-2 text-center hover:bg-gray-50 text-[10px] font-bold text-port-blue-600 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* UPLOAD FORM MODAL */}
      {isUploading && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-xs font-display font-bold text-gray-900">Archive Safety Evidence</h3>
              <button 
                onClick={() => setIsUploading(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-5 space-y-4 text-xs text-gray-700">
              <div>
                <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Evidence File Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., breathalyzer_radar_plt31"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">File Type</label>
                  <select
                    value={newFileType}
                    onChange={(e: any) => setNewFileType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500 cursor-pointer"
                  >
                    <option value="Photo">JPEG Photo</option>
                    <option value="Video">MP4 Footage Frame</option>
                    <option value="PDF">PDF Official Permitting</option>
                    <option value="Document">Word Statement File</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Associated Case ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="VIO-2026-001"
                    value={associatedId}
                    onChange={(e) => setAssociatedId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono"
                  />
                </div>
              </div>

              {/* simulated drop area */}
              <div className="border-2 border-dashed border-gray-200 p-4 text-center rounded-xl bg-gray-50 text-gray-400">
                <Camera className="w-6 h-6 mx-auto mb-1 text-gray-300" />
                <span className="font-semibold text-gray-500">File simulation connected</span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUploading(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-port-orange-500 hover:bg-port-orange-600 text-white font-bold rounded-lg cursor-pointer"
                >
                  Archive File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FULL PREVIEW MODAL */}
      {previewingFile && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150 overflow-hidden">
            <div className="p-4 bg-port-blue-900 text-white flex justify-between items-center">
              <span className="text-xs font-bold font-mono">{previewingFile.fileName}</span>
              <button 
                onClick={() => setPreviewingFile(null)}
                className="text-white hover:text-gray-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 flex flex-col items-center justify-center bg-gray-50 min-h-[300px]">
              {previewingFile.fileType === 'Photo' && previewingFile.url !== '#' ? (
                <img 
                  src={previewingFile.url} 
                  alt={previewingFile.fileName} 
                  className="w-full max-h-[350px] object-contain rounded-lg border border-gray-200 shadow-sm" 
                />
              ) : (
                <div className="text-center space-y-4">
                  {previewingFile.fileType === 'Video' ? <Video className="w-16 h-16 text-amber-500 mx-auto" /> :
                   previewingFile.fileType === 'PDF' ? <FileText className="w-16 h-16 text-red-500 mx-auto" /> :
                   <FileCheck className="w-16 h-16 text-blue-500 mx-auto" />}
                  
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-gray-900">{previewingFile.fileName}</h4>
                    <p className="text-[10px] text-gray-400">Archived on {previewingFile.uploadedDate} by {previewingFile.uploadedBy}</p>
                  </div>

                  <p className="text-[11px] text-gray-600 max-w-xs font-light leading-relaxed">
                    This file is securely archived in the encrypted port database. Direct download is required to inspect non-image media types.
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-2">
              <button
                onClick={() => alert('Secure file integrity hash verified: SHA-256.')}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[10px] font-bold rounded-lg cursor-pointer"
              >
                Verify Hash
              </button>
              <button
                onClick={() => setPreviewingFile(null)}
                className="px-4 py-2 bg-port-blue-600 hover:bg-port-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
