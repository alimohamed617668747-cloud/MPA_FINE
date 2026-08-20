import {
  Appeal, AuditLog, EvidenceFile, Fine, FineSettings, Notification, Payment,
  RepeatOffender, SpeedRules, Violation, Warning,
} from './types';

export const INITIAL_FINE_SETTINGS: FineSettings = {
  helmetFine: 50, vestFine: 50, shoesFine: 75, glovesFine: 40,
  eyeProtectionFine: 60, hearingProtectionFine: 50, overspeedFine: 150,
  smokingFine: 200, parkingFine: 100, unauthorizedEntryFine: 250, customFine: 100,
};

export const INITIAL_SPEED_RULES: SpeedRules = {
  walkingZone: 10, operationalArea: 20, heavyEquipmentArea: 15,
  containerYard: 20, restrictedArea: 5,
};

export const VIOLATION_CATEGORIES = {
  PPE: ['No Helmet', 'No Safety Vest', 'No Safety Shoes', 'No Gloves', 'No Eye Protection', 'No Hearing Protection', 'Improper PPE', 'Expired PPE'],
  VEHICLE: ['Overspeed', 'Wrong Parking', 'Restricted Area Entry', 'Unsafe Driving', 'No Seatbelt', 'Unauthorized Vehicle', 'Improper Loading', 'Dangerous Driving', 'Blocking Road', 'Wrong Direction'],
  WORK_SAFETY: ['Smoking', 'Phone Usage', 'Unauthorized Entry', 'No Work Permit', 'Unsafe Behavior', 'Ignoring Safety Rules', 'Ignoring Supervisor Instruction', 'Working at Height without Protection', 'Lifting Safety Violation', 'Electrical Safety Violation', 'Housekeeping Violation', 'Environmental Violation'],
};

