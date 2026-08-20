import React, { useState } from 'react';
import { 
  Users, 
  AlertOctagon, 
  Search, 
  ShieldAlert, 
  Filter, 
  ArrowRight,
  TrendingUp,
  FileCheck,
  UserX
} from 'lucide-react';
import { RepeatOffender } from '../types';

interface RepeatOffendersViewProps {
  repeatOffenders: RepeatOffender[];
  onNavigateToViolations: (name: string) => void;
}

export default function RepeatOffendersView({
  repeatOffenders,
  onNavigateToViolations
}: RepeatOffendersViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');

  // Filter offenders
  const filteredOffenders = repeatOffenders.filter(r => {
    const matchesSearch = 
      r.violatorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.violatorId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.company.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRisk = riskFilter === 'All' || r.riskLevel === riskFilter;

    return matchesSearch && matchesRisk;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-display font-bold text-port-blue-900 flex items-center gap-2">
          <UserX className="text-port-orange-500 w-6 h-6" />
          HSE Repeat Offenders & High-Risk Profiler
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          Automatically isolates individuals or vehicles triggering multiple safety warnings or unpaid fines, helping HSE direct targeted safety re-inductions.
        </p>
      </div>

      {/* Rationale explanation Banner */}
      <div className="bg-gradient-to-r from-red-500/10 to-port-orange-500/5 p-4 rounded-xl border border-red-500/15 flex gap-3.5 items-start">
        <AlertOctagon className="w-5 h-5 text-red-600 shrink-0 mt-0.5 animate-pulse" />
        <div className="text-xs text-red-900 leading-relaxed">
          <span className="font-bold">Access Block Rule (HSE Policy Section 12.4):</span>
          <p className="mt-1 font-light">
            Individuals categorised under <span className="font-bold text-red-700">Critical</span> or <span className="font-bold text-red-700">High Risk</span> thresholds are subjected to automated biometric gate suspensions and mandatory port access lockouts until full-suite safety induction quizzes are cleared and outstanding fines are cleared with Finance.
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="offender_search"
            type="text"
            placeholder="Search repeat offender database by name, ID, department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-port-blue-500 w-full"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <select
            id="offender_risk_filter"
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="pl-3 pr-8 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600 focus:outline-none focus:ring-1 focus:ring-port-blue-500 appearance-none cursor-pointer w-full sm:w-auto font-semibold"
          >
            <option value="All">All Risk Levels</option>
            <option value="Low">Low Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="High">High Risk</option>
            <option value="Critical">Critical Risk</option>
          </select>
        </div>
      </div>

      {/* Repeat Offenders Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredOffenders.length === 0 ? (
          <div className="col-span-full bg-white text-center py-12 border border-gray-100 rounded-xl text-gray-400 font-light text-xs">
            No repeat offenders found matching selection criteria.
          </div>
        ) : (
          filteredOffenders.map((offender, idx) => {
            const isCritical = offender.riskLevel === 'Critical';
            const isHigh = offender.riskLevel === 'High';
            const isMedium = offender.riskLevel === 'Medium';
            
            return (
              <div 
                key={idx}
                className={`bg-white rounded-2xl p-5 border relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col justify-between ${
                  isCritical ? 'border-red-500/30 red-glow' :
                  isHigh ? 'border-port-orange-500/20 orange-glow' :
                  isMedium ? 'border-amber-300/20' : 'border-gray-100'
                }`}
              >
                {/* Risk Badge tag */}
                <div className="absolute top-4 right-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                    isCritical ? 'bg-red-50 text-red-600 border border-red-200' :
                    isHigh ? 'bg-port-orange-50 text-port-orange-600 border border-port-orange-200' :
                    isMedium ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                    'bg-green-50 text-green-700 border border-green-200'
                  }`}>
                    {offender.riskLevel} Risk
                  </span>
                </div>

                {/* Body Details */}
                <div className="space-y-4">
                  <div>
                    <div className="text-gray-400 font-mono text-[9px] uppercase tracking-wider">{offender.violatorType} Profiler</div>
                    <h3 className="font-display font-bold text-gray-950 mt-1">{offender.violatorName}</h3>
                    <div className="text-xs font-mono text-gray-500 mt-0.5">{offender.violatorId}</div>
                  </div>

                  <div className="text-xs space-y-1 text-gray-600 font-light">
                    <div>Company: <span className="font-semibold text-gray-800">{offender.company}</span></div>
                    <div>Department: <span className="font-semibold text-gray-800">{offender.department}</span></div>
                  </div>

                  {/* Violation Counters Grid */}
                  <div className="grid grid-cols-3 gap-2 bg-gray-50 p-2.5 rounded-xl text-center">
                    <div>
                      <div className="text-[9px] text-gray-400 font-bold uppercase">Violations</div>
                      <div className="text-base font-bold font-mono text-gray-900 mt-0.5">{offender.violationCount}</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-gray-400 font-bold uppercase">Warnings</div>
                      <div className="text-base font-bold font-mono text-gray-900 mt-0.5">{offender.warningsCount}</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-gray-400 font-bold uppercase">Fines</div>
                      <div className="text-base font-bold font-mono text-port-orange-600 mt-0.5">{offender.finesCount}</div>
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="text-[10px] text-gray-400 italic">
                    {isCritical ? 'Suspended Gate Access' : isHigh ? 'Corrective Review Pending' : 'Monitoring Active'}
                  </div>
                  <button
                    onClick={() => onNavigateToViolations(offender.violatorName)}
                    className="text-port-blue-600 hover:text-port-blue-800 font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                  >
                    View Histories
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
