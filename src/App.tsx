import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  AlertTriangle, 
  FileText, 
  DollarSign, 
  Users, 
  Truck, 
  Building, 
  MapPin, 
  Briefcase, 
  Settings, 
  Clock, 
  Menu, 
  X, 
  Bell, 
  FolderOpen, 
  LogOut, 
  Sparkles,
  Info,
  CheckCircle,
  XCircle,
  Eye,
  Trash2,
  CreditCard,
  User,
  FileSpreadsheet,
  Languages
} from 'lucide-react';

// Types and mock data
import { 
  UserRole, 
  Violation, 
  Warning, 
  Fine, 
  Payment, 
  Appeal, 
  RepeatOffender, 
  FineSettings, 
  SpeedRules,
  EvidenceFile,
  AuditLog,
  Notification,
  WarningLevel
} from './types';

import { 
  INITIAL_VIOLATIONS, 
  INITIAL_WARNINGS, 
  INITIAL_FINES, 
  INITIAL_PAYMENTS, 
  INITIAL_APPEALS, 
  INITIAL_REPEAT_OFFENDERS, 
  INITIAL_EVIDENCE_FILES, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_NOTIFICATIONS, 
  INITIAL_FINE_SETTINGS, 
  INITIAL_SPEED_RULES 
} from './data';

// Components
import DashboardView from './components/DashboardView';
import ViolationManagementView from './components/ViolationManagementView';
import WarningManagementView from './components/WarningManagementView';
import FineManagementView from './components/FineManagementView';
import PaymentManagementView from './components/PaymentManagementView';
import AppealManagementView from './components/AppealManagementView';
import RepeatOffendersView from './components/RepeatOffendersView';
import EvidenceCenterView from './components/EvidenceCenterView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';
import AuditLogView from './components/AuditLogView';
import UsersPermissionsView from './components/UsersPermissionsView';
import AuthView from './components/AuthView';
import { AppLanguage, watchTranslations } from './translations';
import { AuthUser, getCurrentAccount, getPendingUserCount, loadState, logoutAccount, saveState } from './api';

