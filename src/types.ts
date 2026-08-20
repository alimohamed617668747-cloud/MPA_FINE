export type UserRole = 'HSE_OFFICER' | 'HSE_MANAGER' | 'FINANCE' | 'SECURITY' | 'HR' | 'ADMINISTRATOR';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
}

export type ViolationCategoryType = 'PPE' | 'VEHICLE' | 'WORK_SAFETY';

export type ViolationStatus = 'Pending' | 'Approved' | 'Rejected';

export interface Violation {
  id: string; // Auto-generated e.g., VIO-2026-001
  category: ViolationCategoryType;
  type: string; // e.g. "No Helmet", "Overspeed"
  violatorId: string; // Employee ID or Driver ID or Visitor Pass
  violatorName: string;
  violatorType: 'Employee' | 'Contractor' | 'Visitor' | 'Vehicle';
  department: string;
  company: string;
  position?: string;
  description: string;
  date: string;
  time: string;
  location: string;
  officerName: string;
  evidence: {
    photo?: string;
    video?: string;
    document?: string;
  };
  witnessName?: string;
  remarks?: string;
  phoneNumber?: string;
  ruleViolated?: string;
  riskLevel?: 'Low' | 'Medium' | 'High' | 'Critical';
  evidenceTypes?: Array<'Photo' | 'Video' | 'Documents' | 'Witnesses'>;
  vehiclePlateNumber?: string;
  vehicleType?: string;
  speedRecorded?: number;
  allowedSpeed?: number;
  vehicleCompanyName?: string;
  driverName?: string;
  actionTaken?: string[];
  fineNumber?: string;
  fineAmount?: number;
  paymentStatus?: 'Unpaid' | 'Paid' | 'Waived';
  reporterEmployeeId?: string;
  reporterDate?: string;
  reporterSignature?: string;
  supervisorName?: string;
  hseManagerName?: string;
  approvalDate?: string;
  approvalSignature?: string;
  violationStatus?: 'Open' | 'Under Review' | 'Pending Payment' | 'Closed';
  status: ViolationStatus;
  warningIssued?: boolean;
  fineIssued?: boolean;
}

export type WarningLevel = 'First Warning' | 'Last Warning' | 'Third Violation → Automatic Fine';

export interface Warning {
  id: string; // WRN-2026-001
  employeeId: string;
  employeeName: string;
  violationId: string;
  violationType: string;
  warningLevel: WarningLevel;
  officerName: string;
  date: string;
  reason: string;
  status: 'Active' | 'Reset';
}

export type FineStatus = 'Pending' | 'Paid' | 'Overdue' | 'Cancelled';

export interface Fine {
  id: string; // FIN-2026-001
  violationId: string;
  violatorId: string;
  violatorName: string;
  violatorType: 'Employee' | 'Contractor' | 'Visitor' | 'Vehicle';
  department: string;
  company: string;
  violationType: string;
  amount: number;
  currency: string; // Default: 'USD' or 'AED' or 'SOM' (let's use 'USD' or 'AED' or default $)
  reason: string;
  issueDate: string;
  dueDate: string;
  status: FineStatus;
  officerName: string;
}

export interface Payment {
  receiptNumber: string; // REC-2026-001
  fineId: string;
  violatorName: string;
  amount: number;
  paymentMethod: 'Cash' | 'Bank' | 'Mobile Money';
  referenceNumber: string;
  paymentDate: string;
  receivedBy: string;
}

export type AppealStatus = 'Pending' | 'Approved' | 'Rejected';

export interface Appeal {
  id: string; // APP-2026-001
  fineId: string;
  violatorName: string;
  reason: string;
  documentUrl?: string;
  reviewOfficer?: string;
  decision: AppealStatus;
  decisionDate?: string;
}

export interface RepeatOffender {
  violatorId: string;
  violatorName: string;
  violatorType: 'Employee' | 'Contractor' | 'Visitor' | 'Vehicle';
  department: string;
  company: string;
  violationCount: number;
  warningsCount: number;
  finesCount: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
}

export interface FineSettings {
  helmetFine: number;
  vestFine: number;
  shoesFine: number;
  glovesFine: number;
  eyeProtectionFine: number;
  hearingProtectionFine: number;
  overspeedFine: number;
  smokingFine: number;
  parkingFine: number;
  unauthorizedEntryFine: number;
  customFine: number;
}

export interface SpeedRules {
  walkingZone: number; // 10
  operationalArea: number; // 20
  heavyEquipmentArea: number; // 15
  containerYard: number; // 20
  restrictedArea: number; // 5
}

export interface VehicleViolationData {
  id: string;
  vehiclePlate: string;
  vehicleType: string;
  company: string;
  driverName: string;
  speed: number;
  allowedSpeed: number;
  violationType: string;
  location: string;
  cameraName: string;
  officerName: string;
  evidencePhoto?: string;
  fineAmount: number;
  date: string;
}

export interface EmployeeViolationData {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  company: string;
  supervisorName: string;
  violationType: string;
  description: string;
  warningLevel: WarningLevel;
  fineAmount: number;
  officerName: string;
  evidencePhoto?: string;
  status: ViolationStatus;
}

export interface ContractorViolationData {
  id: string;
  contractorName: string;
  company: string;
  contractNumber: string;
  violationType: string;
  warningLevel: string;
  fineAmount: number;
  evidencePhoto?: string;
  officerName: string;
  status: ViolationStatus;
}

export interface VisitorViolationData {
  id: string;
  visitorName: string;
  visitorPass: string;
  company: string;
  hostName: string;
  violationType: string;
  location: string;
  officerName: string;
  evidencePhoto?: string;
  fineAmount: number;
  status: ViolationStatus;
}

export interface EvidenceFile {
  id: string;
  fileName: string;
  fileType: 'Photo' | 'Video' | 'PDF' | 'Document';
  fileSize: string;
  uploadedBy: string;
  uploadedDate: string;
  associatedId: string; // violation or fine id
  url: string;
  associatedPersonId?: string;
  associatedPersonName?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: UserRole;
  action: string;
  details: string;
  ipAddress: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'danger';
  timestamp: string;
  read: boolean;
}
