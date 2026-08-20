import React from 'react';
import { 
  Shield, 
  AlertTriangle, 
  DollarSign, 
  TrendingUp, 
  Users, 
  Truck, 
  Activity, 
  FileCheck, 
  Award, 
  Clock, 
  Sparkles,
  Languages
} from 'lucide-react';
import { Violation, Warning, Fine, RepeatOffender } from '../types';
import { AppLanguage } from '../translations';

interface DashboardViewProps {
  violations: Violation[];
  warnings: Warning[];
  fines: Fine[];
  repeatOffenders: RepeatOffender[];
  language: AppLanguage;
  onToggleLanguage: () => void;
  onNavigate: (tab: string) => void;
  onSelectViolation: (violation: Violation) => void;
}

export default function DashboardView({
  violations,
  warnings,
  fines,
  repeatOffenders,
  language,
  onToggleLanguage,
  onNavigate
}: DashboardViewProps) {
  const t = {
    en: {
      badge: 'Mogadishu Port Security & HSE Operations',
      title: 'Port Security, Safety & Fine Console',
      intro: 'Real-time monitoring of Health, Safety, and Environment (HSE) violations, speed radar triggers, warning escalation thresholds, and fine payments for port workers, contractors, and vehicles.',
      translateTo: 'Somali',
      registerViolation: 'Register Violation',
      generateReports: 'Generate Reports',
      kpiTitle: 'Key Performance Indicators',
      totalViolations: 'Total Violations',
      today: 'today',
      month: 'month',
      activeWarnings: 'Active Warnings',
      last: 'Last:',
      totalFines: 'Total Fines',
      paid: 'Paid:',
      repeatOffenders: 'Repeat Offenders',
      outstanding: 'Outstanding:',
      workersCaught: 'Workers Caught',
      vehiclesFlagged: 'Vehicles Flagged',
      contractorIssues: 'Contractor Issues',
      visitorsWarned: 'Visitors Warned',
      violationsByDept: 'Violations by Department',
      live: 'Live',
      noRecords: 'No records found',
      auditLogs: 'Audit logs',
      auditNote: 'confirm proper classification of department reports.',
      ppeIncidents: 'PPE Safety Incidents',
      ppeBreakdown: 'PPE Breakdown',
      noPpe: 'No PPE incidents recorded',
      safetyTrend: 'Safety Trend',
      ppeTrendBefore: 'PPE violations are',
      ppeTrendAfter: 'from last period.',
      activeSpeedRules: 'Active Speed Rules',
      radarTrigger: 'Radar Trigger',
      walkingZone: 'Walking Zone',
      operationalYard: 'Operational Yard',
      restrictedZone: 'Restricted Zone',
      radarActive: 'Automatic radar cameras active:',
      yardLimit: 'Yard limit: 20',
      recentLog: 'Recent Violations Log',
      recentHelp: 'Search or filter through recent safety violations submitted by safety officers.',
      allDepartments: 'All Departments',
      searchPlaceholder: 'Search name, ID, violation...',
      violatorDetails: 'Violator Details',
      department: 'Department',
      violationDetails: 'Violation Details',
      dateTime: 'Date & Time',
      officer: 'Officer',
      status: 'Status',
      actions: 'Actions',
      noMatches: 'No violations match the current search or filters.',
      inspectDetails: 'Inspect Details'
    },
    so: {
      badge: 'Amniga Dekedda Muqdisho & Hawlaha HSE',
      title: 'Koontaroolka Amniga, Badqabka & Ganaaxyada Dekedda',
      intro: 'La socod waqtiga-dhabta ah ee xadgudubyada HSE, digniinaha xawaaraha, heerarka digniinta, iyo bixinta ganaaxyada shaqaalaha, qandaraaslayaasha iyo gaadiidka dekedda.',
      translateTo: 'English',
      registerViolation: 'Diiwaan geli xadgudub',
      generateReports: 'Samee warbixinno',
      kpiTitle: 'Tilmaamayaasha Muhiimka ah',
      totalViolations: 'Wadarta xadgudubyada',
      today: 'maanta',
      month: 'bishan',
      activeWarnings: 'Digniinaha firfircoon',
      last: 'Ugu dambeeyay:',
      totalFines: 'Wadarta ganaaxyada',
      paid: 'La bixiyay:',
      repeatOffenders: 'Ku celceliyayaasha',
      outstanding: 'Aan la bixin:',
      workersCaught: 'Shaqaale la qabtay',
      vehiclesFlagged: 'Gaadiid la calaamadeeyay',
      contractorIssues: 'Arrimaha qandaraaslayaasha',
      visitorsWarned: 'Booqdayaal la digay',
      violationsByDept: 'Xadgudubyada waax kasta',
      live: 'Toos',
      noRecords: 'Diiwaanno lama helin',
      auditLogs: 'Diiwaannada hubinta',
      auditNote: 'waxay xaqiijiyaan kala saarista saxda ah ee warbixinnada waaxyaha.',
      ppeIncidents: 'Dhacdooyinka badqabka PPE',
      ppeBreakdown: 'Kala saarista PPE',
      noPpe: 'Dhacdooyin PPE lama diiwaangelin',
      safetyTrend: 'Isbeddelka badqabka',
      ppeTrendBefore: 'Xadgudubyada PPE waa',
      ppeTrendAfter: 'marka loo eego muddadii hore.',
      activeSpeedRules: 'Xeerarka xawaaraha ee shaqeynaya',
      radarTrigger: 'Digniinta radar-ka',
      walkingZone: 'Aagga socodka',
      operationalYard: 'Barxadda hawlgalka',
      restrictedZone: 'Aag xaddidan',
      radarActive: 'Kaamirooyinka radar-ka otomaatiga ah:',
      yardLimit: 'Xadka barxadda: 20',
      recentLog: 'Diiwaanka xadgudubyada dhow',
      recentHelp: 'Raadi ama shaandhee xadgudubyadii badqabka ee dhowaan saraakiishu soo gudbiyeen.',
      allDepartments: 'Dhammaan waaxyaha',
      searchPlaceholder: 'Raadi magac, ID, xadgudub...',
      violatorDetails: 'Faahfaahinta qofka',
      department: 'Waaxda',
      violationDetails: 'Faahfaahinta xadgudubka',
      dateTime: 'Taariikh & waqti',
      officer: 'Sarkaal',
      status: 'Xaalad',
      actions: 'Ficillo',
      noMatches: 'Ma jiro xadgudub u dhigma raadinta ama shaandhada hadda.',
      inspectDetails: 'Eeg faahfaahinta'
    }
  }[language];

  // Calculations for dashboard
  const totalViolations = violations.length;
  const activeWarnings = warnings.filter(w => w.status === 'Active').length;
  const lastWarningType = warnings.length > 0 ? warnings[warnings.length - 1].violationType : 'None';
  
  const totalFinesCount = fines.length;
  const paidFines = fines.filter(f => f.status === 'Paid');
  const unpaidFines = fines.filter(f => f.status === 'Pending' || f.status === 'Overdue');
  
  const totalFinesSum = fines.reduce((acc, f) => acc + f.amount, 0);
  const paidFinesSum = paidFines.reduce((acc, f) => acc + f.amount, 0);
  const unpaidFinesSum = unpaidFines.reduce((acc, f) => acc + f.amount, 0);
  
  const pendingAppealsCount = fines.filter(f => f.status === 'Pending').length; // let's use actual pending appeals from state if available
  const activeRepeatOffenders = repeatOffenders.filter(r => r.violationCount > 1).length;
  
  // Violations by type of entity
  const vehiclesCount = violations.filter(v => v.violatorType === 'Vehicle').length;
  const employeesCount = violations.filter(v => v.violatorType === 'Employee').length;
  const contractorsCount = violations.filter(v => v.violatorType === 'Contractor').length;
  const visitorsCount = violations.filter(v => v.violatorType === 'Visitor').length;

  // Monthly / Daily violations
  const todayStr = '2026-07-08'; // from metadata
  const todaysViolations = violations.filter(v => v.date === todayStr).length;
  const monthlyViolations = violations.filter(v => v.date.startsWith('2026-07')).length;

  // Chart data calculations
  // 1. Violations by Department
  const depts = Array.from(new Set(violations.map(v => v.department)));
  const deptData = depts.map(dept => ({
    name: dept,
    count: violations.filter(v => v.department === dept).length
  })).sort((a, b) => b.count - a.count);

  // 2. PPE Violations breakdown
  const ppeTypes = ['No Helmet', 'No Safety Vest', 'No Safety Shoes', 'No Gloves', 'No Eye Protection', 'No Hearing Protection', 'Improper PPE'];
  const ppeData = ppeTypes.map(type => ({
    name: type,
    count: violations.filter(v => v.type === type).length
  })).filter(item => item.count > 0);

  // 3. Speed violations breakdown by speed limit
  const speedViolations = violations.filter(v => v.type === 'Overspeed');
  const speedData = [
    { name: 'Walking (10km/h)', count: speedViolations.filter(v => v.location.includes('Walking') || v.location.includes('Gate')).length },
    { name: 'Operational (20km/h)', count: speedViolations.filter(v => v.location.includes('Yard') || v.location.includes('Berth')).length },
    { name: 'Heavy Eq (15km/h)', count: speedViolations.filter(v => v.location.includes('Shed') || v.location.includes('Drydock')).length }
  ];

  return (
    <div className="dashboard-split-theme relative isolate space-y-8 overflow-hidden rounded-3xl p-3 sm:p-5 lg:p-7">
      {/* Welcome Banner */}
      <div className="relative rounded-2xl bg-gradient-to-r from-[#1A1C22] to-[#242731] p-6 md:p-8 text-white overflow-hidden shadow-xl border border-[#303440]">
        <div className="absolute right-0 top-0 w-96 h-96 bg-port-orange-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-port-blue-500/20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-port-orange-500/20 border border-port-orange-500/30 text-port-orange-100 px-3 py-1 rounded-full text-xs font-medium mb-3 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-port-orange-500" />
              {t.badge}
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight">
              {t.title}
            </h1>
            <p className="text-port-blue-100 text-sm md:text-base mt-2 max-w-2xl font-light">
              {t.intro}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              id="translate_dashboard_btn"
              onClick={onToggleLanguage}
              className="bg-white/10 hover:bg-white/15 transition-all text-white border border-white/20 font-medium px-5 py-2.5 rounded-xl text-sm flex items-center gap-2 shrink-0 cursor-pointer"
              title="Translate whole system"
            >
              <Languages className="w-4 h-4" />
              Translate: {t.translateTo}
            </button>
            <button 
              id="register_violation_dashboard_btn"
              onClick={() => onNavigate('Violation Management')}
              className="bg-port-orange-500 hover:bg-port-orange-600 transition-all text-white font-medium px-5 py-2.5 rounded-xl shadow-lg hover:shadow-port-orange-500/20 text-sm flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4" />
              {t.registerViolation}
            </button>
            <button 
              id="view_reports_dashboard_btn"
              onClick={() => onNavigate('Reports')}
              className="bg-white/10 hover:bg-white/15 transition-all text-white border border-white/20 font-medium px-5 py-2.5 rounded-xl text-sm flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <FileCheck className="w-4 h-4" />
              {t.generateReports}
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards - Bento Grid */}
      <div>
        <h2 className="text-base font-display font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-port-orange-500 animate-pulse" />
          {t.kpiTitle}
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
          {/* Card 1: Violations */}
          <div 
            id="kpi_total_violations"
            className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between shadow-sm hover:shadow-md hover:border-red-500/30 transition-all duration-300 group cursor-pointer h-32"
            onClick={() => onNavigate('Violation Management')}
          >
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider font-display">{t.totalViolations}</p>
              <h3 className="text-2xl md:text-3xl font-black mt-1 text-slate-800">{totalViolations}</h3>
              <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                <span className="font-bold text-red-500">{todaysViolations}</span> {t.today} - <span className="font-bold text-blue-500">{monthlyViolations}</span> {t.month}
              </p>
            </div>
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center font-black text-lg group-hover:scale-110 transition-transform shrink-0">
              +
            </div>
          </div>

          {/* Card 2: Warnings */}
          <div 
            id="kpi_active_warnings"
            className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between shadow-sm hover:shadow-md hover:border-blue-500/30 transition-all duration-300 group cursor-pointer h-32"
            onClick={() => onNavigate('Warning Management')}
          >
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider font-display">{t.activeWarnings}</p>
              <h3 className="text-2xl md:text-3xl font-black mt-1 text-slate-800">{activeWarnings}</h3>
              <p className="text-[10px] text-slate-400 mt-1 truncate max-w-[130px]">
                {t.last} <span className="font-bold text-port-orange-600">{lastWarningType}</span>
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-black text-lg group-hover:scale-110 transition-transform shrink-0">
              !
            </div>
          </div>

          {/* Card 3: Total Fines Revenue */}
          <div 
            id="kpi_fine_revenue"
            className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between shadow-sm hover:shadow-md hover:border-green-500/30 transition-all duration-300 group cursor-pointer h-32"
            onClick={() => onNavigate('Fine Management')}
          >
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider font-display">{t.totalFines}</p>
              <h3 className="text-2xl md:text-3xl font-black mt-1 text-slate-800">${totalFinesSum.toLocaleString()}</h3>
              <p className="text-[10px] text-slate-400 mt-1">
                {t.paid} <span className="font-bold text-green-600">${paidFinesSum.toLocaleString()}</span>
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center font-black text-lg group-hover:scale-110 transition-transform shrink-0">
              $
            </div>
          </div>

          {/* Card 4: Repeat Offenders */}
          <div 
            id="kpi_unpaid_fines"
            className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between shadow-sm hover:shadow-md hover:border-slate-800/30 transition-all duration-300 group cursor-pointer h-32"
            onClick={() => onNavigate('Repeat Offenders')}
          >
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider font-display">{t.repeatOffenders}</p>
              <h3 className="text-2xl md:text-3xl font-black mt-1 text-red-600">{activeRepeatOffenders}</h3>
              <p className="text-[10px] text-slate-400 mt-1">
                {t.outstanding} <span className="font-bold text-red-500">${unpaidFinesSum.toLocaleString()}</span>
              </p>
            </div>
            <div className="w-12 h-12 bg-slate-900 text-white rounded-xl flex items-center justify-center font-mono font-bold text-lg group-hover:scale-110 transition-transform shrink-0">
              H
            </div>
          </div>

        </div>

        {/* Second Row metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5 hover:border-slate-300 transition-colors">
            <div className="p-2.5 rounded-xl bg-slate-50 text-slate-700">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">{t.workersCaught}</div>
              <div className="text-lg font-black text-slate-800">{employeesCount}</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5 hover:border-slate-300 transition-colors">
            <div className="p-2.5 rounded-xl bg-slate-50 text-slate-700">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">{t.vehiclesFlagged}</div>
              <div className="text-lg font-black text-slate-800">{vehiclesCount}</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5 hover:border-slate-300 transition-colors">
            <div className="p-2.5 rounded-xl bg-slate-50 text-slate-700">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">{t.contractorIssues}</div>
              <div className="text-lg font-black text-slate-800">{contractorsCount}</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5 hover:border-slate-300 transition-colors">
            <div className="p-2.5 rounded-xl bg-slate-50 text-slate-700">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">{t.visitorsWarned}</div>
              <div className="text-lg font-black text-slate-800">{visitorsCount}</div>
            </div>
          </div>

        </div>
      </div>

      {/* Interactive SVG Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Chart 1: Violations by Department */}
        <div id="chart_dept_violations" className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.violationsByDept}</h3>
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[9px] font-bold uppercase rounded font-mono">{t.live}</span>
            </div>
            
            <div className="space-y-4">
              {deptData.length === 0 ? (
                <div className="text-center py-8 text-sm text-gray-400 font-light">{t.noRecords}</div>
              ) : (
                deptData.map((dept, idx) => {
                  const percentage = totalViolations > 0 ? (dept.count / totalViolations) * 100 : 0;
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700 truncate max-w-[200px]">{dept.name}</span>
                        <span className="text-slate-900 font-mono font-bold">{dept.count} ({Math.round(percentage)}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ${
                            idx === 0 ? 'bg-blue-600' : idx === 1 ? 'bg-orange-500' : 'bg-slate-400'
                          }`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">{t.auditLogs}</span> {t.auditNote}
          </div>
        </div>

        {/* Chart 2: PPE Violations Breakdown */}
        <div id="chart_ppe_violations" className="lg:col-span-4 bg-[#1A1C22] rounded-2xl p-6 text-white shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.ppeIncidents}</h3>
              <span className="px-2 py-0.5 bg-orange-500/20 text-orange-400 text-[9px] font-bold uppercase rounded font-mono">{t.ppeBreakdown}</span>
            </div>

            <div className="space-y-4">
              {ppeData.length === 0 ? (
                <div className="text-center py-8 text-sm text-slate-400 font-light">{t.noPpe}</div>
              ) : (
                ppeData.slice(0, 4).map((ppe, idx) => {
                  const totalPpe = ppeData.reduce((sum, item) => sum + item.count, 0);
                  const percentage = totalPpe > 0 ? (ppe.count / totalPpe) * 100 : 0;
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-300 truncate">{ppe.name}</span>
                        <span className="text-white font-mono font-bold">{ppe.count}</span>
                      </div>
                      <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ${
                            idx === 0 ? 'bg-orange-500' : idx === 1 ? 'bg-blue-400' : 'bg-green-400'
                          }`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <div className="mt-6 p-4 bg-slate-800 rounded-xl border border-slate-700">
            <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">{t.safetyTrend}</p>
            <p className="text-xs text-slate-300">{t.ppeTrendBefore} <span className="text-green-400 font-bold">down 12%</span> {t.ppeTrendAfter}</p>
          </div>
        </div>

        {/* Chart 3: Speeding Camera Violations */}
        <div id="chart_speed_violations" className="lg:col-span-4 bg-[#F05F73] rounded-2xl p-6 text-white shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-6">
              <h4 className="text-xs font-bold uppercase text-orange-200 tracking-widest">{t.activeSpeedRules}</h4>
              <span className="text-[9px] bg-orange-700 px-2 py-0.5 rounded font-bold uppercase font-mono">{t.radarTrigger}</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div className="p-3 bg-orange-700/30 rounded-lg flex items-center justify-between border border-orange-500/30">
                <span className="text-xs font-semibold text-orange-100">{t.walkingZone}</span>
                <span className="text-xs font-black bg-white text-orange-700 px-2 py-1 rounded shadow-sm">10 km/h</span>
              </div>
              <div className="p-3 bg-orange-700/30 rounded-lg flex items-center justify-between border border-orange-500/30">
                <span className="text-xs font-semibold text-orange-100">{t.operationalYard}</span>
                <span className="text-xs font-black bg-white text-orange-700 px-2 py-1 rounded shadow-sm">20 km/h</span>
              </div>
              <div className="p-3 bg-orange-700/30 rounded-lg flex items-center justify-between border border-orange-500/30">
                <span className="text-xs font-semibold text-orange-100">{t.restrictedZone}</span>
                <span className="text-xs font-black bg-red-600 text-white px-2 py-1 rounded shadow-sm">5 km/h</span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-orange-500/30 text-[10px] text-orange-200 flex justify-between items-center">
            <span>{t.radarActive}</span>
            <span className="font-extrabold uppercase bg-orange-800 px-1.5 py-0.5 rounded">{t.yardLimit}</span>
          </div>
        </div>

      </div>

    </div>
  );
}
