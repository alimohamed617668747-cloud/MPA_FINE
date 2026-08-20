import React, { useState } from 'react';
import { 
  Truck, 
  User, 
  Users, 
  ShieldAlert, 
  Plus, 
  Radar, 
  Building, 
  FileText, 
  Search, 
  MapPin, 
  CheckCircle,
  Calendar,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';
import { 
  Violation, 
  ViolationCategoryType, 
  UserRole,
  FineSettings,
  SpeedRules
} from '../types';

interface EntityViolationsViewProps {
  violations: Violation[];
  onAddViolation: (newViolation: Violation) => void;
  fineSettings: FineSettings;
  speedRules: SpeedRules;
  currentUserRole: UserRole;
  currentUserName: string;
  defaultEntityTab?: 'Vehicle' | 'Employee' | 'Contractor' | 'Visitor';
}

export default function EntityViolationsView({
  violations,
  onAddViolation,
  fineSettings,
  speedRules,
  currentUserRole,
  currentUserName,
  defaultEntityTab = 'Employee'
}: EntityViolationsViewProps) {
  const [activeTab, setActiveTab] = useState<'Vehicle' | 'Employee' | 'Contractor' | 'Visitor'>(defaultEntityTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Specialized form state - VEHICLE RADAR SPEED VIOLATION
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [vehicleType, setVehicleType] = useState('Container Reach Stacker');
  const [vehicleCompany, setVehicleCompany] = useState('');
  const [vehicleDriver, setVehicleDriver] = useState('');
  const [vehicleZone, setVehicleZone] = useState<'walkingZone' | 'operationalArea' | 'heavyEquipmentArea' | 'containerYard' | 'restrictedArea'>('operationalArea');
  const [actualSpeed, setActualSpeed] = useState('25');
  const [vehicleCamera, setVehicleCamera] = useState('CAM-Radar-ZoneB');
  const [vehicleLocation, setVehicleLocation] = useState('Container Yard Zone B');

  // Specialized form state - EMPLOYEE VIOLATION
  const [empId, setEmpId] = useState('');
  const [empName, setEmpName] = useState('');
  const [empDept, setEmpDept] = useState('Marine Operations');
  const [empCompany, setEmpCompany] = useState('Mogadishu Port Authority');
  const [empSupervisor, setEmpSupervisor] = useState('');
  const [empInfraction, setEmpInfraction] = useState('No Helmet');
  const [empDescription, setEmpDescription] = useState('');
  const [empLocation, setEmpLocation] = useState('');

  // Specialized form state - CONTRACTOR VIOLATION
  const [conName, setConName] = useState('');
  const [conCompany, setConCompany] = useState('');
  const [conNumber, setConNumber] = useState('');
  const [conInfraction, setConInfraction] = useState('Smoking');
  const [conLocation, setConLocation] = useState('');
  const [conDescription, setConDescription] = useState('');

  // Specialized form state - VISITOR VIOLATION
  const [visName, setVisName] = useState('');
  const [visPass, setVisPass] = useState('');
  const [visCompany, setVisCompany] = useState('');
  const [visHost, setVisHost] = useState('');
  const [visInfraction, setVisInfraction] = useState('No Safety Vest');
  const [visLocation, setVisLocation] = useState('Terminal 1 Apron');

  // Filter lists based on Tab
  const filteredViolations = violations.filter(v => {
    // filter by type
    if (activeTab === 'Vehicle' && v.violatorType !== 'Vehicle') return false;
    if (activeTab === 'Employee' && v.violatorType !== 'Employee') return false;
    if (activeTab === 'Contractor' && v.violatorType !== 'Contractor') return false;
    if (activeTab === 'Visitor' && v.violatorType !== 'Visitor') return false;

    const matchesSearch = 
      v.violatorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.violatorId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.location.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  const getSpeedZoneLimit = (zone: string) => {
    return speedRules[zone as keyof SpeedRules] || 20;
  };

  const handleVehicleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const limit = getSpeedZoneLimit(vehicleZone);
    const speed = Number(actualSpeed);
    const isSpeeding = speed > limit;

    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

    // Generate Violation
    const v: Violation = {
      id: `VIO-2026-${String(violations.length + 1).padStart(3, '0')}`,
      category: 'VEHICLE',
      type: isSpeeding ? 'Overspeed' : 'Wrong Parking',
      violatorId: vehiclePlate,
      violatorName: vehicleDriver || 'Unknown Operator',
      violatorType: 'Vehicle',
      department: 'Logistics',
      company: vehicleCompany || 'FastPort Logistics',
      description: isSpeeding 
        ? `Automatic speed detection trigger: Traveling at ${speed} km/h on ${vehicleZone.replace('Zone', ' Zone')} (Max allowed limit: ${limit} km/h). Camera: ${vehicleCamera}.`
        : `Vehicle parked unauthorized or improperly in emergency access location.`,
      date: todayStr,
      time: timeStr,
      location: vehicleLocation,
      officerName: currentUserName,
      evidence: {
        photo: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400'
      },
      status: 'Pending',
    };

    onAddViolation(v);
    setIsAdding(false);
    setVehiclePlate('');
    setVehicleDriver('');
    setVehicleCompany('');
  };

  const handleEmployeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

    const v: Violation = {
      id: `VIO-2026-${String(violations.length + 1).padStart(3, '0')}`,
      category: empInfraction.includes('Helmet') || empInfraction.includes('Vest') || empInfraction.includes('Shoes') ? 'PPE' : 'WORK_SAFETY',
      type: empInfraction,
      violatorId: empId,
      violatorName: empName,
      violatorType: 'Employee',
      department: empDept,
      company: empCompany,
      description: empDescription || `Safety violation reported by HSE supervisor. Supervisor reference: ${empSupervisor}.`,
      date: todayStr,
      time: timeStr,
      location: empLocation,
      officerName: currentUserName,
      evidence: {},
      status: 'Pending',
    };

    onAddViolation(v);
    setIsAdding(false);
    setEmpId('');
    setEmpName('');
    setEmpSupervisor('');
    setEmpDescription('');
    setEmpLocation('');
  };

  const handleContractorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

    const v: Violation = {
      id: `VIO-2026-${String(violations.length + 1).padStart(3, '0')}`,
      category: 'WORK_SAFETY',
      type: conInfraction,
      violatorId: conNumber || 'CON-TBD',
      violatorName: conName,
      violatorType: 'Contractor',
      department: 'Engineering & Maintenance',
      company: conCompany,
      description: conDescription || `Contractor worker filed for violating safe work practices in restricted terminal zones.`,
      date: todayStr,
      time: timeStr,
      location: conLocation,
      officerName: currentUserName,
      evidence: {},
      status: 'Pending',
    };

    onAddViolation(v);
    setIsAdding(false);
    setConName('');
    setConCompany('');
    setConNumber('');
    setConLocation('');
    setConDescription('');
  };

  const handleVisitorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

    const v: Violation = {
      id: `VIO-2026-${String(violations.length + 1).padStart(3, '0')}`,
      category: 'PPE',
      type: visInfraction,
      violatorId: visPass || 'VIS-PASS',
      violatorName: visName,
      violatorType: 'Visitor',
      department: 'Administration',
      company: visCompany || 'Temporary Access Card Holder',
      description: `Visitor accessed hazardous zones violating safety laws. Escalated. Sponsoring host: ${visHost}.`,
      date: todayStr,
      time: timeStr,
      location: visLocation,
      officerName: currentUserName,
      evidence: {},
      status: 'Pending',
    };

    onAddViolation(v);
    setIsAdding(false);
    setVisName('');
    setVisPass('');
    setVisCompany('');
    setVisHost('');
  };

  return (
    <div className="space-y-6">
      {/* Header and Add Button */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-port-blue-900 flex items-center gap-2">
            {activeTab === 'Vehicle' ? <Truck className="text-port-orange-500" /> :
             activeTab === 'Employee' ? <User className="text-port-orange-500" /> :
             activeTab === 'Contractor' ? <Building className="text-port-orange-500" /> :
             <Users className="text-port-orange-500" />}
            {activeTab} Violation Registries
          </h2>
          <p className="text-xs text-gray-500 mt-1">Audit individual safety histories and submit specialized infraction records for {activeTab.toLowerCase()}s.</p>
        </div>

        {/* Add trigger */}
        {(currentUserRole === 'HSE_OFFICER' || currentUserRole === 'ADMINISTRATOR' || currentUserRole === 'SECURITY') && (
          <button
            id={`add_${activeTab.toLowerCase()}_violation_btn`}
            onClick={() => setIsAdding(true)}
            className="bg-port-orange-500 hover:bg-port-orange-600 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-sm transition-colors flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            File {activeTab} Citation
          </button>
        )}
      </div>

      {/* Entity Navigation Tabs */}
      <div className="flex border-b border-gray-100 bg-gray-50/50 p-1 rounded-xl w-fit">
        {(['Employee', 'Vehicle', 'Contractor', 'Visitor'] as const).map((tab) => (
          <button
            key={tab}
            id={`tab_select_${tab.toLowerCase()}`}
            onClick={() => {
              setActiveTab(tab);
              setIsAdding(false);
              setSearchTerm('');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === tab 
                ? 'bg-white text-port-blue-900 shadow-xs' 
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            {tab} Ledger
          </button>
        ))}
      </div>

      {/* Adding Module Form */}
      {isAdding && (
        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 shadow-sm animate-in fade-in duration-200">
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
            <h3 className="text-sm font-display font-bold text-gray-900 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-port-orange-500" />
              Specialized {activeTab} Reporting Form
            </h3>
            <button 
              onClick={() => setIsAdding(false)}
              className="text-gray-400 hover:text-gray-700 text-xs font-semibold"
            >
              Cancel Form
            </button>
          </div>

          {/* Form switch depend on activeTab */}
          {activeTab === 'Vehicle' && (
            <form onSubmit={handleVehicleSubmit} className="space-y-4 text-xs text-gray-700">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Plate Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="PLT-770"
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Vehicle/Machine Type</label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  >
                    <option value="Container Reach Stacker">Reach Stacker</option>
                    <option value="Tug Master Truck">Tug Master Truck</option>
                    <option value="Forklift Loader">Forklift Loader</option>
                    <option value="Gantry Crane Operator">Mobile Crane</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Owner Company</label>
                  <input
                    type="text"
                    placeholder="Somali Port Transporters"
                    value={vehicleCompany}
                    onChange={(e) => setVehicleCompany(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Operator/Driver Name</label>
                  <input
                    type="text"
                    placeholder="Mohamed Abdi"
                    value={vehicleDriver}
                    onChange={(e) => setVehicleDriver(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
              </div>

              {/* Speed Detection block */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Operational Zone Limit *</label>
                  <select
                    value={vehicleZone}
                    onChange={(e: any) => setVehicleZone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  >
                    <option value="walkingZone">Walking (10 km/h)</option>
                    <option value="operationalArea">Operational Yard (20 km/h)</option>
                    <option value="heavyEquipmentArea">Heavy Eq (15 km/h)</option>
                    <option value="containerYard">Container Yard (20 km/h)</option>
                    <option value="restrictedArea">Restricted Area (5 km/h)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Allowed Speed (Limit)</label>
                  <div className="w-full px-3 py-2 rounded-xl bg-gray-100 border border-gray-200 font-mono font-bold">
                    {getSpeedZoneLimit(vehicleZone)} km/h
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Radar Clocked Speed (km/h) *</label>
                  <input
                    type="number"
                    required
                    value={actualSpeed}
                    onChange={(e) => setActualSpeed(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Active Speed Radar Camera</label>
                  <input
                    type="text"
                    placeholder="CAM-Radar-Yard-B"
                    value={vehicleCamera}
                    onChange={(e) => setVehicleCamera(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Geographic Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="Container Berth 4 East Apron"
                    value={vehicleLocation}
                    onChange={(e) => setVehicleLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
                <div className="flex items-end">
                  <div className="p-3 bg-blue-50 rounded-lg text-[10px] text-blue-800 font-light w-full">
                    Radar speed violation triggers an automatic fine of <span className="font-semibold">${fineSettings.overspeedFine}</span> if the actual speed exceeds the zone limits.
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-port-orange-500 hover:bg-port-orange-600 text-white font-bold"
              >
                Log Speed Violation
              </button>
            </form>
          )}

          {activeTab === 'Employee' && (
            <form onSubmit={handleEmployeeSubmit} className="space-y-4 text-xs text-gray-700">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Employee Pass ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="EMP-409"
                    value={empId}
                    onChange={(e) => setEmpId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Employee Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ahmed Omar"
                    value={empName}
                    onChange={(e) => setEmpName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Sponsoring Supervisor</label>
                  <input
                    type="text"
                    placeholder="Supervisor Hassan"
                    value={empSupervisor}
                    onChange={(e) => setEmpSupervisor(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Department</label>
                  <select
                    value={empDept}
                    onChange={(e) => setEmpDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  >
                    <option value="Marine Operations">Marine Operations</option>
                    <option value="Logistics">Logistics</option>
                    <option value="Engineering & Maintenance">Engineering & Maintenance</option>
                    <option value="Security & Safety">Security & Safety</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Standard HSE Infraction *</label>
                  <select
                    value={empInfraction}
                    onChange={(e) => setEmpInfraction(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-bold"
                  >
                    <option value="No Helmet">No Helmet Breach</option>
                    <option value="No Safety Vest">No High-Vis Vest</option>
                    <option value="No Safety Shoes">No Safety Boots</option>
                    <option value="Smoking">Smoking in Fuel Zone</option>
                    <option value="Phone Usage">Phone distraction on crane</option>
                    <option value="Unauthorized Entry">Entering restring building</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Event Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="Drydock Berth 3 Shed"
                    value={empLocation}
                    onChange={(e) => setEmpLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Detailed Incident Description *</label>
                <input
                  type="text"
                  required
                  placeholder="Elaborate on safety guidelines breached..."
                  value={empDescription}
                  onChange={(e) => setEmpDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-port-orange-500 hover:bg-port-orange-600 text-white font-bold"
              >
                Submit Employee Citation
              </button>
            </form>
          )}

          {activeTab === 'Contractor' && (
            <form onSubmit={handleContractorSubmit} className="space-y-4 text-xs text-gray-700">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Contractor Worker Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="John Miller"
                    value={conName}
                    onChange={(e) => setConName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Contractor Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Apex Marine Maintenance"
                    value={conCompany}
                    onChange={(e) => setConCompany(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Commercial Contract ID</label>
                  <input
                    type="text"
                    placeholder="CON-883-MAINT"
                    value={conNumber}
                    onChange={(e) => setConNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Contractor Infraction Category *</label>
                  <select
                    value={conInfraction}
                    onChange={(e) => setConInfraction(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-bold"
                  >
                    <option value="Smoking">Smoking inside Hazardous Yard</option>
                    <option value="No Work Permit">Working with No Permits</option>
                    <option value="Lifting Safety Violation">Lifting Area Breach</option>
                    <option value="Improper PPE">Wearing Non-Standard PPE</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Occurrence Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="Fuel Bunker Berth 5 Terminal"
                    value={conLocation}
                    onChange={(e) => setConLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Contractor Offense Description *</label>
                <input
                  type="text"
                  required
                  placeholder="State the observed safety violation precisely..."
                  value={conDescription}
                  onChange={(e) => setConDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-port-orange-500 hover:bg-port-orange-600 text-white font-bold"
              >
                Log Contractor Liability Case
              </button>
            </form>
          )}

          {activeTab === 'Visitor' && (
            <form onSubmit={handleVisitorSubmit} className="space-y-4 text-xs text-gray-700">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Visitor Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Yusuf Nur"
                    value={visName}
                    onChange={(e) => setVisName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Visitor Pass ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="VIS-PASS-312"
                    value={visPass}
                    onChange={(e) => setVisPass(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Represented Company</label>
                  <input
                    type="text"
                    placeholder="Horn of Africa Trading"
                    value={visCompany}
                    onChange={(e) => setVisCompany(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Sponsoring Port Host *</label>
                  <input
                    type="text"
                    required
                    placeholder="Admin Officer Fatima"
                    value={visHost}
                    onChange={(e) => setVisHost(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Infraction Committed *</label>
                  <select
                    value={visInfraction}
                    onChange={(e) => setVisInfraction(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500 font-bold"
                  >
                    <option value="No Safety Vest">Unprotected entry (No High-Vis Vest)</option>
                    <option value="No Helmet">Entering with No Protective Helmet</option>
                    <option value="Restricted Area Entry">Accessing Hazardous Terminal Gate</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">Event Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="Container Apron Terminal 1 Gate"
                    value={visLocation}
                    onChange={(e) => setVisLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-port-orange-500 hover:bg-port-orange-600 text-white font-bold animate-pulse"
              >
                Log Visitor Infraction Report
              </button>
            </form>
          )}
        </div>
      )}

      {/* List Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative flex-1 w-full font-sans">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="entity_search"
            type="text"
            placeholder={`Search active ${activeTab.toLowerCase()} infractions by name, pass ID, location or infraction type...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-port-blue-500 w-full"
          />
        </div>
      </div>

      {/* Ledgers Lists */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-4">ID Reference</th>
                <th className="px-6 py-4">{activeTab} Details</th>
                <th className="px-6 py-4">Sponsor/Employer</th>
                <th className="px-6 py-4">Observed Infraction</th>
                <th className="px-6 py-4">Incident Location</th>
                <th className="px-6 py-4">Reporting Officer</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
              {filteredViolations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    No logged {activeTab.toLowerCase()} violations found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredViolations.map((v, index) => (
                  <tr key={index} className="hover:bg-port-blue-50/10 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-port-blue-800">
                      {v.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-950">{v.violatorName}</div>
                      <div className="text-[10px] text-gray-400 font-mono mt-0.5">{v.violatorId}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-800">{v.company}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">{v.department}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{v.type}</div>
                      <div className="text-[10px] text-gray-400 mt-1 max-w-xs truncate" title={v.description}>
                        {v.description}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-600">
                      {v.location}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-600">
                      {v.officerName}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        v.status === 'Approved' ? 'bg-green-50 text-green-700 border border-green-200' :
                        v.status === 'Pending' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {v.status}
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
