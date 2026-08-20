import React, { useState } from 'react';
import { 
  Shield, 
  RefreshCw, 
  Calendar, 
  User, 
  AlertOctagon, 
  Search, 
  HelpCircle,
  FileCheck,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { Warning } from '../types';

interface WarningManagementViewProps {
  warnings: Warning[];
  onTriggerMonthlyReset: () => void;
  currentUserRole: string;
}

export default function WarningManagementView({
  warnings,
  onTriggerMonthlyReset,
  currentUserRole
}: WarningManagementViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState('All');

  // Show one current level per person. If a person has progressed from First
  // to Last Warning, only Last Warning is counted and displayed as current.
  const warningRank = (warning: Warning) =>
    warning.warningLevel === 'First Warning' ? 1 : warning.warningLevel === 'Last Warning' ? 2 : 3;
  const currentWarningByPerson = warnings
    .filter(warning => warning.status === 'Active')
    .reduce<Record<string, Warning>>((current, warning) => {
      const key = warning.employeeId.trim().toLowerCase() || warning.employeeName.trim().toLowerCase();
      if (!current[key] || warningRank(warning) > warningRank(current[key])) current[key] = warning;
      return current;
    }, {});
  const currentWarnings = Object.values(currentWarningByPerson);
  const firstWarningCount = currentWarnings.filter(warning => warning.warningLevel === 'First Warning').length;
  const lastWarningCount = currentWarnings.filter(warning => warning.warningLevel === 'Last Warning').length;
  const automaticFineCount = currentWarnings.filter(warning => warningRank(warning) === 3).length;
  const selectedLevelLabel = levelFilter === 'All'
    ? 'All Warning Records'
    : levelFilter === 'First Warning' || levelFilter === 'Last Warning'
      ? levelFilter
      : 'Level 3: Auto-Fine';

  // All Levels shows the complete ledger, including reset history. A selected
  // level shows every person registered at that exact level.
  const filteredWarnings = warnings.filter(w => {
    const matchesSearch = 
      w.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.violationType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.officerName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesLevel = levelFilter === 'All' || (
      levelFilter === 'First Warning'
        ? w.warningLevel === 'First Warning'
        : levelFilter === 'Last Warning'
          ? w.warningLevel === 'Last Warning'
          : warningRank(w) === 3
    );

    return matchesSearch && matchesLevel;
  }).sort((a, b) => {
    if (a.status !== b.status) return a.status === 'Active' ? -1 : 1;
    return b.date.localeCompare(a.date);
  });

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-port-blue-900 flex items-center gap-2">
            <Shield className="text-port-orange-500 w-6 h-6" />
            Warning & Incident Escalation Ledger
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Tracking HSE infraction levels per employee. Under system rules, warnings reset automatically at the end of each calendar month.
          </p>
        </div>
        
        {/* Reset warnings simulator (Accessible to HSE Manager and Administrators) */}
        {(currentUserRole === 'HSE_MANAGER' || currentUserRole === 'ADMINISTRATOR') && (
          <button
            id="trigger_monthly_reset_btn"
            onClick={onTriggerMonthlyReset}
            className="inline-flex items-center gap-2 bg-port-blue-600 hover:bg-port-blue-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-sm transition-colors shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Simulate Monthly Reset Rule
          </button>
        )}
      </div>

      {/* Warning Policy Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs relative overflow-hidden">
          <div className="absolute right-3 top-3 w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm font-display">1</div>
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Level 1: First Warning</h4>
          <div className="mt-2 text-2xl font-black text-blue-700">{firstWarningCount}</div>
          <div className="text-[10px] font-bold text-blue-600 uppercase">People currently at this level</div>
          <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
            Issued upon the first safety infraction of the calendar month. Serves as a formal documented notice with safety officer briefing.
          </p>
          <div className="mt-3 text-[10px] bg-blue-50/50 text-blue-700 px-2 py-1 rounded font-semibold w-fit">Formally Noted</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs relative overflow-hidden">
          <div className="absolute right-3 top-3 w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-sm font-display">2</div>
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Level 2: Last Warning</h4>
          <div className="mt-2 text-2xl font-black text-amber-700">{lastWarningCount}</div>
          <div className="text-[10px] font-bold text-amber-600 uppercase">People currently at this level</div>
          <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
            Triggered upon a secondary infraction within the same calendar month. Last buffer notice before escalating to automatic financial penalties.
          </p>
          <div className="mt-3 text-[10px] bg-amber-50 text-amber-700 px-2 py-1 rounded font-semibold w-fit">Last Safe State</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs relative overflow-hidden">
          <div className="absolute right-3 top-3 w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center font-bold text-sm font-display">3</div>
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Level 3: Automatic Fine</h4>
          <div className="mt-2 text-2xl font-black text-red-700">{automaticFineCount}</div>
          <div className="text-[10px] font-bold text-red-600 uppercase">People currently at this level</div>
          <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
            Triggered automatically on the 3rd infraction in the same month. The system automatically issues a financial fine based on preconfigured schedules.
          </p>
          <div className="mt-3 text-[10px] bg-red-50 text-red-700 px-2 py-1 rounded font-semibold w-fit">Auto-fine Escalated</div>
        </div>

      </div>

      {/* Monthly Reset rule educational box */}
      <div className="bg-gradient-to-r from-port-blue-50 to-port-blue-100/50 p-4 rounded-xl border border-port-blue-100 flex gap-3 items-start">
        <HelpCircle className="w-5 h-5 text-port-blue-600 shrink-0 mt-0.5" />
        <div className="text-xs">
          <span className="font-bold text-port-blue-900">Port System Rule: Automatic Calendar Reset</span>
          <p className="text-gray-600 mt-1 leading-relaxed">
            Each port operator starts a fresh safety month on the 1st of each calendar month. Accumulating three warnings in July triggers a fine, but warnings reset to zero on August 1st. Warning history is permanently stored for disciplinary HR reviews, but warning levels start fresh each month to encourage safe behavioral adjustment.
          </p>
        </div>
      </div>

      {/* Search & Filter bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="warning_search"
            type="text"
            placeholder="Search employee name, ID, warning code, or officer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-port-blue-500 w-full"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <select
            id="warning_level_filter"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="pl-3 pr-8 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600 focus:outline-none focus:ring-1 focus:ring-port-blue-500 appearance-none cursor-pointer w-full sm:w-auto font-semibold"
          >
            <option value="All">All Levels</option>
            <option value="First Warning">First Warning</option>
            <option value="Last Warning">Last Warning</option>
            <option value="Third Violation → Automatic Fine">Level 3: Auto-Fine</option>
          </select>
        </div>
      </div>

      {/* Complete warning ledger / selected level */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">
            {levelFilter === 'All' ? selectedLevelLabel : `${selectedLevelLabel} Records`}
          </h3>
          <p className="text-[10px] text-gray-500 mt-0.5">
            {levelFilter === 'All'
              ? 'Showing all First Warning, Last Warning, Auto-Fine, Active and Reset records.'
              : `Showing every person registered at ${selectedLevelLabel}, with their Active or Reset status.`}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-4">Warning ID</th>
                <th className="px-6 py-4">Employee Details</th>
                <th className="px-6 py-4">Trigger Violation</th>
                <th className="px-6 py-4">Escalation Level</th>
                <th className="px-6 py-4">Date Issued</th>
                <th className="px-6 py-4">Review Officer</th>
                <th className="px-6 py-4">Active Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
              {filteredWarnings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    No warnings have been issued or active warnings matching search.
                  </td>
                </tr>
              ) : (
                filteredWarnings.map((w, index) => (
                  <tr key={index} className="hover:bg-port-blue-50/10 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-port-blue-700">
                      {w.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{w.employeeName}</div>
                      <div className="text-[10px] text-gray-500 font-mono mt-0.5">{w.employeeId}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-800">{w.violationType}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5 max-w-xs truncate" title={w.reason}>
                        {w.reason}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                        w.warningLevel === 'First Warning' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                        w.warningLevel === 'Last Warning' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {w.warningLevel === 'First Warning' && <Shield className="w-3 h-3" />}
                        {w.warningLevel === 'Last Warning' && <ShieldAlert className="w-3 h-3" />}
                        {w.warningLevel === 'Third Violation → Automatic Fine' && <AlertOctagon className="w-3 h-3" />}
                        {w.warningLevel}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono">
                      {w.date}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-600">
                      {w.officerName}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        w.status === 'Active' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-gray-100 text-gray-400'
                      }`}>
                        {w.status}
                      </span>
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