const readCachedValue = <T,>(key: string, fallback: T): T => {
  try {
    const cached = localStorage.getItem(key);
    return cached ? JSON.parse(cached) as T : fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
};

export default function App() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [databaseReady, setDatabaseReady] = useState(false);
  // Sidebar states
  const [activeTab, setActiveTab] = useState<string>('Dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [entityPresetTab, setEntityPresetTab] = useState<'Employee' | 'Vehicle' | 'Contractor' | 'Visitor'>('Employee');
  const [language, setLanguage] = useState<AppLanguage>(() => {
    return localStorage.getItem('port_language') === 'so' ? 'so' : 'en';
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return localStorage.getItem('port_theme') === 'dark' ? 'dark' : 'light';
  });

  // Role based access states
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>('ADMINISTRATOR');
  const [currentUserName, setCurrentUserName] = useState<string>('zakiaweys04@gmail.com');
  const [pendingUserCount, setPendingUserCount] = useState(0);

  useEffect(() => {
    if (!localStorage.getItem('port_auth_token')) { setAuthChecking(false); return; }
    getCurrentAccount().then(({ user }) => {
      setAuthUser(user); setCurrentUserName(user.displayName || user.username); setCurrentUserRole(user.role);
    }).catch(() => localStorage.removeItem('port_auth_token')).finally(() => setAuthChecking(false));
  }, []);

  useEffect(() => {
    if (!authUser || authUser.role !== 'ADMINISTRATOR') { setPendingUserCount(0); return; }
    let active = true;
    const refreshPendingUsers = () => getPendingUserCount().then(result => {
      if (active) setPendingUserCount(result.count);
    }).catch(() => { /* the main session handler will surface authentication failures */ });
    refreshPendingUsers();
    const timer = window.setInterval(refreshPendingUsers, 10000);
    return () => { active = false; window.clearInterval(timer); };
  }, [authUser]);

  // Quick action state
  const [quickPaymentFineId, setQuickPaymentFineId] = useState<string | undefined>(undefined);

  // Core Ledgers State (with localStorage caching)
  const [violations, setViolations] = useState<Violation[]>(() => {
    return readCachedValue('port_violations', INITIAL_VIOLATIONS);
  });

  const [warnings, setWarnings] = useState<Warning[]>(() => {
    return readCachedValue('port_warnings', INITIAL_WARNINGS);
  });

  const [fines, setFines] = useState<Fine[]>(() => {
    return readCachedValue('port_fines', INITIAL_FINES);
  });

  const [payments, setPayments] = useState<Payment[]>(() => {
    return readCachedValue('port_payments', INITIAL_PAYMENTS);
  });

  const [appeals, setAppeals] = useState<Appeal[]>(() => {
    return readCachedValue('port_appeals', INITIAL_APPEALS);
  });

  const [evidenceFiles, setEvidenceFiles] = useState<EvidenceFile[]>(() => {
    return readCachedValue('port_evidence_files', INITIAL_EVIDENCE_FILES);
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    return readCachedValue('port_audit_logs', INITIAL_AUDIT_LOGS);
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    return readCachedValue('port_notifications', INITIAL_NOTIFICATIONS);
  });

  const [fineSettings, setFineSettings] = useState<FineSettings>(() => {
    return readCachedValue('port_fine_settings', INITIAL_FINE_SETTINGS);
  });

  const [speedRules, setSpeedRules] = useState<SpeedRules>(() => {
    return readCachedValue('port_speed_rules', INITIAL_SPEED_RULES);
  });

  useEffect(() => {
    if (!authUser) return;
    let active = true;
    loadState<{
      violations: Violation[]; warnings: Warning[]; fines: Fine[]; payments: Payment[];
      appeals: Appeal[]; evidenceFiles: EvidenceFile[]; auditLogs: AuditLog[];
      notifications: Notification[]; fineSettings: FineSettings; speedRules: SpeedRules;
    }>().then(stored => {
      if (!active) return;
      if (stored?.data) {
        setViolations(stored.data.violations ?? violations);
        setWarnings(stored.data.warnings ?? warnings);
        setFines(stored.data.fines ?? fines);
        setPayments(stored.data.payments ?? payments);
        setAppeals(stored.data.appeals ?? appeals);
        setEvidenceFiles(stored.data.evidenceFiles ?? evidenceFiles);
        setAuditLogs(stored.data.auditLogs ?? auditLogs);
        setNotifications(stored.data.notifications ?? notifications);
        setFineSettings(stored.data.fineSettings ?? fineSettings);
        setSpeedRules(stored.data.speedRules ?? speedRules);
      }
      setDatabaseReady(true);
    }).catch(error => {
      console.error(error);
      setDatabaseReady(true);
    });
    return () => { active = false; };
  }, [authUser]);

  useEffect(() => {
    if (!databaseReady) return;
    const timer = window.setTimeout(() => {
      saveState({ violations, warnings, fines, payments, appeals, evidenceFiles, auditLogs, notifications, fineSettings, speedRules })
        .catch(error => console.error(error));
    }, 100);
    return () => window.clearTimeout(timer);
  }, [databaseReady, violations, warnings, fines, payments, appeals, evidenceFiles, auditLogs, notifications, fineSettings, speedRules]);

  // Automatically close warning levels from previous calendar months. Running
  // this periodically also handles an app that remains open across month-end.
  useEffect(() => {
    if (!databaseReady) return;
    const resetExpiredWarnings = () => {
      const activeMonth = new Date().toISOString().slice(0, 7);
      setWarnings(current => {
        let changed = false;
        const updated = current.map(warning => {
          if (warning.status === 'Active' && !warning.date.startsWith(activeMonth)) {
            changed = true;
            return { ...warning, status: 'Reset' as const };
          }
          return warning;
        });
        return changed ? updated : current;
      });
    };

    resetExpiredWarnings();
    const timer = window.setInterval(resetExpiredWarnings, 60 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [databaseReady]);

  // Toast alert system
  const [toasts, setToasts] = useState<{ id: string; title: string; message: string; type: 'info' | 'success' | 'warning' | 'danger' }[]>([]);

  const addToast = (title: string, message: string, type: 'info' | 'success' | 'warning' | 'danger') => {
    const id = String(Date.now() + Math.random());
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  // Sync state to local storage on changes
  useEffect(() => {
    localStorage.setItem('port_violations', JSON.stringify(violations));
  }, [violations]);

  useEffect(() => {
    localStorage.setItem('port_warnings', JSON.stringify(warnings));
  }, [warnings]);

  useEffect(() => {
    localStorage.setItem('port_fines', JSON.stringify(fines));
  }, [fines]);

  useEffect(() => {
    localStorage.setItem('port_payments', JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem('port_appeals', JSON.stringify(appeals));
  }, [appeals]);

  useEffect(() => {
    localStorage.setItem('port_evidence_files', JSON.stringify(evidenceFiles));
  }, [evidenceFiles]);

  useEffect(() => {
    localStorage.setItem('port_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('port_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('port_fine_settings', JSON.stringify(fineSettings));
  }, [fineSettings]);

  useEffect(() => {
    localStorage.setItem('port_speed_rules', JSON.stringify(speedRules));
  }, [speedRules]);

  useEffect(() => {
    localStorage.setItem('port_language', language);
    return watchTranslations(language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('port_theme', theme);
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  // Log system actions inside secure Audit logs helper
  const addAuditLog = (action: string, details: string) => {
    const newLog: AuditLog = {
      id: `LOG-0${auditLogs.length + 1}`,
      timestamp: new Date().toISOString(),
      user: currentUserName,
      role: currentUserRole,
      action,
      details,
      ipAddress: '192.168.10.' + Math.floor(10 + Math.random() * 90)
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const addNotificationObj = (title: string, message: string, type: 'info' | 'warning' | 'success' | 'danger') => {
    const newNtf: Notification = {
      id: `NTF-0${notifications.length + 1}`,
      title,
      message,
      type,
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNtf, ...prev]);
  };

  // Automated warning and fine escalation workflow logic!
  // Triggered when a violation is APPROVED by the HSE Manager
  const triggerApprovedViolationWorkflows = (violation: Violation) => {
    // Every person follows the monthly warning ladder. Vehicles receive direct fines.
    if (violation.violatorType !== 'Vehicle') {
      const monthStr = violation.date.slice(0, 7); // e.g., '2026-07'
      
      // Only active warning levels count. Paying the person's fine resets these,
      // so their next approved violation starts a fresh warning cycle.
      const activeMonthlyWarnings = warnings.filter(warning =>
        warning.employeeId.trim().toLowerCase() === violation.violatorId.trim().toLowerCase() &&
        warning.status === 'Active' &&
        warning.date.startsWith(monthStr)
      );
      const hasLastWarning = activeMonthlyWarnings.some(warning => warning.warningLevel === 'Last Warning');
      const hasFirstWarning = activeMonthlyWarnings.some(warning => warning.warningLevel === 'First Warning');
      const infractionCount = hasLastWarning ? 3 : hasFirstWarning ? 2 : 1;

      if (infractionCount === 1) {
        // Issue formal First Warning
        const newWarning: Warning = {
          id: `WRN-2026-${String(warnings.length + 1).padStart(3, '0')}`,
          employeeId: violation.violatorId,
          employeeName: violation.violatorName,
          violationId: violation.id,
          violationType: violation.type,
          warningLevel: 'First Warning',
          officerName: currentUserName,
          date: violation.date,
          reason: `Formally logged First Warning for ${violation.type} inside month of ${monthStr}.`,
          status: 'Active'
        };

        setWarnings(prev => [newWarning, ...prev]);
        addToast('Warning Level 1 Issued', `First Warning officially logged for ${violation.violatorName}.`, 'warning');
        addNotificationObj('First Warning Issued', `Formally warned ${violation.violatorName} for ${violation.type}.`, 'warning');
        addAuditLog('WARNING_ISSUED', `Issued Level 1 Warning ${newWarning.id} to ${violation.violatorName}.`);
        
        // update violation flags
        setViolations(prev => prev.map(item => item.id === violation.id ? { ...item, warningIssued: true } : item));
      } 
      else if (infractionCount === 2) {
        // Issue formal Last Warning
        const newWarning: Warning = {
          id: `WRN-2026-${String(warnings.length + 1).padStart(3, '0')}`,
          employeeId: violation.violatorId,
          employeeName: violation.violatorName,
          violationId: violation.id,
          violationType: violation.type,
          warningLevel: 'Last Warning',
          officerName: currentUserName,
          date: violation.date,
          reason: `Formally logged Last Warning for ${violation.type}. Next monthly infraction triggers automatic fine.`,
          status: 'Active'
        };

        setWarnings(prev => [newWarning, ...prev]);
        addToast('Warning Level 2 Issued', `Last formal warning registered for ${violation.violatorName}. Next infraction is fine-chargeable.`, 'warning');
        addNotificationObj('Last Warning Registered', `Registered final warning for employee ${violation.violatorName} (${violation.type}).`, 'warning');
        addAuditLog('WARNING_ISSUED', `Issued Level 2 Warning ${newWarning.id} to ${violation.violatorName}.`);

        // update violation flags
        setViolations(prev => prev.map(item => item.id === violation.id ? { ...item, warningIssued: true } : item));
      } 
      else {
        // Trigger Automatic Fine!
        // Get preconfigured fine price based on violation type
        let fineVal = fineSettings.customFine;
        if (violation.type === 'No Helmet') fineVal = fineSettings.helmetFine;
        else if (violation.type === 'No Safety Vest') fineVal = fineSettings.vestFine;
        else if (violation.type === 'No Safety Shoes') fineVal = fineSettings.shoesFine;
        else if (violation.type === 'Overspeed') fineVal = fineSettings.overspeedFine;
        else if (violation.type === 'Smoking') fineVal = fineSettings.smokingFine;
        else if (violation.type === 'Wrong Parking') fineVal = fineSettings.parkingFine;
        else if (violation.type === 'Unauthorized Entry') fineVal = fineSettings.unauthorizedEntryFine;

        const newFine: Fine = {
          id: `FIN-2026-${String(fines.length + 1).padStart(3, '0')}`,
          violationId: violation.id,
          violatorId: violation.violatorId,
          violatorName: violation.violatorName,
          violatorType: violation.violatorType,
          department: violation.department,
          company: violation.company,
          violationType: violation.type,
          amount: fineVal,
          currency: 'USD',
          reason: `Triggered automatically after ${infractionCount} monthly safety infractions (Level 3 Warning rule).`,
          issueDate: violation.date,
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days grace
          status: 'Pending',
          officerName: currentUserName
        };

        setFines(prev => [newFine, ...prev]);
        addToast('Automatic Fine Generated', `Generated Level 3 Citation ${newFine.id} ($${fineVal}) for ${violation.violatorName}.`, 'danger');
        addNotificationObj('Automatic Fine Issued', `Generated penalty fine of $${fineVal} for repeated infractions of ${violation.violatorName}.`, 'danger');
        addAuditLog('AUTOMATIC_FINE_ISSUED', `Issued penalty fine ${newFine.id} ($${fineVal}) to ${violation.violatorName}.`);

        // Update warning list with auto-fine indication
        const newWarning: Warning = {
          id: `WRN-2026-${String(warnings.length + 1).padStart(3, '0')}`,
          employeeId: violation.violatorId,
          employeeName: violation.violatorName,
          violationId: violation.id,
          violationType: violation.type,
          warningLevel: 'Third Violation → Automatic Fine',
          officerName: currentUserName,
          date: violation.date,
          reason: `Automatic fine generated because of 3rd safety infraction within month of ${monthStr}.`,
          status: 'Active'
        };
        setWarnings(prev => [newWarning, ...prev]);

        // update violation flags
        setViolations(prev => prev.map(item => item.id === violation.id ? { ...item, fineIssued: true } : item));
      }
    } 
    else if (violation.violatorType === 'Vehicle') {
      // Vehicle offenses always trigger direct, automatic fines immediately!
      let fineVal = fineSettings.parkingFine;
      if (violation.type === 'Overspeed') fineVal = fineSettings.overspeedFine;
      else if (violation.type === 'Restricted Area Entry') fineVal = fineSettings.unauthorizedEntryFine;

      const newFine: Fine = {
        id: `FIN-2026-${String(fines.length + 1).padStart(3, '0')}`,
        violationId: violation.id,
        violatorId: violation.violatorId,
        violatorName: violation.violatorName,
        violatorType: 'Vehicle',
        department: violation.department,
        company: violation.company,
        violationType: violation.type,
        amount: fineVal,
        currency: 'USD',
        reason: `Immediate vehicle hazard citation registered: ${violation.type}.`,
        issueDate: violation.date,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Pending',
        officerName: currentUserName
      };

      setFines(prev => [newFine, ...prev]);
      addToast('Vehicle Fine Generated', `Issued ${newFine.id} ($${fineVal}) to logistics vehicle ${violation.violatorId}.`, 'danger');
      addNotificationObj('Vehicle Citation Issued', `Vehicle ${violation.violatorId} fined $${fineVal} for ${violation.type}.`, 'danger');
      addAuditLog('VEHICLE_FINE_ISSUED', `Issued vehicle citation fine ${newFine.id} ($${fineVal}) to ${violation.violatorId}.`);
      
      // update violation flags
      setViolations(prev => prev.map(item => item.id === violation.id ? { ...item, fineIssued: true } : item));
    }
  };

  // HSE Manager approve/reject action
  const handleUpdateViolationStatus = (
    id: string,
    status: 'Approved' | 'Rejected',
    violationOverride?: Violation,
  ) => {
    const originalViolation = violationOverride ?? violations.find(v => v.id === id);
    if (!originalViolation) return;
    if (originalViolation.status === status) return;

    // Update list status
    setViolations(prev => prev.map(v => v.id === id ? { ...v, status } : v));
    
    addToast('Status Updated', `Violation report ${id} has been ${status}.`, status === 'Approved' ? 'success' : 'danger');
    addAuditLog('VIOLATION_STATUS_UPDATE', `Set status of violation ${id} to ${status}.`);

    // If approved, trigger escalation sequence!
    if (status === 'Approved') {
      triggerApprovedViolationWorkflows({ ...originalViolation, status });
    }
  };

  // Add violation action
  const handleAddViolation = (newViolation: Violation) => {
    const requiresImmediateFine = newViolation.actionTaken?.includes('Fine Issued') === true;
    const savedViolation = requiresImmediateFine
      ? { ...newViolation, status: 'Approved' as const, fineIssued: true, violationStatus: 'Pending Payment' as const, paymentStatus: 'Unpaid' as const }
      : newViolation;

    setViolations(prev => [savedViolation, ...prev]);
    addToast('Incident Reported', `Successfully registered safety citation ${newViolation.id}. Case pending manager review.`, 'info');
    addNotificationObj('New Incident Logged', `Case ${newViolation.id} registered for ${newViolation.violatorName}. Pending manager evaluation.`, 'warning');
    addAuditLog('REGISTER_VIOLATION', `Filed new incident report ${newViolation.id} for ${newViolation.violatorName}.`);

    // A fine explicitly selected on the registration form is already the final
    // escalation decision. Create its invoice immediately and open the Fines
    // ledger instead of sending it through the warning ladder again.
    if (requiresImmediateFine) {
      let configuredAmount = fineSettings.customFine;
      if (newViolation.type === 'No Helmet') configuredAmount = fineSettings.helmetFine;
      else if (newViolation.type === 'No Safety Vest') configuredAmount = fineSettings.vestFine;
      else if (newViolation.type === 'No Safety Shoes') configuredAmount = fineSettings.shoesFine;
      else if (newViolation.type === 'Overspeed') configuredAmount = fineSettings.overspeedFine;
      else if (newViolation.type === 'Smoking') configuredAmount = fineSettings.smokingFine;
      else if (newViolation.type === 'Wrong Parking') configuredAmount = fineSettings.parkingFine;
      else if (newViolation.type === 'Unauthorized Entry' || newViolation.type === 'Restricted Area Entry') configuredAmount = fineSettings.unauthorizedEntryFine;

      const fineAmount = newViolation.fineAmount && newViolation.fineAmount > 0
        ? newViolation.fineAmount
        : configuredAmount;
      const newFine: Fine = {
        id: `FIN-${new Date().getFullYear()}-${String(fines.length + 1).padStart(3, '0')}`,
        violationId: newViolation.id,
        violatorId: newViolation.violatorId,
        violatorName: newViolation.violatorName,
        violatorType: newViolation.violatorType,
        department: newViolation.department,
        company: newViolation.company,
        violationType: newViolation.type,
        amount: fineAmount,
        currency: 'USD',
        reason: newViolation.remarks || `Fine issued while registering violation ${newViolation.id}.`,
        issueDate: newViolation.date,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Pending',
        officerName: newViolation.officerName || currentUserName
      };

      setFines(prev => prev.some(fine => fine.violationId === newViolation.id) ? prev : [newFine, ...prev]);
      addToast('Fine Saved', `${newFine.id} ($${fineAmount}) is ready for payment.`, 'success');
      addNotificationObj('Fine Ready for Payment', `${newViolation.violatorName} has an unpaid fine of $${fineAmount}.`, 'danger');
      addAuditLog('FINE_ISSUED', `Created ${newFine.id} from violation ${newViolation.id} for ${newViolation.violatorName}.`);
      setActiveTab('Fines');
    } else if (currentUserRole === 'ADMINISTRATOR') {
      setTimeout(() => {
        handleUpdateViolationStatus(newViolation.id, 'Approved', newViolation);
      }, 500);
    }
  };

  const handleUpdateReportViolation = (id: string, updates: Partial<Violation>) => {
    setViolations(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
    addToast('Report Updated', `Violation record ${id} was updated.`, 'success');
    addAuditLog('REPORT_EDIT_VIOLATION', `Updated violation record ${id} from Reports.`);
  };

  const handleDeleteReportViolation = (id: string) => {
    setViolations(prev => prev.filter(item => item.id !== id));
    addToast('Report Deleted', `Violation record ${id} was deleted.`, 'danger');
    addAuditLog('REPORT_DELETE_VIOLATION', `Deleted violation record ${id} from Reports.`);
  };

  const handleUpdateReportWarning = (id: string, updates: Partial<Warning>) => {
    setWarnings(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
    addToast('Report Updated', `Warning record ${id} was updated.`, 'success');
    addAuditLog('REPORT_EDIT_WARNING', `Updated warning record ${id} from Reports.`);
  };

  const handleDeleteReportWarning = (id: string) => {
    setWarnings(prev => prev.filter(item => item.id !== id));
    addToast('Report Deleted', `Warning record ${id} was deleted.`, 'danger');
    addAuditLog('REPORT_DELETE_WARNING', `Deleted warning record ${id} from Reports.`);
  };

  const handleUpdateReportFine = (id: string, updates: Partial<Fine>) => {
    setFines(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
    addToast('Report Updated', `Fine record ${id} was updated.`, 'success');
    addAuditLog('REPORT_EDIT_FINE', `Updated fine record ${id} from Reports.`);
  };

  const handleDeleteReportFine = (id: string) => {
    setFines(prev => prev.filter(item => item.id !== id));
    addToast('Report Deleted', `Fine record ${id} was deleted.`, 'danger');
    addAuditLog('REPORT_DELETE_FINE', `Deleted fine record ${id} from Reports.`);
  };

  const handleUpdateReportAppeal = (id: string, updates: Partial<Appeal>) => {
    setAppeals(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
    addToast('Report Updated', `Appeal record ${id} was updated.`, 'success');
    addAuditLog('REPORT_EDIT_APPEAL', `Updated appeal record ${id} from Reports.`);
  };

  const handleDeleteReportAppeal = (id: string) => {
    setAppeals(prev => prev.filter(item => item.id !== id));
    addToast('Report Deleted', `Appeal record ${id} was deleted.`, 'danger');
    addAuditLog('REPORT_DELETE_APPEAL', `Deleted appeal record ${id} from Reports.`);
  };

  // Simulate monthly reset rule trigger
  const handleTriggerMonthlyReset = () => {
    // Set all active warnings to Reset status
    setWarnings(prev => prev.map(w => ({ ...w, status: 'Reset' as const })));
    
    addToast('Monthly Reset Completed', 'Automatic monthly warning thresholds reset successfully as per safety policy.', 'success');
    addNotificationObj('Monthly Warning Reset', 'All active warning tiers successfully reset to zero for the new calendar month.', 'info');
    addAuditLog('MONTHLY_WARNING_RESET', 'Simulated system cron job: successfully completed warning history resets.');
  };

  // Process Fine payment clearance
  const handleAddPayment = (newPayment: Payment) => {
    const paidFine = fines.find(fine => fine.id === newPayment.fineId);
    setPayments(prev => [newPayment, ...prev]);
    
    // Update fine invoice status to PAID
    setFines(prev => prev.map(f => f.id === newPayment.fineId ? { ...f, status: 'Paid' as const } : f));

    // A fully paid fine starts a new warning cycle for this person.
    if (paidFine) {
      setWarnings(prev => prev.map(warning =>
        warning.employeeId.trim().toLowerCase() === paidFine.violatorId.trim().toLowerCase() && warning.status === 'Active'
          ? { ...warning, status: 'Reset' as const }
          : warning
      ));
    }
    
    addToast('Payment Cleared', `Successfully received payment for invoice ${newPayment.fineId}. Gate pass unlocked.`, 'success');
    addNotificationObj('Fine Cleared', `Citation ${newPayment.fineId} paid in full. Receipt ${newPayment.receiptNumber} generated.`, 'success');
    addAuditLog('PROCESS_PAYMENT', `Cleared fine payment for ${newPayment.fineId}. Transaction reference: ${newPayment.referenceNumber}.`);
  };

  // Process Appeal Adjudication
  const handleReviewAppeal = (id: string, decision: 'Approved' | 'Rejected', reviewer: string) => {
    setAppeals(prev => prev.map(a => a.id === id ? { ...a, decision, reviewOfficer: reviewer, decisionDate: new Date().toISOString().split('T')[0] } : a));

    const appealObj = appeals.find(a => a.id === id);
    if (!appealObj) return;

    if (decision === 'Approved') {
      // Dismiss Fine!
      setFines(prev => prev.map(f => f.id === appealObj.fineId ? { ...f, status: 'Cancelled' as const } : f));
      addToast('Appeal Approved', `Grievance APP-${id} approved. Outstanding fine invoice ${appealObj.fineId} has been CANCELLED.`, 'success');
      addNotificationObj('Fine Cancelled (Appeal)', `Grievance approved. Penalty fine ${appealObj.fineId} dismissed.`, 'success');
      addAuditLog('APPEAL_APPROVED', `Manager approved appeal ${id}. Dismissed fine citation ${appealObj.fineId}.`);
    } else {
      // Upheld Fine, set back to overdue or leave active
      addToast('Appeal Rejected', `Grievance APP-${id} rejected. Penalty fine ${appealObj.fineId} remains active and due.`, 'danger');
      addNotificationObj('Fine Upheld (Appeal)', `Grievance appeal ${id} rejected. Fine citation remains active.`, 'danger');
      addAuditLog('APPEAL_REJECTED', `Manager rejected appeal ${id}. Upheld fine citation ${appealObj.fineId}.`);
    }
  };

  const handleUploadEvidence = (file: EvidenceFile) => {
    setEvidenceFiles(prev => [file, ...prev]);
    addToast('File Archived', `Evidence file "${file.fileName}" successfully linked to ${file.associatedId}.`, 'success');
    addAuditLog('UPLOAD_EVIDENCE', `Archived secure file ${file.id} linked to case ${file.associatedId}.`);
  };

  const handleSimulateBackup = () => {
    addToast('Backup Succeeded', 'Encrypted system replication succeeded. AES-256 data pass written securely.', 'success');
    addAuditLog('DATABASE_BACKUP', 'Completed on-demand full database snapshot replication.');
  };

  // Real-time calculated Repeat Offenders list based on approved incidents!
  const getDynamicRepeatOffenders = (): RepeatOffender[] => {
    const offenderMap: Record<string, { 
      violatorId: string; 
      violatorName: string; 
      violatorType: 'Employee' | 'Contractor' | 'Visitor' | 'Vehicle';
      department: string; 
      company: string; 
      count: number;
    }> = {};

    violations.filter(v => v.status === 'Approved').forEach(v => {
      if (!offenderMap[v.violatorId]) {
        offenderMap[v.violatorId] = {
          violatorId: v.violatorId,
          violatorName: v.violatorName,
          violatorType: v.violatorType,
          department: v.department,
          company: v.company,
          count: 0
        };
      }
      offenderMap[v.violatorId].count += 1;
    });

    const list: RepeatOffender[] = Object.values(offenderMap).map(item => {
      // risk calculation
      let riskLevel: 'Low' | 'Medium' | 'High' | 'Critical' = 'Low';
      if (item.count >= 4) riskLevel = 'Critical';
      else if (item.count === 3) riskLevel = 'High';
      else if (item.count === 2) riskLevel = 'Medium';

      const warningsCount = warnings.filter(w => w.employeeId === item.violatorId).length;
      const finesCount = fines.filter(f => f.violatorId === item.violatorId).length;

      return {
        violatorId: item.violatorId,
        violatorName: item.violatorName,
        violatorType: item.violatorType,
        department: item.department,
        company: item.company,
        violationCount: item.count,
        warningsCount,
        finesCount,
        riskLevel
      };
    }).sort((a, b) => b.violationCount - a.violationCount);

    return list;
  };

  const activeRepeatOffendersList = getDynamicRepeatOffenders();
  const activeWarningPeopleCount = Object.values(
    warnings.filter(warning => warning.status === 'Active').reduce<Record<string, number>>((levels, warning) => {
      const key = warning.employeeId.trim().toLowerCase();
      const rank = warning.warningLevel === 'First Warning' ? 1 : warning.warningLevel === 'Last Warning' ? 2 : 3;
      levels[key] = Math.max(levels[key] || 0, rank);
      return levels;
    }, {})
  ).filter(rank => rank === 1 || rank === 2).length;

  // Navigation callbacks
  const handleNavigateToPayments = (fineId: string) => {
    setQuickPaymentFineId(fineId);
    setActiveTab('Payments');
  };

  const handleNavigateToViolationsWithPreset = (name: string) => {
    // we preset search queries or direct navigations
    setActiveTab('Violation Records');
  };

  // Clear unread notifications helper
  const handleClearNotifications = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    addToast('Clear alerts', 'All active messages marked read.', 'info');
  };

  // Auto-collapse sidebar on smaller screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (authChecking) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white text-sm font-bold">Loading secure session...</div>;
  if (!authUser) return <AuthView onAuthenticated={(token, user) => {
    localStorage.setItem('port_auth_token', token);
    setAuthUser(user); setCurrentUserName(user.displayName || user.username); setCurrentUserRole(user.role);
  }} />;

  const handleLogout = async () => {
    await logoutAccount().catch(() => undefined);
    setAuthUser(null); setDatabaseReady(false);
  };

  return (
    <div className={`${theme === 'dark' ? 'theme-dark' : 'theme-light'} h-screen h-dvh bg-slate-900 flex text-slate-100 font-sans selection:bg-port-orange-500 selection:text-white antialiased overflow-hidden`}>
      
      {/* Toast notifications float */}
      <div className="fixed top-3 right-3 sm:top-5 sm:right-5 z-50 space-y-2 pointer-events-none w-[calc(100vw-1.5rem)] max-w-80 no-print">
        {toasts.map((t) => (
          <div 
            key={t.id} 
            className={`p-4 rounded-xl shadow-2xl border pointer-events-auto flex gap-3 animate-in slide-in-from-top-4 duration-300 ${
              t.type === 'success' ? 'bg-emerald-950 border-emerald-500/30 text-emerald-100' :
              t.type === 'warning' ? 'bg-amber-950 border-amber-500/30 text-amber-100' :
              t.type === 'danger' ? 'bg-red-950 border-red-500/30 text-red-100' :
              'bg-port-blue-900 border-port-blue-500/30 text-port-blue-100'
            }`}
          >
            <Info className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-bold font-display">{t.title}</div>
              <p className="mt-1 font-light leading-relaxed">{t.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar Backdrop overlay for mobile/tablet */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden no-print transition-all duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR NAVIGATION no-print */}
      <div 
        style={{ background: 'linear-gradient(145deg, #050505 0%, #4A2C22 32%, #0B3B6F 66%, #7F1D1D 100%)' }}
        className={`sidebar-neon-frame fixed inset-y-0 left-0 lg:sticky lg:top-0 h-screen h-dvh border-r border-white/10 shadow-xl shadow-slate-900/20 flex flex-col shrink-0 transition-all duration-300 no-print z-50 overflow-hidden ${
          isSidebarOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full lg:w-0 lg:translate-x-0 overflow-hidden border-none'
        }`}
      >
          {/* Fixed logo brand */}
          <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between shrink-0 bg-white/[0.04]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-port-orange-500 rounded-lg flex items-center justify-center font-bold text-white text-xl">P</div>
              <div>
                <h1 className="text-white font-bold text-sm leading-none uppercase tracking-wider">PortSafe</h1>
                <span className="text-[10px] text-cyan-100/65 font-medium tracking-normal capitalize block mt-1">Management System</span>
              </div>
            </div>
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-1.5 hover:bg-white/10 text-cyan-100/70 hover:text-white rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Nav Items */}
          <nav className="p-4 space-y-1.5 flex-1 min-h-0 overflow-y-auto overscroll-contain sidebar-nav-scroll">
            {([
              { name: 'Dashboard', icon: Sparkles },
              { name: 'Register Violation', icon: AlertTriangle },
              { name: 'Violation Records', icon: FileText },
              { name: 'Warnings', icon: Shield },
              { name: 'Fines', icon: DollarSign },
              { name: 'Payments', icon: CreditCard },
              { name: 'Evidence', icon: FolderOpen },
              { name: 'Reports', icon: FileSpreadsheet },
              { name: 'Audit Log', icon: Clock },
              ...(currentUserRole === 'ADMINISTRATOR' ? [{ name: 'Users & Permissions', icon: Users }] : []),
              { name: 'Settings', icon: Settings }
            ]).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.name;
              return (
                <button
                  key={item.name}
                  id={`sidebar_tab_${item.name.replace(/\s+/g, '_').toLowerCase()}`}
                  onClick={() => {
                    setActiveTab(item.name);
                    setQuickPaymentFineId(undefined); // clear on navigation
                  }}
                  className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 transition-colors cursor-pointer border ${
                    isActive 
                      ? 'bg-port-orange-500 text-white border-port-orange-400 shadow-md shadow-orange-950/20' 
                      : 'border-transparent text-cyan-50/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1">{item.name}</span>
                  {item.name === 'Warnings' && activeWarningPeopleCount > 0 && (
                    <span className={`min-w-5 h-5 px-1.5 rounded-full inline-flex items-center justify-center text-[10px] font-black ${
                      isActive ? 'bg-white text-port-orange-600' : 'bg-amber-400 text-slate-950'
                    }`}>
                      {activeWarningPeopleCount}
                    </span>
                  )}
                  {item.name === 'Users & Permissions' && pendingUserCount > 0 && (
                    <span className={`min-w-5 h-5 px-1.5 rounded-full inline-flex items-center justify-center text-[10px] font-black ${isActive ? 'bg-white text-red-600' : 'bg-red-500 text-white animate-pulse'}`} title={`${pendingUserCount} user(s) waiting for approval`}>
                      {pendingUserCount > 99 ? '99+' : pendingUserCount}
                    </span>
                  )}
                </button>
              );
            })}

          </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/10 shrink-0 bg-black/10">
          <div className="flex items-center gap-3 bg-white/[0.08] border border-white/10 p-3 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-port-orange-500 border border-orange-300/50 flex items-center justify-center font-bold text-white text-xs">
              {currentUserName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate capitalize">{currentUserRole.replace('_', ' ').toLowerCase()}</p>
              <p className="text-[10px] text-cyan-100/65 truncate">{currentUserName}</p>
            </div>
            <button onClick={handleLogout} title="Logout" className="ml-auto rounded-lg p-2 text-cyan-100/70 hover:bg-white/10 hover:text-white"><LogOut className="h-4 w-4" /></button>
          </div>
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <div className="workspace-theme flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-[#F7F7FB] text-slate-800 font-sans">
        
        {/* HEADER BAR no-print */}
        <header className="h-14 sm:h-16 bg-white border-b border-slate-200 flex items-center justify-between gap-2 px-2.5 sm:px-4 md:px-6 shrink-0 no-print overflow-visible">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <button 
              onClick={() => setIsSidebarOpen(prev => !prev)}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-gray-500 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <h2 className="text-xs sm:text-sm md:text-base lg:text-lg font-bold text-slate-800 truncate max-w-[105px] sm:max-w-[220px] lg:max-w-none">{activeTab} Panel</h2>
              <span className="hidden sm:inline-flex px-2 py-0.5 sm:px-3 sm:py-1 bg-green-100 text-green-700 text-[9px] sm:text-[10px] font-bold uppercase rounded-full tracking-wider shrink-0">Live Updates</span>
            </div>
          </div>

          {/* Profile, credentials, notification tray */}
          <div className="flex items-center gap-1.5 sm:gap-3 md:gap-6 shrink-0">
            <button
              id="global_translate_btn"
              onClick={() => setLanguage(prev => prev === 'en' ? 'so' : 'en')}
              className="p-2 sm:px-3 sm:py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shrink-0"
              title="Translate whole system"
            >
              <Languages className="w-4 h-4 text-port-orange-500" />
              <span className="hidden md:inline">Translate: {language === 'en' ? 'Somali' : 'English'}</span>
            </button>
            
            <div className="text-right hidden md:block">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Safety Status</p>
              <p className="text-xs font-bold text-orange-600 uppercase">Condition Yellow</p>
            </div>
            
            <div className="w-px h-8 bg-slate-200 hidden md:block"></div>
            
            <div className="text-xs font-semibold text-slate-600 hidden lg:block">
              July 8, 2026
            </div>

            <div className="w-px h-8 bg-slate-200 hidden lg:block"></div>

            {/* Quick alert notifications tray */}
            <div className="relative group">
              <button 
                onClick={handleClearNotifications}
                className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl relative cursor-pointer"
                title="Mark notifications read"
              >
                <Bell className="w-4 h-4" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-port-orange-500 rounded-full border-2 border-white animate-bounce"></span>
                )}
              </button>
              
              {/* Dropdown panel */}
              <div className="fixed sm:absolute right-3 sm:right-0 top-14 sm:top-auto sm:mt-2 w-[calc(100vw-1.5rem)] sm:w-80 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 hidden group-hover:block z-30">
                <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800">Recent System Events</span>
                  <button 
                    onClick={handleClearNotifications}
                    className="text-[10px] text-blue-600 font-bold hover:underline"
                  >
                    Mark read
                  </button>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id} className={`p-2.5 rounded-xl border text-[11px] font-light leading-relaxed ${n.read ? 'bg-slate-50/50 border-slate-100 text-slate-500' : 'bg-blue-50/30 border-blue-100 text-slate-800 font-semibold'}`}>
                      <div className="flex justify-between font-bold">
                        <span className="truncate max-w-[150px]">{n.title}</span>
                        <span className="text-[9px] text-slate-400 font-mono">Just now</span>
                      </div>
                      <p className="mt-1">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Simulated Active Worker Profiler Swapper */}
            <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-slate-200">
              <div className="text-right hidden lg:block">
                <div className="text-xs font-bold text-slate-800 truncate max-w-[140px]">{currentUserName}</div>
                <div className="text-[9px] font-bold text-port-orange-600 font-mono tracking-wider flex items-center gap-1 justify-end uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-port-orange-500 shrink-0"></span>
                  {currentUserRole.replace('_', ' ')}
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-800 text-white font-extrabold flex items-center justify-center text-xs shadow-inner uppercase">
                {currentUserName.charAt(0)}
              </div>
            </div>

          </div>
        </header>

        {/* SCROLLABLE CENTRAL PANEL BODY */}
        <main className="workspace-canvas flex-1 min-h-0 p-2.5 sm:p-4 md:p-5 xl:p-6 overflow-y-auto overflow-x-hidden overscroll-contain w-full">
          
          {/* Active View Router */}
          {activeTab === 'Dashboard' && (
            <DashboardView
              violations={violations}
              warnings={warnings}
              fines={fines}
              repeatOffenders={activeRepeatOffendersList}
              language={language}
              onToggleLanguage={() => setLanguage(prev => prev === 'en' ? 'so' : 'en')}
              onNavigate={(tab) => {
                if (tab.includes('Violations')) {
                  // handle prest
                  setEntityPresetTab(tab.replace(' Violations', '') as any);
                }
                setActiveTab(tab);
              }}
              onSelectViolation={(v) => {
                setActiveTab('Violation Records');
                // we preset inspecting violation state? No, simply navigate, but this helper is elegant
              }}
            />
          )}

          {(activeTab === 'Register Violation' || activeTab === 'Violation Records' || activeTab === 'Violation Management') && (
            <ViolationManagementView
              violations={violations}
              warnings={warnings}
              onAddViolation={handleAddViolation}
              onUpdateViolationStatus={handleUpdateViolationStatus}
              onUpdateViolation={handleUpdateReportViolation}
              onDeleteViolation={handleDeleteReportViolation}
              currentUserRole={currentUserRole}
              currentUserName={currentUserName}
              openRegistrationOnMount={activeTab === 'Register Violation'}
            />
          )}

          {(activeTab === 'Warnings' || activeTab === 'Warning Management') && (
            <WarningManagementView
              warnings={warnings}
              onTriggerMonthlyReset={handleTriggerMonthlyReset}
              currentUserRole={currentUserRole}
            />
          )}

          {(activeTab === 'Fines' || activeTab === 'Fine Management') && (
            <FineManagementView
              fines={fines}
              fineSettings={fineSettings}
              speedRules={speedRules}
              onUpdateFineSettings={setFineSettings}
              currentUserRole={currentUserRole}
              onNavigateToPayments={handleNavigateToPayments}
            />
          )}

          {(activeTab === 'Payments' || activeTab === 'Payment Management') && (
            <PaymentManagementView
              payments={payments}
              fines={fines}
              onAddPayment={handleAddPayment}
              currentUserRole={currentUserRole}
              currentUserName={currentUserName}
              selectedFineIdForQuickPayment={quickPaymentFineId}
              onClearQuickPaymentSelection={() => setQuickPaymentFineId(undefined)}
            />
          )}

          {activeTab === 'Appeal Management' && (
            <AppealManagementView
              appeals={appeals}
              fines={fines}
              onReviewAppeal={handleReviewAppeal}
              currentUserRole={currentUserRole}
              currentUserName={currentUserName}
            />
          )}

          {activeTab === 'Repeat Offenders' && (
            <RepeatOffendersView
              repeatOffenders={activeRepeatOffendersList}
              onNavigateToViolations={handleNavigateToViolationsWithPreset}
            />
          )}

          {(activeTab === 'Evidence' || activeTab === 'Evidence Center') && (
            <EvidenceCenterView
              evidenceFiles={evidenceFiles}
              violations={violations}
              onUploadEvidence={handleUploadEvidence}
              currentUserRole={currentUserRole}
              currentUserName={currentUserName}
            />
          )}

          {activeTab === 'Reports' && (
            <ReportsView
              violations={violations}
              warnings={warnings}
              fines={fines}
              payments={payments}
              appeals={appeals}
              onUpdateViolation={handleUpdateReportViolation}
              onDeleteViolation={handleDeleteReportViolation}
              onUpdateWarning={handleUpdateReportWarning}
              onDeleteWarning={handleDeleteReportWarning}
              onUpdateFine={handleUpdateReportFine}
              onDeleteFine={handleDeleteReportFine}
              onUpdateAppeal={handleUpdateReportAppeal}
              onDeleteAppeal={handleDeleteReportAppeal}
            />
          )}

          {activeTab === 'Audit Log' && (
            <AuditLogView auditLogs={auditLogs} />
          )}

          {activeTab === 'Users & Permissions' && currentUserRole === 'ADMINISTRATOR' && (
            <UsersPermissionsView currentUserId={authUser.id} onPendingCountChange={setPendingUserCount} />
          )}

          {activeTab === 'Settings' && (
            <SettingsView
              speedRules={speedRules}
              onUpdateSpeedRules={setSpeedRules}
              auditLogs={auditLogs}
              currentUserRole={currentUserRole}
              onChangeUserRole={(role) => {
                setCurrentUserRole(role);
                // switch display username representation
                if (role === 'FINANCE') setCurrentUserName('Sahra Elmi');
                else if (role === 'HSE_OFFICER') setCurrentUserName('Hassan Gure');
                else if (role === 'HSE_MANAGER') setCurrentUserName('Mohamud Warsame');
                else if (role === 'SECURITY') setCurrentUserName('Ali Farah');
                else if (role === 'HR') setCurrentUserName('HR Personnel');
                else setCurrentUserName('zakiaweys04@gmail.com');
              }}
              onSimulateBackup={handleSimulateBackup}
              theme={theme}
              onChangeTheme={setTheme}
            />
          )}

        </main>
      </div>

    </div>
  );
}
