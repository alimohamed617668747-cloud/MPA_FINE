import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  CheckCircle, 
  XCircle, 
  Eye, 
  User, 
  Calendar, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { Appeal, Fine, UserRole } from '../types';

interface AppealManagementViewProps {
  appeals: Appeal[];
  fines: Fine[];
  onReviewAppeal: (id: string, decision: 'Approved' | 'Rejected', reviewer: string) => void;
  currentUserRole: UserRole;
  currentUserName: string;
}

export default function AppealManagementView({
  appeals,
  fines,
  onReviewAppeal,
  currentUserRole,
  currentUserName
}: AppealManagementViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [decisionFilter, setDecisionFilter] = useState('All');
  const [inspectingAppeal, setInspectingAppeal] = useState<Appeal | null>(null);

  // Filter appeals list
  const filteredAppeals = appeals.filter(a => {
    const matchesSearch = 
      a.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.fineId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.violatorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.reason.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDecision = decisionFilter === 'All' || a.decision === decisionFilter;

    return matchesSearch && matchesDecision;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-display font-bold text-port-blue-900 flex items-center gap-2">
          <FileText className="text-port-orange-500 w-6 h-6" />
          Grievance & Fine Appeal Center
        </h2>
        <p className="text-xs text-gray-500 mt-1">Review active appeals filed by workers or contractors contesting issued safety fines.</p>
      </div>

      {/* Appeal metrics card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
        <div className="text-center md:text-left">
          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-display">Pending Review</div>
          <div className="text-lg font-bold text-amber-600 font-mono mt-0.5">
            {appeals.filter(a => a.decision === 'Pending').length}
          </div>
        </div>
        <div className="text-center md:text-left">
          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-display">Approved (Fine Dismissed)</div>
          <div className="text-lg font-bold text-green-600 font-mono mt-0.5">
            {appeals.filter(a => a.decision === 'Approved').length}
          </div>
        </div>
        <div className="text-center md:text-left">
          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-display">Rejected (Fine Upheld)</div>
          <div className="text-lg font-bold text-red-600 font-mono mt-0.5">
            {appeals.filter(a => a.decision === 'Rejected').length}
          </div>
        </div>
      </div>

      {/* Policy Box */}
      <div className="bg-gradient-to-r from-port-blue-50 to-port-blue-100/50 p-4 rounded-xl border border-port-blue-100 flex gap-3">
        <HelpCircle className="w-5 h-5 text-port-blue-600 shrink-0 mt-0.5" />
        <p className="text-xs text-gray-600 leading-relaxed font-light">
          Workers and contractors have exactly <span className="font-bold">14 days</span> from the fine issue date to submit a formal appeal detailing technical anomalies, extreme mitigating emergencies, or machinery failures. Appeals are adjudicated exclusively by the HSE Manager or Port Administrator.
        </p>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="appeal_search"
            type="text"
            placeholder="Search by appeal code, fine ID, claimant name, or rationale..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-port-blue-500 w-full"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <select
            id="appeal_decision_filter"
            value={decisionFilter}
            onChange={(e) => setDecisionFilter(e.target.value)}
            className="pl-3 pr-8 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600 focus:outline-none focus:ring-1 focus:ring-port-blue-500 appearance-none cursor-pointer w-full sm:w-auto font-semibold"
          >
            <option value="All">All Appeals</option>
            <option value="Pending">Pending Appeals</option>
            <option value="Approved">Approved / Dismissed</option>
            <option value="Rejected">Rejected / Upheld</option>
          </select>
        </div>
      </div>

      {/* Appeals table list */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-4">Appeal Number</th>
                <th className="px-6 py-4">Target Fine ID</th>
                <th className="px-6 py-4">Claimant Name</th>
                <th className="px-6 py-4">Reasoning Narrative</th>
                <th className="px-6 py-4">Review Officer</th>
                <th className="px-6 py-4">Decision</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
              {filteredAppeals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    No fine appeal cases logged matching query.
                  </td>
                </tr>
              ) : (
                filteredAppeals.map((a, index) => (
                  <tr key={index} className="hover:bg-port-blue-50/10 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-port-blue-800">
                      {a.id}
                    </td>
                    <td className="px-6 py-4 font-mono text-gray-500">
                      {a.fineId}
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-900">
                      {a.violatorName}
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs truncate text-gray-500" title={a.reason}>
                        {a.reason}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 font-medium">
                      {a.reviewOfficer || <span className="text-gray-400 font-light italic">Unassigned</span>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                        a.decision === 'Approved' ? 'bg-green-50 text-green-700 border border-green-200' :
                        a.decision === 'Pending' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {a.decision === 'Pending' ? 'Pending Review' : a.decision === 'Approved' ? 'Dismissed' : 'Upheld'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setInspectingAppeal(a)}
                          className="p-1.5 hover:bg-gray-100 text-gray-500 hover:text-gray-900 rounded-lg cursor-pointer transition-colors inline-flex items-center gap-1 font-semibold"
                        >
                          <Eye className="w-4 h-4" />
                          Inspect Case
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* INSPECT APPEAL MODAL DETAIL */}
      {inspectingAppeal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150 overflow-hidden">
            <div className="p-6 bg-port-blue-900 text-white flex justify-between items-center">
              <div>
                <div className="text-[10px] uppercase font-bold tracking-wider text-port-orange-500">Fine Appeal Grievance File</div>
                <h3 className="text-base font-display font-bold mt-1">{inspectingAppeal.id}</h3>
              </div>
              <button
                onClick={() => setInspectingAppeal(null)}
                className="text-white hover:text-gray-200"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-gray-400 font-semibold uppercase tracking-wider">Claimant</div>
                  <div className="font-bold text-gray-900 mt-1">{inspectingAppeal.violatorName}</div>
                </div>
                <div>
                  <div className="text-gray-400 font-semibold uppercase tracking-wider">Target Citation</div>
                  <div className="font-bold text-port-blue-800 font-mono mt-1">{inspectingAppeal.fineId}</div>
                </div>
              </div>

              {/* Rationale Narrative Box */}
              <div className="p-4 bg-port-blue-50/50 rounded-xl border border-port-blue-100">
                <div className="text-xs font-bold text-port-blue-900 mb-1 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 text-port-blue-600" />
                  Payer's Appeal Rationale:
                </div>
                <p className="text-xs text-gray-700 leading-relaxed italic">"{inspectingAppeal.reason}"</p>
              </div>

              {/* Supporting document simulation */}
              <div className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-xl border border-gray-100 text-xs">
                <FileText className="w-4 h-4 text-gray-400" />
                <span className="font-semibold text-gray-700">Supporting Attachments:</span>
                <span className="text-port-blue-600 font-semibold cursor-pointer underline hover:text-port-blue-800">{inspectingAppeal.documentUrl || 'Mitigation_Letter_Signed.pdf'}</span>
              </div>

              {inspectingAppeal.decision !== 'Pending' ? (
                <div className="p-3 bg-gray-100 rounded-lg text-xs space-y-1">
                  <div><span className="font-semibold text-gray-600">Decision: </span> <span className="font-bold text-gray-900">{inspectingAppeal.decision}</span></div>
                  <div><span className="font-semibold text-gray-600">Reviewed By: </span> <span className="font-medium text-gray-900">{inspectingAppeal.reviewOfficer}</span></div>
                </div>
              ) : (
                /* Manager reviews panel */
                (currentUserRole === 'HSE_MANAGER' || currentUserRole === 'ADMINISTRATOR') ? (
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 space-y-3">
                    <div className="text-xs font-bold text-amber-900">Review Officer Verdict Panel</div>
                    <p className="text-[11px] text-amber-800">Select whether to approve (fine cancelled) or reject (fine upheld) this grievance appeal.</p>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          onReviewAppeal(inspectingAppeal.id, 'Approved', currentUserName);
                          setInspectingAppeal(null);
                        }}
                        className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                      >
                        Approve (Dismiss Fine)
                      </button>
                      <button
                        onClick={() => {
                          onReviewAppeal(inspectingAppeal.id, 'Rejected', currentUserName);
                          setInspectingAppeal(null);
                        }}
                        className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                      >
                        Reject (Uphold Fine)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-center text-xs text-gray-500 font-light italic">
                    Grievance is awaiting manager evaluation.
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
