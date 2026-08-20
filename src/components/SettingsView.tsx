import React, { useState } from 'react';
import { 
  Settings, 
  User, 
  Sliders, 
  Search, 
  ShieldAlert, 
  Database, 
  FileText, 
  CheckCircle, 
  RefreshCw,
  Clock,
  Sparkles,
  Sun,
  Moon,
  Palette
} from 'lucide-react';
import { SpeedRules, AuditLog, UserRole } from '../types';

interface SettingsViewProps {
  speedRules: SpeedRules;
  onUpdateSpeedRules: (newRules: SpeedRules) => void;
  auditLogs: AuditLog[];
  currentUserRole: UserRole;
  onChangeUserRole: (role: UserRole) => void;
  onSimulateBackup: () => void;
  theme: 'light' | 'dark';
  onChangeTheme: (theme: 'light' | 'dark') => void;
}

export default function SettingsView({
  speedRules,
  onUpdateSpeedRules,
  auditLogs,
  currentUserRole,
  onChangeUserRole,
  onSimulateBackup,
  theme,
  onChangeTheme
}: SettingsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Speed inputs
  const [tempWalking, setTempWalking] = useState(speedRules.walkingZone);
  const [tempOperational, setTempOperational] = useState(speedRules.operationalArea);
  const [tempHeavy, setTempHeavy] = useState(speedRules.heavyEquipmentArea);
  const [tempYard, setTempYard] = useState(speedRules.containerYard);
  const [tempRestricted, setTempRestricted] = useState(speedRules.restrictedArea);

  const handleSaveSpeedRules = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSpeedRules({
      walkingZone: Number(tempWalking),
      operationalArea: Number(tempOperational),
      heavyEquipmentArea: Number(tempHeavy),
      containerYard: Number(tempYard),
      restrictedArea: Number(tempRestricted),
    });
    alert('Speed radar thresholds calibrated successfully. System speed breach logic is now active with the new rules!');
  };

  // Filter logs
  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = 
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.ipAddress.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-display font-bold text-port-blue-900 flex items-center gap-2">
          <Settings className="text-port-orange-500 w-6 h-6 animate-spin" style={{ animationDuration: '6s' }} />
          System Settings & Audit Control
        </h2>
        <p className="text-xs text-gray-500 mt-1">Calibrate speed limits, switch testing credentials/roles, trigger daily secure backups, and inspect secure system audit logs.</p>
      </div>

      {/* Premium appearance selector */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-600 via-violet-600 to-slate-900 p-1 shadow-lg shadow-indigo-900/10">
        <div className="absolute -right-12 -top-16 h-40 w-40 rounded-full bg-cyan-300/20 blur-2xl" />
        <div className="relative flex flex-col gap-5 rounded-[14px] bg-white/10 px-5 py-5 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 text-white">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-inner">
              <Palette className="h-6 w-6 text-cyan-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold tracking-wide">Dark &amp; Light Appearance</h3>
                <Sparkles className="h-4 w-4 text-amber-300" />
              </div>
              <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-indigo-100">
                Choose the workspace appearance that is most comfortable for your eyes. Your selection is remembered automatically.
              </p>
            </div>
          </div>

          <div className="grid min-w-[250px] grid-cols-2 gap-1.5 rounded-2xl border border-white/15 bg-slate-950/25 p-1.5 shadow-inner" role="group" aria-label="Color theme">
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              aria-pressed={theme === 'light'}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-300 cursor-pointer ${theme === 'light' ? 'bg-white text-amber-600 shadow-lg' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
            >
              <Sun className={`h-4 w-4 ${theme === 'light' ? 'fill-amber-300' : ''}`} />
              Light
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-300 cursor-pointer ${theme === 'dark' ? 'bg-slate-800 text-cyan-300 shadow-lg ring-1 ring-cyan-300/30' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
            >
              <Moon className={`h-4 w-4 ${theme === 'dark' ? 'fill-cyan-300/30' : ''}`} />
              Dark
            </button>
          </div>
        </div>
      </div>

      {/* Grid of panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Panel 1: Dynamic RBAC Switcher */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs space-y-4">
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-2">
            <User className="w-4 h-4 text-port-blue-600" />
            Testing Role-Based Access Control (RBAC)
          </h3>
          <p className="text-[11px] text-gray-500 leading-relaxed font-light">
            Toggle your active security clearance role to verify responsive front-end menus, registration forms, financial collection screens, and safety audit access levels.
          </p>

          <div className="space-y-2 pt-1">
            {([
              { role: 'HSE_OFFICER', label: 'HSE Officer', desc: 'Registers incidents, issues initial warnings' },
              { role: 'HSE_MANAGER', label: 'HSE Manager', desc: 'Evaluates appeals, approves high-risk citations' },
              { role: 'ADMINISTRATOR', label: 'Port Administrator', desc: 'Full core administrative system settings' }
            ] as const).map((item) => (
              <button
                key={item.role}
                id={`role_select_${item.role.toLowerCase()}`}
                onClick={() => {
                  onChangeUserRole(item.role);
                  alert(`Clearance escalated. Your active user credential is now: ${item.label}`);
                }}
                className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer flex items-center justify-between ${
                  currentUserRole === item.role 
                    ? 'bg-port-blue-50 border-port-blue-200 text-port-blue-900 font-bold' 
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100/60'
                }`}
              >
                <div>
                  <div className="font-bold">{item.label}</div>
                  <div className="text-[10px] text-gray-400 font-normal mt-0.5">{item.desc}</div>
                </div>
                {currentUserRole === item.role && (
                  <CheckCircle className="w-4 h-4 text-port-blue-600 shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Panel 2: Calibrate Speed Thresholds */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs space-y-4">
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-2">
            <Sliders className="w-4 h-4 text-port-orange-500" />
            Radar Speed Calibration Matrix
          </h3>
          <p className="text-[11px] text-gray-500 leading-relaxed font-light">
            Set maximum speed thresholds across active port gates and berths. Values directly update automated speed-radar detection algorithms in real-time.
          </p>

          <form onSubmit={handleSaveSpeedRules} className="space-y-3 pt-1 text-xs text-gray-700">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Walking Zone (km/h)</label>
                <input
                  type="number"
                  value={tempWalking}
                  onChange={(e) => setTempWalking(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-1 focus:ring-port-blue-500"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Operational Area (km/h)</label>
                <input
                  type="number"
                  value={tempOperational}
                  onChange={(e) => setTempOperational(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-1 focus:ring-port-blue-500"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Heavy Equip Area (km/h)</label>
                <input
                  type="number"
                  value={tempHeavy}
                  onChange={(e) => setTempHeavy(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-1 focus:ring-port-blue-500"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Container Yard (km/h)</label>
                <input
                  type="number"
                  value={tempYard}
                  onChange={(e) => setTempYard(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-1 focus:ring-port-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1 text-red-600 font-bold">Strict Restricted Zone (km/h)</label>
              <input
                type="number"
                value={tempRestricted}
                onChange={(e) => setTempRestricted(Number(e.target.value))}
                className="w-full px-3 py-2 bg-gray-50 border border-red-200 rounded-xl focus:ring-1 focus:ring-red-500 text-red-600 font-bold"
              />
            </div>

            <button
              type="submit"
              disabled={currentUserRole !== 'ADMINISTRATOR'}
              className="w-full py-2 bg-port-orange-500 hover:bg-port-orange-600 text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              Update Radar Calibration
            </button>
            {currentUserRole !== 'ADMINISTRATOR' && (
              <div className="text-[9px] text-red-500 text-center italic">Only Port Administrators can calibrate speed limits.</div>
            )}
          </form>
        </div>

        {/* Panel 3: Backup & Security status */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs space-y-4">
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-2">
            <Database className="w-4 h-4 text-port-blue-600" />
            Core DB Replication & Port Backup
          </h3>
          <p className="text-[11px] text-gray-500 leading-relaxed font-light">
            Trigger on-demand backup snapshots to secure the active safety citations, fine collection ledgers, and warning indices. Backups are highly encrypted (AES-256).
          </p>

          <div className="space-y-3 pt-2 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center">
              <div>
                <div className="font-bold text-gray-800">Automatic Backup Frequency</div>
                <div className="text-[9px] text-gray-400 mt-0.5">Every 12 hours (GMT+3)</div>
              </div>
              <span className="text-[9px] bg-green-50 text-green-700 px-2 py-0.5 rounded font-bold uppercase">ON</span>
            </div>

            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center">
              <div>
                <div className="font-bold text-gray-800">Last Backup Cycle</div>
                <div className="text-[9px] text-gray-400 mt-0.5">2026-07-08 04:00:00 (Success)</div>
              </div>
              <span className="text-[9px] text-gray-400 font-mono">1.2 GB</span>
            </div>

            <button
              type="button"
              onClick={onSimulateBackup}
              className="w-full py-2 border border-port-blue-500 text-port-blue-600 hover:bg-port-blue-50 font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Backup Database Snapshot
            </button>
          </div>
        </div>

      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h3 className="text-sm font-display font-bold text-gray-900 flex items-center gap-1.5">
              <FileText className="w-4.5 h-4.5 text-port-blue-700" />
              Secure Activity & Security Audit Logs
            </h3>
            <p className="text-[10px] text-gray-500 mt-0.5">Under safety rules, all events (fine generations, resets, payments) are permanently recorded inside immutable journals.</p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="audit_search"
              type="text"
              placeholder="Search actions, officers, details..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-1.5 w-full rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3.5">Log ID</th>
                <th className="px-6 py-3.5">Timestamp</th>
                <th className="px-6 py-3.5">Active User</th>
                <th className="px-6 py-3.5">Assigned Role</th>
                <th className="px-6 py-3.5">Event Action</th>
                <th className="px-6 py-3.5">Details</th>
                <th className="px-6 py-3.5 text-right">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[11px] text-gray-700">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-400">
                    No secure audit logs recorded.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, index) => (
                  <tr key={index} className="hover:bg-port-blue-50/10">
                    <td className="px-6 py-3.5 font-mono font-bold text-port-blue-700">
                      {log.id}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-gray-500">
                      {log.timestamp.replace('T', ' ')}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-gray-900">
                      {log.user}
                    </td>
                    <td className="px-6 py-3.5 font-bold">
                      <span className="bg-gray-100 text-gray-700 px-1.5 py-0.2 rounded text-[9px]">{log.role}</span>
                    </td>
                    <td className="px-6 py-3.5 font-bold text-gray-900">
                      {log.action}
                    </td>
                    <td className="px-6 py-3.5 text-gray-500">
                      {log.details}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono text-gray-400 text-[10px]">
                      {log.ipAddress}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