export const INITIAL_VIOLATIONS: Violation[] = [
  { id:'VIO-2026-001', category:'PPE', type:'No Helmet', violatorId:'EMP-409', violatorName:'Ahmed Omar', violatorType:'Employee', department:'Marine Operations', company:'Mogadishu Port Authority', position:'Deckhand', description:'Spotted on Berth 3 without wearing the mandatory safety helmet during vessel discharge operations.', date:'2026-07-01', time:'09:15', location:'Berth 3 Cargo Area', officerName:'Hassan Gure', evidence:{photo:'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400'}, status:'Approved', warningIssued:true, fineIssued:false },
  { id:'VIO-2026-002', category:'VEHICLE', type:'Overspeed', violatorId:'PLT-552', violatorName:'Mohamed Abdi', violatorType:'Vehicle', department:'Logistics', company:'FastPort Logistics', description:'Container reach stacker clocked traveling at 32 km/h in an operational zone with a 20 km/h limit.', date:'2026-07-02', time:'14:30', location:'Container Yard Zone B', officerName:'Ali Farah', evidence:{photo:'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400'}, status:'Approved', warningIssued:false, fineIssued:true },
  { id:'VIO-2026-003', category:'WORK_SAFETY', type:'Smoking', violatorId:'CON-883', violatorName:'John Miller', violatorType:'Contractor', department:'Engineering & Maintenance', company:'Apex Marine Maintenance', description:'Contractor caught smoking next to the fuel bunker tanks on Berth 5.', date:'2026-07-03', time:'11:05', location:'Berth 5 Fuel Terminal', officerName:'Hassan Gure', evidence:{photo:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=400'}, status:'Approved', warningIssued:false, fineIssued:true },
  { id:'VIO-2026-004', category:'PPE', type:'No Safety Vest', violatorId:'VIS-312', violatorName:'Yusuf Nur', violatorType:'Visitor', department:'Administration', company:'Horn of Africa Trading', description:'Visitor accessed the main container terminal apron without wearing a high-visibility safety vest.', date:'2026-07-04', time:'16:00', location:'Terminal 1 Gate', officerName:'Fatima Duale', evidence:{photo:'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&q=80&w=400'}, status:'Approved', warningIssued:true, fineIssued:false },
  { id:'VIO-2026-005', category:'WORK_SAFETY', type:'Unauthorized Entry', violatorId:'EMP-112', violatorName:'Ahmed Omar', violatorType:'Employee', department:'Marine Operations', company:'Mogadishu Port Authority', position:'Deckhand', description:'Entered the restricted high-voltage generator building without authorization or permit.', date:'2026-07-05', time:'08:45', location:'Power Substation 2', officerName:'Ali Farah', evidence:{}, status:'Pending', warningIssued:false, fineIssued:false },
  { id:'VIO-2026-006', category:'PPE', type:'No Safety Shoes', violatorId:'EMP-409', violatorName:'Ahmed Omar', violatorType:'Employee', department:'Marine Operations', company:'Mogadishu Port Authority', position:'Deckhand', description:'Second PPE violation: Found working in the storage shed wearing soft canvas shoes instead of steel-toe boots.', date:'2026-07-06', time:'13:10', location:'Shed 4 Warehouse', officerName:'Hassan Gure', evidence:{photo:'https://images.unsplash.com/photo-1508847154043-be12a327dfe6?auto=format&fit=crop&q=80&w=400'}, status:'Approved', warningIssued:true, fineIssued:false },
  { id:'VIO-2026-007', category:'VEHICLE', type:'Wrong Parking', violatorId:'PLT-770', violatorName:'Guled Hersi', violatorType:'Vehicle', department:'Security & Safety', company:'Somali Port Transporters', description:'Truck parked directly blocking the emergency fire hydrant lane near Gate 4.', date:'2026-07-07', time:'10:45', location:'Gate 4 Access Road', officerName:'Fatima Duale', evidence:{photo:'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=400'}, status:'Approved', warningIssued:false, fineIssued:true },
  { id:'VIO-2026-008', category:'PPE', type:'No Eye Protection', violatorId:'EMP-409', violatorName:'Ahmed Omar', violatorType:'Employee', department:'Marine Operations', company:'Mogadishu Port Authority', position:'Deckhand', description:'Third PPE violation! Caught grinding rust from a vessel cleat with no eye goggles.', date:'2026-07-08', time:'08:30', location:'Berth 3 Drydock', officerName:'Hassan Gure', evidence:{}, status:'Approved', warningIssued:false, fineIssued:true },
];

export const INITIAL_WARNINGS: Warning[] = [
  { id:'WRN-2026-001', employeeId:'EMP-409', employeeName:'Ahmed Omar', violationId:'VIO-2026-001', violationType:'No Helmet', warningLevel:'First Warning', officerName:'Hassan Gure', date:'2026-07-01', reason:'First violation of the month. Spotted without helmet.', status:'Active' },
  { id:'WRN-2026-002', employeeId:'VIS-312', employeeName:'Yusuf Nur', violationId:'VIO-2026-004', violationType:'No Safety Vest', warningLevel:'First Warning', officerName:'Fatima Duale', date:'2026-07-04', reason:'First warning issued for accessing apron without high-vis vest.', status:'Active' },
  { id:'WRN-2026-003', employeeId:'EMP-409', employeeName:'Ahmed Omar', violationId:'VIO-2026-006', violationType:'No Safety Shoes', warningLevel:'Last Warning', officerName:'Hassan Gure', date:'2026-07-06', reason:'Second PPE violation in the same month (July). Last warning before automatic fine.', status:'Active' },
];

export const INITIAL_FINES: Fine[] = [
  { id:'FIN-2026-001', violationId:'VIO-2026-002', violatorId:'PLT-552', violatorName:'Mohamed Abdi', violatorType:'Vehicle', department:'Logistics', company:'FastPort Logistics', violationType:'Overspeed', amount:150, currency:'USD', reason:'Clocked at 32 km/h in 20 km/h Container Yard zone.', issueDate:'2026-07-02', dueDate:'2026-07-16', status:'Paid', officerName:'Ali Farah' },
  { id:'FIN-2026-002', violationId:'VIO-2026-003', violatorId:'CON-883', violatorName:'John Miller', violatorType:'Contractor', department:'Engineering & Maintenance', company:'Apex Marine Maintenance', violationType:'Smoking', amount:200, currency:'USD', reason:'Smoking within 15 meters of flammable fuel bunker lines.', issueDate:'2026-07-03', dueDate:'2026-07-17', status:'Pending', officerName:'Hassan Gure' },
  { id:'FIN-2026-003', violationId:'VIO-2026-007', violatorId:'PLT-770', violatorName:'Guled Hersi', violatorType:'Vehicle', department:'Security & Safety', company:'Somali Port Transporters', violationType:'Wrong Parking', amount:100, currency:'USD', reason:'Parked blocking access to designated fire hydrant lane.', issueDate:'2026-07-07', dueDate:'2026-07-21', status:'Pending', officerName:'Fatima Duale' },
  { id:'FIN-2026-004', violationId:'VIO-2026-008', violatorId:'EMP-409', violatorName:'Ahmed Omar', violatorType:'Employee', department:'Marine Operations', company:'Mogadishu Port Authority', violationType:'No Eye Protection', amount:60, currency:'USD', reason:'Automatic fine triggered by 3rd PPE violation (No Helmet → No Shoes → No Eye Protection) in July.', issueDate:'2026-07-08', dueDate:'2026-07-22', status:'Pending', officerName:'Hassan Gure' },
];

export const INITIAL_PAYMENTS: Payment[] = [{ receiptNumber:'REC-2026-001', fineId:'FIN-2026-001', violatorName:'Mohamed Abdi', amount:150, paymentMethod:'Bank', referenceNumber:'TXN-99882241', paymentDate:'2026-07-03', receivedBy:'Sahra Elmi (Finance)' }];
export const INITIAL_APPEALS: Appeal[] = [{ id:'APP-2026-001', fineId:'FIN-2026-003', violatorName:'Guled Hersi', reason:'The blocking was extremely temporary (less than 2 minutes) because of engine trouble, and safety cones were briefly set up.', documentUrl:'mechanic_report.pdf', reviewOfficer:'Mohamud Warsame (HSE Manager)', decision:'Pending' }];
export const INITIAL_REPEAT_OFFENDERS: RepeatOffender[] = [
  { violatorId:'EMP-409', violatorName:'Ahmed Omar', violatorType:'Employee', department:'Marine Operations', company:'Mogadishu Port Authority', violationCount:3, warningsCount:2, finesCount:1, riskLevel:'Critical' },
  { violatorId:'PLT-552', violatorName:'Mohamed Abdi', violatorType:'Vehicle', department:'Logistics', company:'FastPort Logistics', violationCount:2, warningsCount:0, finesCount:2, riskLevel:'High' },
];
export const INITIAL_EVIDENCE_FILES: EvidenceFile[] = [
  { id:'EVD-001', fileName:'VIO-001-no-helmet-berth3.jpg', fileType:'Photo', fileSize:'1.2 MB', uploadedBy:'Hassan Gure', uploadedDate:'2026-07-01', associatedId:'VIO-2026-001', url:'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400' },
  { id:'EVD-002', fileName:'speed_radar_plt552.jpg', fileType:'Photo', fileSize:'840 KB', uploadedBy:'Ali Farah', uploadedDate:'2026-07-02', associatedId:'VIO-2026-002', url:'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400' },
  { id:'EVD-003', fileName:'smoking_terminal_berth5.pdf', fileType:'PDF', fileSize:'2.4 MB', uploadedBy:'Hassan Gure', uploadedDate:'2026-07-03', associatedId:'VIO-2026-003', url:'#' },
];
export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id:'LOG-001', timestamp:'2026-07-08T08:00:10', user:'zakiaweys04@gmail.com', role:'ADMINISTRATOR', action:'USER_LOGIN', details:'Administrator successfully logged into the Port Fine System.', ipAddress:'192.168.10.45' },
  { id:'LOG-002', timestamp:'2026-07-08T08:35:15', user:'Hassan Gure', role:'HSE_OFFICER', action:'REGISTER_VIOLATION', details:'Registered PPE Violation VIO-2026-008 for Ahmed Omar.', ipAddress:'192.168.10.12' },
  { id:'LOG-003', timestamp:'2026-07-08T08:35:16', user:'SYSTEM', role:'ADMINISTRATOR', action:'AUTOMATIC_FINE_ISSUED', details:'Triggered automatic fine FIN-2026-004 for Ahmed Omar (3rd monthly infraction).', ipAddress:'127.0.0.1' },
];
export const INITIAL_NOTIFICATIONS: Notification[] = [
  { id:'NTF-001', title:'New Violation Registered', message:'HSE Officer Hassan Gure registered VIO-2026-008 (No Eye Protection) for Ahmed Omar.', type:'warning', timestamp:'2026-07-08T08:30:00', read:false },
  { id:'NTF-002', title:'Automatic Fine Issued', message:'Fine FIN-2026-004 ($60) automatically generated for Ahmed Omar after 3rd warning rule.', type:'danger', timestamp:'2026-07-08T08:31:00', read:false },
  { id:'NTF-003', title:'Appeal Submitted', message:'Driver Guled Hersi submitted an appeal APP-2026-001 for Fine FIN-2026-003.', type:'info', timestamp:'2026-07-07T11:00:00', read:true },
];
