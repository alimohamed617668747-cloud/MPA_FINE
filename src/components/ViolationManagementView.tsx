import React, { useState, useRef, useEffect } from 'react';
import { 
  AlertTriangle, 
  Plus, 
  X, 
  Search, 
  Filter, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Upload, 
  FileText, 
  MapPin, 
  User, 
  Calendar, 
  Clock,
  ShieldCheck,
  Save,
  Edit3,
  Trash2,
  Download
} from 'lucide-react';
import { Violation, ViolationCategoryType, UserRole, Warning } from '../types';

interface ViolationManagementViewProps {
  violations: Violation[];
  warnings: Warning[];
  onAddViolation: (newViolation: Violation) => void;
  onUpdateViolationStatus: (id: string, status: 'Approved' | 'Rejected') => void;
  onUpdateViolation: (id: string, updates: Partial<Violation>) => void;
  onDeleteViolation: (id: string) => void;
  currentUserRole: UserRole;
  currentUserName: string;
  openRegistrationOnMount?: boolean;
}

export default function ViolationManagementView({
  violations,
  warnings,
  onAddViolation,
  onUpdateViolationStatus,
  onUpdateViolation,
  onDeleteViolation,
  currentUserRole,
  currentUserName,
  openRegistrationOnMount = false
}: ViolationManagementViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [entityFilter, setEntityFilter] = useState('All');
  
  // Registration Form State
  const [isRegistering, setIsRegistering] = useState(false);
  const [violatorType, setViolatorType] = useState<'Employee' | 'Contractor' | 'Visitor' | 'Vehicle'>('Employee');
  const [violatorId, setViolatorId] = useState('');
  const [violatorName, setViolatorName] = useState('');
  const [department, setDepartment] = useState('');
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [category, setCategory] = useState<ViolationCategoryType>('PPE');
  const [violationType, setViolationType] = useState('PPE Violation');
  const [violationSubtype, setViolationSubtype] = useState('No Helmet');
  const [speedRecorded, setSpeedRecorded] = useState('');
  const [allowedSpeed, setAllowedSpeed] = useState('');
  const [otherViolationType, setOtherViolationType] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [ruleViolated, setRuleViolated] = useState('');
  const [riskLevel, setRiskLevel] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Low');
  const [evidenceTypes, setEvidenceTypes] = useState<Array<'Photo' | 'Video' | 'Documents' | 'Witnesses'>>(['Photo']);
  const [witnessName, setWitnessName] = useState('');
  const [vehiclePlateNumber, setVehiclePlateNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [vehicleCompanyName, setVehicleCompanyName] = useState('');
  const [driverName, setDriverName] = useState('');
  const [actionTaken, setActionTaken] = useState<string[]>(['First Warning']);
  const [otherActionTaken, setOtherActionTaken] = useState('');
  const [fineNumber, setFineNumber] = useState('');
  const [fineAmount, setFineAmount] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'Unpaid' | 'Paid' | 'Waived'>('Unpaid');
  const [reporterName, setReporterName] = useState('');
  const [reporterEmployeeId, setReporterEmployeeId] = useState('');
  const [reporterDate, setReporterDate] = useState(new Date().toISOString().split('T')[0]);
  const [reporterSignature, setReporterSignature] = useState('');
  const [supervisorName, setSupervisorName] = useState('');
  const [hseManagerName, setHseManagerName] = useState('');
  const [approvalDate, setApprovalDate] = useState(new Date().toISOString().split('T')[0]);
  const [approvalSignature, setApprovalSignature] = useState('');
  const [violationStatus, setViolationStatus] = useState<'Open' | 'Under Review' | 'Pending Payment' | 'Closed'>('Open');
  const [remarks, setRemarks] = useState('');
  const [evidencePhoto, setEvidencePhoto] = useState<string>('');
  const [evidenceFileName, setEvidenceFileName] = useState('');
  const [evidenceMimeType, setEvidenceMimeType] = useState('');
  
  // Detail Inspector Modal State
  const [inspectingViolation, setInspectingViolation] = useState<Violation | null>(null);
  const [editingViolation, setEditingViolation] = useState<Violation | null>(null);

  useEffect(() => {
    setIsRegistering(openRegistrationOnMount);
  }, [openRegistrationOnMount]);

  const escapeHtml = (value: unknown) => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

  const handleDownloadPdf = (violation: Violation) => {
    const printableFields = Object.entries(violation)
      .filter(([, value]) => value !== undefined && typeof value !== 'object')
      .map(([key, value]) => `<tr><th>${escapeHtml(key)}</th><td>${escapeHtml(value)}</td></tr>`)
      .join('');
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      alert('Please allow pop-ups to download the PDF report.');
      return;
    }
    printWindow.document.write(`<!doctype html><html><head><title>Violation ${escapeHtml(violation.id)}</title><style>
      body{font-family:Arial,sans-serif;padding:32px;color:#111827}h1{font-size:22px;margin-bottom:4px}
      p{color:#6b7280;font-size:12px;margin-top:0}table{width:100%;border-collapse:collapse;margin-top:24px;font-size:12px}
      th{width:220px;text-align:left;background:#f3f4f6}th,td{border:1px solid #e5e7eb;padding:10px;vertical-align:top}
    </style></head><body><h1>Violation Report</h1><p>${escapeHtml(violation.id)} — Use the print dialog to save as PDF.</p><table>${printableFields}</table></body></html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const handleDelete = (violation: Violation) => {
    if (!window.confirm(`Delete violation ${violation.id}? This action cannot be undone.`)) return;
    onDeleteViolation(violation.id);
    if (inspectingViolation?.id === violation.id) setInspectingViolation(null);
  };

  const handleSaveEdit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingViolation) return;
    onUpdateViolation(editingViolation.id, editingViolation);
    setEditingViolation(null);
  };

  // File Upload Handling
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadEvidenceFile = (file: File) => {
    if (file.size > 15 * 1024 * 1024) {
      alert('Evidence file must be 15 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setEvidencePhoto(String(reader.result));
      setEvidenceFileName(file.name);
      setEvidenceMimeType(file.type || 'application/octet-stream');
      if (file.type.startsWith('image/')) setEvidenceTypes(['Photo']);
      else if (file.type.startsWith('video/')) setEvidenceTypes(['Video']);
      else setEvidenceTypes(['Documents']);
    };
    reader.readAsDataURL(file);
  };
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      loadEvidenceFile(e.dataTransfer.files[0]);
    }
  };
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      loadEvidenceFile(e.target.files[0]);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

  const violationOptions = [
    'PPE Violation',
    'Speed Violation',
    'Wrong Parking',
    'Unsafe Vehicle Position',
    'Smoking in Hazard Area',
    'Using an Unauthorized Area as a Toilet'
  ];

  const subtypeOptions: Record<string, string[]> = {
    'PPE Violation': ['No Helmet', 'No Safety Vest', 'No Safety Shoes', 'No Gloves', 'No Eye Protection'],
    'Speed Violation': ['Truck', 'Forklift', 'Light Vehicle'],
    'Wrong Parking': ['Blocking Road', 'Blocking Emergency Exit', 'Parking in Restricted Area'],
    'Unsafe Vehicle Position': ['People under vehicle', 'Person Lying Under the Vehicle', 'Working under vehicle without safety', 'Vehicle left without wheel chocks'],
    'Smoking in Hazard Area': ['Fuel Area', 'Chemical Area', 'Gas Cylinder Area', 'Other No Smoking Area'],
    'Using an Unauthorized Area as a Toilet': [
      'Urinating in an Unauthorized Area',
      'Defecating in an Unauthorized Area',
      'Bathing in an Unauthorized Area'
    ]
  };

  const additionalActionOptions = [
    'Work Stoppage',
    'Safety Training Required',
    'Suspension',
    'Other'
  ];

  const currentMonth = todayStr.slice(0, 7);
  const normalizedId = violatorId.trim().toLowerCase();
  const normalizedName = violatorName.trim().toLowerCase().replace(/\s+/g, ' ');
  const pendingPersonViolations = (normalizedId || normalizedName) ? violations.filter((violation) => {
    const savedId = violation.violatorId.trim().toLowerCase();
    const savedName = violation.violatorName.trim().toLowerCase().replace(/\s+/g, ' ');
    const samePerson = Boolean(
      (normalizedId && savedId === normalizedId) ||
      (normalizedName && savedName === normalizedName)
    );
    return samePerson && violation.date.startsWith(currentMonth) && violation.status === 'Pending';
  }) : [];
  const activePersonWarnings = (normalizedId || normalizedName) ? warnings.filter(warning => {
    const savedId = warning.employeeId.trim().toLowerCase();
    const savedName = warning.employeeName.trim().toLowerCase().replace(/\s+/g, ' ');
    return warning.status === 'Active' && warning.date.startsWith(currentMonth) && Boolean(
      (normalizedId && savedId === normalizedId) ||
      (normalizedName && savedName === normalizedName)
    );
  }) : [];
  const monthlyViolationCount = activePersonWarnings.length + pendingPersonViolations.length;
  const alreadyHasLastWarning = activePersonWarnings.some(warning => warning.warningLevel === 'Last Warning') ||
    pendingPersonViolations.some(violation => violation.actionTaken?.some(action => ['Last Warning', 'Final Warning'].includes(action)));
  const alreadyHasFine = activePersonWarnings.some(warning =>
    warning.warningLevel !== 'First Warning' && warning.warningLevel !== 'Last Warning'
  ) ||
    pendingPersonViolations.some(violation => violation.actionTaken?.includes('Fine Issued'));
  const requiredEscalationAction = violatorType === 'Vehicle' || monthlyViolationCount >= 2
    ? 'Fine Issued'
    : alreadyHasFine || alreadyHasLastWarning
      ? 'Fine Issued'
      : monthlyViolationCount === 1
      ? 'Last Warning'
      : 'First Warning';

  useEffect(() => {
    setActionTaken((current) => [
      requiredEscalationAction,
      ...current.filter(action => !['First Warning', 'Final Warning', 'Last Warning', 'Fine Issued'].includes(action))
    ]);
  }, [requiredEscalationAction]);

  const setViolationTypeFromOption = (option: string) => {
    setViolationType(option);
    setViolationSubtype(subtypeOptions[option]?.[0] ?? '');
    if (option === 'PPE Violation') setCategory('PPE');
    else if (option.includes('Speed') || option.includes('Parking') || option.includes('Road')) setCategory('VEHICLE');
    else setCategory('WORK_SAFETY');
  };

  const toggleEvidenceType = (type: 'Photo' | 'Video' | 'Documents' | 'Witnesses') => {
    setEvidenceTypes((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type]
    );
  };

  const toggleActionTaken = (action: string) => {
    setActionTaken((current) =>
      current.includes(action) ? current.filter((item) => item !== action) : [...current, action]
    );
  };

  // Generate Auto-Increment ID
  const generateViolationId = () => {
    const activeYear = new Date().getFullYear();
    const count = violations.length + 1;
    const formattedCount = String(count).padStart(3, '0');
    return `VIO-${activeYear}-${formattedCount}`;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalViolationType = violationType;
    const additionalActions = actionTaken
      .filter(action => !['First Warning', 'Final Warning', 'Last Warning', 'Fine Issued'].includes(action))
      .map((action) => action === 'Other' ? otherActionTaken : action)
      .filter(Boolean);
    const finalActions = [requiredEscalationAction, ...additionalActions];

    if (!violatorId || !violatorName || !finalViolationType || !description || !location) {
      alert('Please fill out all mandatory fields before registering.');
      return;
    }

    // Final save-time guard: the escalation value is derived from saved records
    // and cannot be replaced with an earlier warning level.
    if (monthlyViolationCount > 0 && requiredEscalationAction === 'First Warning') {
      alert('First Warning is not allowed: this person already has a record this month.');
      return;
    }

    const newViolation: Violation = {
      id: generateViolationId(),
      category,
      type: finalViolationType,
      violatorId,
      violatorName,
      violatorType,
      department,
      company: company || 'Mogadishu Port Authority',
      position: position || undefined,
      description: `${violationSubtype}: ${description}`,
      date: todayStr,
      time: timeStr,
      location,
      officerName: reporterName.trim(),
      evidence: evidencePhoto ? {
        photo: evidenceMimeType.startsWith('image/') ? evidencePhoto : undefined,
        video: evidenceMimeType.startsWith('video/') ? evidencePhoto : undefined,
        document: !evidenceMimeType.startsWith('image/') && !evidenceMimeType.startsWith('video/') ? evidencePhoto : undefined
      } : {},
      witnessName: witnessName || undefined,
      phoneNumber: phoneNumber || undefined,
      ruleViolated: ruleViolated || undefined,
      riskLevel,
      evidenceTypes,
      vehiclePlateNumber: vehiclePlateNumber || undefined,
      vehicleType: vehicleType || undefined,
      speedRecorded: speedRecorded ? Number(speedRecorded) : undefined,
      allowedSpeed: allowedSpeed ? Number(allowedSpeed) : undefined,
      vehicleCompanyName: vehicleCompanyName || undefined,
      driverName: driverName || undefined,
      actionTaken: finalActions,
      fineNumber: fineNumber || undefined,
      fineAmount: fineAmount ? Number(fineAmount) : undefined,
      paymentStatus,
      reporterEmployeeId: reporterEmployeeId || undefined,
      reporterDate: reporterDate || todayStr,
      reporterSignature: reporterSignature || undefined,
      supervisorName: supervisorName || undefined,
      hseManagerName: hseManagerName || undefined,
      approvalDate: approvalDate || undefined,
      approvalSignature: approvalSignature || undefined,
      violationStatus,
      remarks: remarks || undefined,
      status: 'Pending', // All registered violations must be approved by HSE Manager
    };

    onAddViolation(newViolation);
    setIsRegistering(false);
    
    // Reset Form Fields
    setViolatorId('');
    setViolatorName('');
    setCompany('');
    setPosition('');
    setViolationType('PPE Violation');
    setOtherViolationType('');
    setDescription('');
    setLocation('');
    setPhoneNumber('');
    setRuleViolated('');
    setRiskLevel('Low');
    setEvidenceTypes(['Photo']);
    setWitnessName('');
    setVehiclePlateNumber('');
    setVehicleType('');
    setSpeedRecorded('');
    setAllowedSpeed('');
    setVehicleCompanyName('');
    setDriverName('');
    setActionTaken(['First Warning']);
    setOtherActionTaken('');
    setFineNumber('');
    setFineAmount('');
    setPaymentStatus('Unpaid');
    setReporterName('');
    setReporterEmployeeId('');
    setReporterDate(todayStr);
    setReporterSignature('');
    setSupervisorName('');
    setHseManagerName('');
    setApprovalDate(todayStr);
    setApprovalSignature('');
    setViolationStatus('Open');
    setRemarks('');
    setEvidencePhoto('');
    setEvidenceFileName('');
    setEvidenceMimeType('');
  };

  // Filters logic
  const filteredViolations = violations.filter(v => {
    const matchesSearch = 
      v.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.violatorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.violatorId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'All' || v.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
    const matchesEntity = entityFilter === 'All' || v.violatorType === entityFilter;

    return matchesSearch && matchesCategory && matchesStatus && matchesEntity;
  });

  return (
    <div className="space-y-6">
      {/* Header and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-port-blue-900 flex items-center gap-2">
            <AlertTriangle className="text-port-orange-500 w-6 h-6" />
            Violation Registration & Approval Center
          </h2>
          <p className="text-xs text-gray-500 mt-1">Register HSE violations, upload evidence, and approve warnings or automated fines.</p>
        </div>
        
        {/* Only HSE Officers, Safety personnel and admins can log violations */}
        {(currentUserRole === 'HSE_OFFICER' || currentUserRole === 'ADMINISTRATOR' || currentUserRole === 'SECURITY') && (
          <button 
            id="register_violation_btn"
            onClick={() => setIsRegistering(true)}
            className="bg-port-orange-500 hover:bg-port-orange-600 transition-colors text-white font-medium px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Register New Violation
          </button>
        )}
      </div>

      {/* Stats Quickbar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
        <div>
          <div className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider font-display">Pending Review</div>
          <div className="text-xl font-bold text-amber-600 font-mono mt-0.5">
            {violations.filter(v => v.status === 'Pending').length}
          </div>
        </div>
        <div>
          <div className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider font-display">Approved Violations</div>
          <div className="text-xl font-bold text-green-600 font-mono mt-0.5">
            {violations.filter(v => v.status === 'Approved').length}
          </div>
        </div>
        <div>
          <div className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider font-display">Rejected Cases</div>
          <div className="text-xl font-bold text-red-500 font-mono mt-0.5">
            {violations.filter(v => v.status === 'Rejected').length}
          </div>
        </div>
        <div>
          <div className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider font-display">Total Logged</div>
          <div className="text-xl font-bold text-port-blue-900 font-mono mt-0.5">
            {violations.length}
          </div>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="violation_search"
            type="text"
            placeholder="Search by name, ID, violation description, code or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 w-full rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
          />
        </div>
        
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 w-full md:w-auto">
          <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600 focus:outline-none focus:ring-1 focus:ring-port-blue-500">
            <option value="All">All: Employee, Contractor, Visitor, Vehicle</option>
            <option value="Employee">Employee</option>
            <option value="Contractor">Contractor</option>
            <option value="Visitor">Visitor</option>
            <option value="Vehicle">Vehicle</option>
          </select>
          {/* Category Filter */}
          <div className="relative w-full sm:w-auto">
            <select
              id="violation_category_filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="pl-3 pr-8 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600 focus:outline-none focus:ring-1 focus:ring-port-blue-500 appearance-none cursor-pointer w-full"
            >
              <option value="All">All Categories</option>
              <option value="PPE">PPE Violations</option>
              <option value="VEHICLE">Vehicle Violations</option>
              <option value="WORK_SAFETY">Work Safety</option>
            </select>
            <Filter className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Status Filter */}
          <div className="relative w-full sm:w-auto">
            <select
              id="violation_status_filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-3 pr-8 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600 focus:outline-none focus:ring-1 focus:ring-port-blue-500 appearance-none cursor-pointer w-full"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <Filter className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Main Table of Violations */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Violator</th>
                <th className="px-6 py-4">Violation Category</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Date/Time</th>
                <th className="px-6 py-4">Officer</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
              {filteredViolations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                    No violations registered matching your search criteria.
                  </td>
                </tr>
              ) : (
                filteredViolations.map((v, index) => (
                  <tr key={index} className="hover:bg-port-blue-50/20 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-port-blue-800">
                      {v.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-950">{v.violatorName}</div>
                      <div className="text-[10px] text-gray-500 font-mono mt-0.5 flex items-center gap-1.5">
                        <span className="bg-gray-100 px-1.5 py-0.2 rounded text-gray-700 font-bold uppercase">{v.violatorType}</span>
                        <span>{v.violatorId}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-2 py-1 rounded-lg">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${
                          v.category === 'PPE' ? 'bg-port-orange-500' : v.category === 'VEHICLE' ? 'bg-amber-500' : 'bg-red-500'
                        }`}></span>
                        <span className="font-bold text-gray-800">{v.type}</span>
                      </div>
                      <div className="text-[10px] text-gray-400 mt-1">{v.location}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs truncate text-gray-600 font-light" title={v.description}>
                        {v.description}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono">
                      <div>{v.date}</div>
                      <div className="text-gray-400 mt-0.5">{v.time}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-600">
                      {v.officerName}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                        v.status === 'Approved' ? 'bg-green-50 text-green-700 border border-green-200' :
                        v.status === 'Pending' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end items-center gap-2">
                        <button
                          onClick={() => setInspectingViolation(v)}
                          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
                          title="Inspect Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingViolation({ ...v })}
                          className="p-1.5 hover:bg-amber-50 rounded-lg text-gray-500 hover:text-amber-700 transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDownloadPdf(v)}
                          className="p-1.5 hover:bg-green-50 rounded-lg text-gray-500 hover:text-green-700 transition-colors cursor-pointer"
                          title="PDF Download"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(v)}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-700 transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        
                        {v.status === 'Pending' && (currentUserRole === 'HSE_MANAGER' || currentUserRole === 'ADMINISTRATOR') && (
                          <>
                            <button
                              onClick={() => onUpdateViolationStatus(v.id, 'Approved')}
                              className="p-1.5 hover:bg-green-50 rounded-lg text-green-600 hover:text-green-800 transition-colors cursor-pointer"
                              title="Approve & Escalate Warnings"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onUpdateViolationStatus(v.id, 'Rejected')}
                              className="p-1.5 hover:bg-red-50 rounded-lg text-red-600 hover:text-red-800 transition-colors cursor-pointer"
                              title="Reject Violation"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: EDIT VIOLATION */}
      {editingViolation && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-60">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <h3 className="text-base font-display font-bold text-gray-900 flex items-center gap-2"><Edit3 className="w-5 h-5 text-amber-600" /> Edit Violation</h3>
                <p className="text-xs text-gray-500 mt-0.5">{editingViolation.id}</p>
              </div>
              <button type="button" onClick={() => setEditingViolation(null)} className="p-1.5 hover:bg-gray-200 text-gray-500 rounded-lg cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="text-xs font-semibold text-gray-600">Violator Name
                <input required value={editingViolation.violatorName} onChange={(e) => setEditingViolation({ ...editingViolation, violatorName: e.target.value })} className="mt-1 px-3 py-2 w-full rounded-xl bg-gray-50 border border-gray-200 font-normal focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
              </label>
              <label className="text-xs font-semibold text-gray-600">Violation Type
                <input required value={editingViolation.type} onChange={(e) => setEditingViolation({ ...editingViolation, type: e.target.value })} className="mt-1 px-3 py-2 w-full rounded-xl bg-gray-50 border border-gray-200 font-normal focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
              </label>
              <label className="text-xs font-semibold text-gray-600">Location
                <input required value={editingViolation.location} onChange={(e) => setEditingViolation({ ...editingViolation, location: e.target.value })} className="mt-1 px-3 py-2 w-full rounded-xl bg-gray-50 border border-gray-200 font-normal focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
              </label>
              <label className="text-xs font-semibold text-gray-600">Status
                <select value={editingViolation.status} onChange={(e) => setEditingViolation({ ...editingViolation, status: e.target.value as Violation['status'] })} className="mt-1 px-3 py-2 w-full rounded-xl bg-gray-50 border border-gray-200 font-normal focus:outline-none focus:ring-1 focus:ring-port-blue-500">
                  <option value="Pending">Pending</option><option value="Approved">Approved</option><option value="Rejected">Rejected</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-gray-600 sm:col-span-2">Description
                <textarea required rows={4} value={editingViolation.description} onChange={(e) => setEditingViolation({ ...editingViolation, description: e.target.value })} className="mt-1 px-3 py-2 w-full rounded-xl bg-gray-50 border border-gray-200 font-normal resize-none focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
              </label>
            </div>
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingViolation(null)} className="px-4 py-2 bg-white border border-gray-200 text-gray-700 font-semibold text-xs rounded-xl cursor-pointer">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-port-orange-500 hover:bg-port-orange-600 text-white font-semibold text-xs rounded-xl flex items-center gap-2 cursor-pointer"><Save className="w-4 h-4" /> Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 1: REGISTER VIOLATION FORM */}
      {isRegistering && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <h3 className="text-base font-display font-bold text-gray-900 flex items-center gap-2">
                  <AlertTriangle className="text-port-orange-500 w-5 h-5" />
                  HSE Violation Registration Form
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">Violation ID: {generateViolationId()}</p>
              </div>
              <button 
                onClick={() => setIsRegistering(false)}
                className="p-1.5 hover:bg-gray-200 text-gray-500 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-6">
              <section className="space-y-3">
                <h4 className="text-xs font-bold text-port-blue-900 uppercase tracking-wider">1. Violation Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Violation ID</label>
                    <input type="text" readOnly value={generateViolationId()} className="w-full px-3 py-2 rounded-xl bg-gray-100 border border-gray-200 text-xs font-mono text-gray-600" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Date</label>
                    <input type="date" readOnly value={todayStr} className="w-full px-3 py-2 rounded-xl bg-gray-100 border border-gray-200 text-xs text-gray-600" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Time</label>
                    <input type="time" readOnly value={timeStr} className="w-full px-3 py-2 rounded-xl bg-gray-100 border border-gray-200 text-xs text-gray-600" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Department *</label>
                    <input
                      type="text"
                      required
                      placeholder="Enter department"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Location *</label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input type="text" required placeholder="Berth 3 Cargo Apron" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full pl-9 pr-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <h4 className="text-xs font-bold text-port-blue-900 uppercase tracking-wider">2. Offender Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Full Name *</label>
                    <input type="text" required placeholder="Ahmed Omar" value={violatorName} onChange={(e) => setViolatorName(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Employee ID *</label>
                    <input type="text" required placeholder="EMP-409" value={violatorId} onChange={(e) => setViolatorId(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Company / Contractor</label>
                    <input type="text" placeholder="Mogadishu Port Authority" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Position / Job Title</label>
                    <input type="text" placeholder="Deckhand" value={position} onChange={(e) => setPosition(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Phone Number</label>
                    <input type="tel" placeholder="+252..." value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Offender Type</label>
                    <select value={violatorType} onChange={(e) => setViolatorType(e.target.value as any)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 cursor-pointer">
                      <option value="Employee">Employee</option>
                      <option value="Contractor">Contractor</option>
                      <option value="Visitor">Visitor</option>
                      <option value="Vehicle">Vehicle</option>
                    </select>
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <h4 className="text-xs font-bold text-port-blue-900 uppercase tracking-wider">3. Violation Type</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {violationOptions.map((option) => (
                    <label key={option} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700 cursor-pointer">
                      <input type="checkbox" checked={violationType === option} onChange={() => setViolationTypeFromOption(option)} className="rounded border-gray-300 text-port-orange-500 focus:ring-port-orange-500" />
                      {option}
                    </label>
                  ))}
                </div>
                {violationType === 'Other' && (
                  <input type="text" required placeholder="Other violation type" value={otherViolationType} onChange={(e) => setOtherViolationType(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                )}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Violation Description / Subtype</label>
                  <select value={violationSubtype} onChange={(e) => setViolationSubtype(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500">
                    {(subtypeOptions[violationType] ?? []).map((item) => <option key={item}>{item}</option>)}
                  </select>
                </div>
              </section>

              <section className="space-y-3">
                <h4 className="text-xs font-bold text-port-blue-900 uppercase tracking-wider">4. Violation Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Violation Description *</label>
                    <textarea required rows={3} placeholder="Describe the violation observed..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 resize-none" />
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Rule / Policy Violated</label>
                      <input type="text" placeholder="Policy or rule reference" value={ruleViolated} onChange={(e) => setRuleViolated(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Risk Level</label>
                      <select value={riskLevel} onChange={(e) => setRiskLevel(e.target.value as any)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 cursor-pointer">
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <h4 className="text-xs font-bold text-port-blue-900 uppercase tracking-wider">5. Evidence</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {(['Photo', 'Video', 'Documents', 'Witnesses'] as const).map((type) => (
                    <label key={type} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700 cursor-pointer">
                      <input type="checkbox" checked={evidenceTypes.includes(type)} onChange={() => toggleEvidenceType(type)} className="rounded border-gray-300 text-port-orange-500 focus:ring-port-orange-500" />
                      {type}
                    </label>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div onDragOver={handleDragOver} onDrop={handleDrop} onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:bg-port-blue-50/20 hover:border-port-blue-500 transition-all cursor-pointer">
                    <input ref={fileInputRef} type="file" className="hidden" accept="image/*,video/*,.pdf,.doc,.docx" onChange={handleFileSelect} />
                    {evidencePhoto ? (
                      <div className="space-y-2">
                        {evidenceMimeType.startsWith('image/') && <img src={evidencePhoto} alt="Evidence Preview" className="max-w-full h-40 object-contain rounded-lg mx-auto border border-gray-200 shadow-xs" />}
                        {evidenceMimeType.startsWith('video/') && <video src={evidencePhoto} controls className="max-w-full h-48 rounded-lg mx-auto border border-gray-200" onClick={(event) => event.stopPropagation()} />}
                        {!evidenceMimeType.startsWith('image/') && !evidenceMimeType.startsWith('video/') && <FileText className="w-10 h-10 text-port-blue-600 mx-auto" />}
                        <p className="text-xs font-semibold text-gray-700 break-all">{evidenceFileName}</p>
                        <p className="text-xs text-green-600 font-bold flex items-center justify-center gap-1"><CheckCircle className="w-3.5 h-3.5" /> Evidence Linked Successfully</p>
                      </div>
                    ) : (
                      <div className="space-y-1 text-gray-500">
                        <Upload className="w-6 h-6 text-gray-400 mx-auto" />
                        <p className="text-xs font-semibold">Upload photo, video, or document</p>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Witnesses</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                      <input type="text" placeholder="Witness name(s)" value={witnessName} onChange={(e) => setWitnessName(e.target.value)} className="w-full pl-9 pr-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <h4 className="text-xs font-bold text-port-blue-900 uppercase tracking-wider">6. Vehicle Information (If Applicable)</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <input type="text" placeholder="Vehicle Plate Number" value={vehiclePlateNumber} onChange={(e) => setVehiclePlateNumber(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input type="text" placeholder="Vehicle Type" value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input type="text" placeholder="Company Name" value={vehicleCompanyName} onChange={(e) => setVehicleCompanyName(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input type="text" placeholder="Driver Name" value={driverName} onChange={(e) => setDriverName(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                </div>
                {violationType === 'Speed Violation' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <input required type="number" min="0" placeholder="Speed Recorded (km/h)" value={speedRecorded} onChange={(e) => setSpeedRecorded(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                    <input required type="number" min="0" placeholder="Allowed Speed (km/h)" value={allowedSpeed} onChange={(e) => setAllowedSpeed(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  </div>
                )}
              </section>

              <section className="space-y-3">
                <h4 className="text-xs font-bold text-port-blue-900 uppercase tracking-wider">7. Monthly Warning & Fine Level</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {['First Warning', 'Last Warning', 'Fine Issued'].map((level) => {
                    const isRequired = requiredEscalationAction === level;
                    return (
                      <div
                        key={level}
                        className={`rounded-xl border px-3 py-3 text-xs font-bold flex items-center gap-2 ${isRequired
                          ? level === 'Fine Issued' ? 'border-red-300 bg-red-50 text-red-800' : 'border-amber-300 bg-amber-50 text-amber-800'
                          : 'border-gray-200 bg-gray-100 text-gray-400'}`}
                      >
                        <input type="radio" checked={isRequired} readOnly disabled={!isRequired} />
                        {level}
                      </div>
                    );
                  })}
                </div>
                <div className={`rounded-xl border px-3 py-2.5 text-[11px] ${requiredEscalationAction === 'Fine Issued' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-port-blue-50 border-port-blue-100 text-port-blue-800'}`}>
                  {!violatorId.trim()
                    ? 'Enter the person ID. The system will automatically select the correct monthly level.'
                    : requiredEscalationAction === 'First Warning'
                      ? `No earlier warning was found for this ID in ${currentMonth}. First Warning is required.`
                      : requiredEscalationAction === 'Last Warning'
                        ? `This ID already received First Warning in ${currentMonth}. First Warning is blocked; Last Warning is required.`
                        : `This ID already completed both warning levels in ${currentMonth}. More warnings are blocked and a Fine is required.`}
                </div>

                <h5 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider pt-2">Additional Action (Optional)</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {additionalActionOptions.map((option) => (
                    <label key={option} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700 cursor-pointer">
                      <input type="checkbox" checked={actionTaken.includes(option)} onChange={() => toggleActionTaken(option)} className="rounded border-gray-300 text-port-orange-500 focus:ring-port-orange-500" />
                      {option}
                    </label>
                  ))}
                </div>
                {actionTaken.includes('Other') && (
                  <input type="text" placeholder="Other action taken" value={otherActionTaken} onChange={(e) => setOtherActionTaken(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                )}
              </section>

              <section className="space-y-3">
                <h4 className="text-xs font-bold text-port-blue-900 uppercase tracking-wider">8. Fine Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input type="text" placeholder="Fine Number" value={fineNumber} onChange={(e) => setFineNumber(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input type="number" min="0" placeholder="Fine Amount" value={fineAmount} onChange={(e) => setFineAmount(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as any)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 cursor-pointer">
                    <option value="Unpaid">Unpaid</option>
                    <option value="Paid">Paid</option>
                    <option value="Waived">Waived</option>
                  </select>
                </div>
              </section>

              <section className="space-y-3">
                <h4 className="text-xs font-bold text-port-blue-900 uppercase tracking-wider">9. Reported By</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <input type="text" required placeholder="Reporter name" value={reporterName} onChange={(e) => setReporterName(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input type="text" placeholder="Employee ID" value={reporterEmployeeId} onChange={(e) => setReporterEmployeeId(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input type="date" value={reporterDate} onChange={(e) => setReporterDate(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input type="text" placeholder="Signature" value={reporterSignature} onChange={(e) => setReporterSignature(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                </div>
              </section>

              <section className="space-y-3">
                <h4 className="text-xs font-bold text-port-blue-900 uppercase tracking-wider">10. Approval</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input type="text" placeholder="Supervisor Name" value={supervisorName} onChange={(e) => setSupervisorName(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input type="text" placeholder="HSE Manager Name" value={hseManagerName} onChange={(e) => setHseManagerName(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input type="date" value={approvalDate} onChange={(e) => setApprovalDate(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <input type="text" placeholder="Signature" value={approvalSignature} onChange={(e) => setApprovalSignature(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500" />
                  <select value={violationStatus} onChange={(e) => setViolationStatus(e.target.value as any)} className="md:col-span-2 w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 cursor-pointer">
                    <option value="Open">Open</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Pending Payment">Pending Payment</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </section>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Internal Remarks / Notes</label>
                <textarea
                  rows={4}
                  placeholder="Write remarks or notes..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 resize-y"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:justify-end gap-3 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => {
                  setViolationType('PPE Violation');
                  setDescription('');
                  setLocation('');
                  setViolatorId('');
                  setViolatorName('');
                  setEvidencePhoto('');
                }} className="px-4 py-2 rounded-xl bg-port-blue-50 hover:bg-port-blue-100 text-port-blue-800 font-semibold text-xs cursor-pointer flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" /> New Violation
                </button>
                <button type="button" onClick={() => setIsRegistering(false)} className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs cursor-pointer flex items-center justify-center gap-2">
                  <X className="w-4 h-4" /> Cancel
                </button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-port-orange-500 hover:bg-port-orange-600 text-white font-semibold text-xs shadow-sm cursor-pointer flex items-center justify-center gap-2">
                  <Save className="w-4 h-4" /> Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: INSPECT INCIDENT DETAIL DRAWER */}
      {inspectingViolation && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150 overflow-hidden">
            
            {/* Header */}
            <div className="p-6 bg-port-blue-900 text-white flex justify-between items-center">
              <div>
                <div className="text-[10px] uppercase font-bold tracking-wider text-port-orange-500">Case Investigation File</div>
                <h3 className="text-base font-display font-bold mt-1">{inspectingViolation.id}</h3>
              </div>
              <button 
                onClick={() => setInspectingViolation(null)}
                className="p-1.5 hover:bg-white/10 rounded-lg text-port-blue-100 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Evidence Photo banner if exists */}
              {inspectingViolation.evidence?.photo && (
                <div className="relative rounded-xl overflow-hidden border border-gray-200 h-44 bg-gray-50">
                  <img 
                    src={inspectingViolation.evidence.photo} 
                    alt="Violation Evidence" 
                    className="w-full h-full object-cover" 
                  />
                  <div className="absolute top-2 left-2 bg-port-orange-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    Primary Evidence Photo
                  </div>
                </div>
              )}

              {/* Status Header */}
              <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-xs text-gray-500 font-medium">Approval Status:</span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                  inspectingViolation.status === 'Approved' ? 'bg-green-100 text-green-800' :
                  inspectingViolation.status === 'Pending' ? 'bg-amber-100 text-amber-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {inspectingViolation.status}
                </span>
              </div>

              {/* Key fields */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-gray-400 font-semibold uppercase tracking-wider">Violator</div>
                  <div className="font-bold text-gray-900 mt-1">{inspectingViolation.violatorName}</div>
                  <div className="text-gray-500 font-mono text-[10px] mt-0.5">{inspectingViolation.violatorId} ({inspectingViolation.violatorType})</div>
                </div>
                <div>
                  <div className="text-gray-400 font-semibold uppercase tracking-wider">Entity Company</div>
                  <div className="font-bold text-gray-900 mt-1">{inspectingViolation.company}</div>
                  <div className="text-gray-500 mt-0.5">{inspectingViolation.department}</div>
                </div>
                
                <div>
                  <div className="text-gray-400 font-semibold uppercase tracking-wider">Infraction Details</div>
                  <div className="font-bold text-gray-900 mt-1">{inspectingViolation.type}</div>
                  <div className="text-gray-500 mt-0.5">Category: {inspectingViolation.category}</div>
                </div>
                <div>
                  <div className="text-gray-400 font-semibold uppercase tracking-wider">Location / Venue</div>
                  <div className="font-bold text-gray-900 mt-1">{inspectingViolation.location}</div>
                </div>

                <div>
                  <div className="text-gray-400 font-semibold uppercase tracking-wider">Date & Time</div>
                  <div className="font-bold text-gray-900 mt-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    {inspectingViolation.date}
                  </div>
                  <div className="text-gray-500 font-mono mt-0.5 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {inspectingViolation.time}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 font-semibold uppercase tracking-wider">Reporting HSE Officer</div>
                  <div className="font-bold text-gray-900 mt-1">{inspectingViolation.officerName}</div>
                </div>
              </div>

              {/* Description box */}
              <div className="p-4 bg-port-blue-50/50 rounded-xl border border-port-blue-100">
                <div className="text-xs font-bold text-port-blue-900 mb-1 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-port-blue-500" />
                  Violation Narrative Log:
                </div>
                <p className="text-xs text-gray-700 leading-relaxed font-light">{inspectingViolation.description}</p>
              </div>

              {/* Witness and remarks */}
              {(inspectingViolation.witnessName || inspectingViolation.remarks) && (
                <div className="space-y-2 text-xs border-t border-gray-100 pt-3">
                  {inspectingViolation.witnessName && (
                    <div>
                      <span className="text-gray-400 font-semibold">Witness: </span>
                      <span className="text-gray-900 font-medium">{inspectingViolation.witnessName}</span>
                    </div>
                  )}
                  {inspectingViolation.remarks && (
                    <div>
                      <span className="text-gray-400 font-semibold">Confidential Remarks: </span>
                      <span className="text-gray-700 font-light italic">"{inspectingViolation.remarks}"</span>
                    </div>
                  )}
                </div>
              )}

              {/* Escalation warnings / Fine alerts info */}
              {inspectingViolation.status === 'Approved' && (
                <div className="p-3 bg-green-50 rounded-lg border border-green-200 flex items-start gap-2 text-[11px] text-green-800">
                  <ShieldCheck className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Automated Safety Rule Verification Passed:</span> Warning and fine balances were successfully updated based on current active logs.
                  </div>
                </div>
              )}

              {/* Review Panel for Managers */}
              {inspectingViolation.status === 'Pending' && (currentUserRole === 'HSE_MANAGER' || currentUserRole === 'ADMINISTRATOR') ? (
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 space-y-3">
                  <div className="text-xs font-bold text-amber-900 flex items-center gap-1">
                    <User className="w-4 h-4 text-amber-600" />
                    Manager Action Panel Required
                  </div>
                  <p className="text-[11px] text-amber-800">Please review the evidence and approve or reject this violation report. Approval triggers standard warning escalation sequences or fine generations automatically.</p>
                  
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => {
                        onUpdateViolationStatus(inspectingViolation.id, 'Approved');
                        setInspectingViolation(null);
                      }}
                      className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Approve & Update Ledgers
                    </button>
                    <button
                      onClick={() => {
                        onUpdateViolationStatus(inspectingViolation.id, 'Rejected');
                        setInspectingViolation(null);
                      }}
                      className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject Report
                    </button>
                  </div>
                </div>
              ) : null}

            </div>

            {/* Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setInspectingViolation(null)}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Close File
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
