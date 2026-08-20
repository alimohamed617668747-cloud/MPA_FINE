import React, { useState } from 'react';
import { 
  DollarSign, 
  Search, 
  Filter, 
  Sliders, 
  Calendar, 
  User, 
  ShieldAlert, 
  Printer, 
  FileCheck,
  Zap,
  Settings,
  HelpCircle,
  TrendingDown
} from 'lucide-react';
import { Fine, FineSettings, SpeedRules, UserRole } from '../types';

interface FineManagementViewProps {
  fines: Fine[];
  fineSettings: FineSettings;
  speedRules: SpeedRules;
  onUpdateFineSettings: (newSettings: FineSettings) => void;
  currentUserRole: UserRole;
  onNavigateToPayments: (fineId: string) => void;
}

export default function FineManagementView({
  fines,
  fineSettings,
  speedRules,
  onUpdateFineSettings,
  currentUserRole,
  onNavigateToPayments
}: FineManagementViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isEditingSettings, setIsEditingSettings] = useState(false);
  
  // Settings values
  const [tempHelmet, setTempHelmet] = useState(fineSettings.helmetFine);
  const [tempVest, setTempVest] = useState(fineSettings.vestFine);
  const [tempShoes, setTempShoes] = useState(fineSettings.shoesFine);
  const [tempOverspeed, setTempOverspeed] = useState(fineSettings.overspeedFine);
  const [tempSmoking, setTempSmoking] = useState(fineSettings.smokingFine);
  const [tempParking, setTempParking] = useState(fineSettings.parkingFine);
  const [tempEntry, setTempEntry] = useState(fineSettings.unauthorizedEntryFine);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateFineSettings({
      ...fineSettings,
      helmetFine: Number(tempHelmet),
      vestFine: Number(tempVest),
      shoesFine: Number(tempShoes),
      overspeedFine: Number(tempOverspeed),
      smokingFine: Number(tempSmoking),
      parkingFine: Number(tempParking),
      unauthorizedEntryFine: Number(tempEntry),
    });
    setIsEditingSettings(false);
  };

  // Filter fines
  const filteredFines = fines.filter(f => {
    const matchesSearch = 
      f.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.violatorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.violatorId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.violationType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.department.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || f.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header and Control */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-port-blue-900 flex items-center gap-2">
            <DollarSign className="text-port-orange-500 w-6 h-6 animate-pulse" />
            Financial Fine & Penalty Ledger
          </h2>
          <p className="text-xs text-gray-500 mt-1">Audit active citation registers, view pre-approved fines, and adjust standard penalty fine configurations.</p>
        </div>

        {/* Fine Configurations Switcher */}
        {(currentUserRole === 'ADMINISTRATOR' || currentUserRole === 'HSE_MANAGER') && (
          <button
            id="configure_fines_btn"
            onClick={() => setIsEditingSettings(true)}
            className="bg-port-orange-500 hover:bg-port-orange-600 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-sm transition-colors flex items-center gap-2 shrink-0"
          >
            <Settings className="w-3.5 h-3.5" />
            Fine Pricing Config
          </button>
        )}
      </div>

      {/* Speed limits policy banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Speed limits information */}
        <div className="bg-gradient-to-r from-amber-50 to-amber-100/40 p-4 rounded-xl border border-amber-200 flex gap-3">
          <Zap className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold text-amber-900">Automated Radar Speed Thresholds</span>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mt-2 text-[11px] text-amber-800">
              <div>Walking Zones: <span className="font-bold">{speedRules.walkingZone} km/h</span></div>
              <div>Operational Yards: <span className="font-bold">{speedRules.operationalArea} km/h</span></div>
              <div>Heavy Equipment Area: <span className="font-bold">{speedRules.heavyEquipmentArea} km/h</span></div>
              <div>Container Storage Yard: <span className="font-bold">{speedRules.containerYard} km/h</span></div>
              <div className="col-span-2">Restricted Zones: <span className="font-bold text-red-600">{speedRules.restrictedArea} km/h (Strictly Enforced)</span></div>
            </div>
          </div>
        </div>

        {/* Current configured standard fine pricings */}
        <div className="bg-port-blue-50/50 p-4 rounded-xl border border-port-blue-100 flex gap-3">
          <HelpCircle className="w-5 h-5 text-port-blue-600 shrink-0 mt-0.5" />
          <div className="text-xs w-full">
            <span className="font-bold text-port-blue-900">Configured Safety Fine Matrix</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 mt-2 text-[11px] text-gray-600">
              <div>Helmet: <span className="font-semibold text-port-blue-900">${fineSettings.helmetFine}</span></div>
              <div>Safety Vest: <span className="font-semibold text-port-blue-900">${fineSettings.vestFine}</span></div>
              <div>Safety Shoes: <span className="font-semibold text-port-blue-900">${fineSettings.shoesFine}</span></div>
              <div>Overspeed: <span className="font-semibold text-port-blue-900">${fineSettings.overspeedFine}</span></div>
              <div>Smoking Spot: <span className="font-semibold text-port-blue-900">${fineSettings.smokingFine}</span></div>
              <div>Blocked Road: <span className="font-semibold text-port-blue-900">${fineSettings.parkingFine}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="fine_search"
            type="text"
            placeholder="Search by fine reference, employee name, ID, or company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-port-blue-500 w-full"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <select
            id="fine_status_filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="pl-3 pr-8 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600 focus:outline-none focus:ring-1 focus:ring-port-blue-500 appearance-none cursor-pointer w-full sm:w-auto font-semibold"
          >
            <option value="All">All Invoices</option>
            <option value="Pending">Unpaid / Pending</option>
            <option value="Paid">Cleared / Paid</option>
            <option value="Overdue">Overdue Invoices</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Fines Ledger Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-4">Fine Number</th>
                <th className="px-6 py-4">Associated Case</th>
                <th className="px-6 py-4">Violator Details</th>
                <th className="px-6 py-4">Infraction Type</th>
                <th className="px-6 py-4 text-center">Amount Due</th>
                <th className="px-6 py-4">Due Date</th>
                <th className="px-6 py-4">Invoice Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
              {filteredFines.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                    No fine invoices found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredFines.map((f, index) => (
                  <tr key={index} className="hover:bg-port-blue-50/10 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-port-blue-800">
                      {f.id}
                    </td>
                    <td className="px-6 py-4 font-mono text-gray-500">
                      {f.violationId}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{f.violatorName}</div>
                      <div className="text-[10px] text-gray-500 font-mono mt-0.5 flex items-center gap-1.5">
                        <span className="bg-gray-100 px-1 py-0.2 rounded font-bold uppercase">{f.violatorType}</span>
                        <span>{f.violatorId}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-800">
                      {f.violationType}
                      <div className="text-[10px] text-gray-400 font-normal mt-0.5">{f.reason}</div>
                    </td>
                    <td className="px-6 py-4 text-center font-bold text-gray-950 font-mono text-sm">
                      ${f.amount}
                    </td>
                    <td className="px-6 py-4 font-mono text-gray-500">
                      {f.dueDate}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        f.status === 'Paid' ? 'bg-green-50 text-green-700 border border-green-200' :
                        f.status === 'Pending' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        f.status === 'Overdue' ? 'bg-red-50 text-red-700 border border-red-200' :
                        'bg-gray-100 text-gray-500'
                      }`}>
                        {f.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {f.status !== 'Paid' && f.status !== 'Cancelled' ? (
                        <button
                          onClick={() => onNavigateToPayments(f.id)}
                          className="bg-port-blue-500 hover:bg-port-blue-600 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg shadow-xs transition-colors cursor-pointer"
                        >
                          Process Payment
                        </button>
                      ) : (
                        <span className="text-[10px] text-gray-400 font-medium italic">Invoice Closed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FINE SETTINGS PRICING DIALOG */}
      {isEditingSettings && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <h3 className="text-sm font-display font-bold text-gray-900 flex items-center gap-1.5">
                  <Settings className="w-4 h-4 text-port-orange-500" />
                  HSE Fine pricing matrix
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">Edit corporate scale penalty values (USD).</p>
              </div>
              <button
                onClick={() => setIsEditingSettings(false)}
                className="p-1.5 hover:bg-gray-200 rounded-lg text-gray-500 cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Helmet Fine ($)</label>
                  <input
                    type="number"
                    value={tempHelmet}
                    onChange={(e) => setTempHelmet(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Safety Vest Fine ($)</label>
                  <input
                    type="number"
                    value={tempVest}
                    onChange={(e) => setTempVest(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Safety Shoes Fine ($)</label>
                  <input
                    type="number"
                    value={tempShoes}
                    onChange={(e) => setTempShoes(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Overspeed Fine ($)</label>
                  <input
                    type="number"
                    value={tempOverspeed}
                    onChange={(e) => setTempOverspeed(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Smoking Fine ($)</label>
                  <input
                    type="number"
                    value={tempSmoking}
                    onChange={(e) => setTempSmoking(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Parking Breach ($)</label>
                  <input
                    type="number"
                    value={tempParking}
                    onChange={(e) => setTempParking(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="col-span-2 pt-2">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Restricted Area Breach ($)</label>
                <input
                  type="number"
                  value={tempEntry}
                  onChange={(e) => setTempEntry(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditingSettings(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-port-orange-500 hover:bg-port-orange-600 text-white font-bold text-xs cursor-pointer"
                >
                  Save Penalty Matrix
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
