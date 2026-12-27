// GPS Spindle Industrial ERP - Precision Spindle Manufacturing & Service Seed Data
import { isCleanSlateMode } from '../utils/dataMode';

export const PLANT_INFO = {
  name: "GPS Spindle Pvt. Ltd.",
  facility: "Nanded City Unit 1 - Precision Spindle Manufacturing & Tech Center",
  address: "Plot B-12, Nanded City Industrial Complex, Sinhagad Road, Pune, Maharashtra 411041",
  gstin: "27AABCG1492K1Z8",
  iso: "ISO 9001:2015 & ISO 14001 Certified",
  operationalStatus: "Nanded City Unit 1 Operational (Shift A)",
  currentShift: "Shift A (07:00 - 15:30)",
  shiftSuper: "Rahul Patil (Plant Head & Operations)"
};

export const PRODUCTION_PIPELINE_STAGES = [
  { id: 1, key: "material", name: "Material", desc: "Bar stock inspection & sawing", count: 4 },
  { id: 2, key: "machining", name: "Machining", desc: "CNC Turning & boring", count: 5 },
  { id: 3, key: "grinding", name: "Grinding", desc: "Studer taper & journal grinding", count: 6 },
  { id: 4, key: "assembly", name: "Assembly", desc: "Cleanroom Class 1000 fitting", count: 3 },
  { id: 5, key: "balancing", name: "Balancing", desc: "Schenck dynamic dual-plane G0.4", count: 2 },
  { id: 6, key: "testing", name: "Testing", desc: "4h dynamic run-in & thermal test", count: 3 },
  { id: 7, key: "qc", name: "QC", desc: "Micron air gauging & runout", count: 4 },
  { id: 8, key: "dispatch", name: "Dispatch", desc: "Anti-corrosion pack & shipping", count: 6 },
];

export const SERVICE_PIPELINE_STAGES = [
  { id: 1, key: "complaint", name: "Complaint", desc: "Customer report logging", count: 2 },
  { id: 2, key: "inspection", name: "Inspection", desc: "Incoming runout & vibration audit", count: 3 },
  { id: 3, key: "diagnosis", name: "Diagnosis", desc: "Disassembly & failure analysis", count: 4 },
  { id: 4, key: "estimate", name: "Estimate", desc: "BOM & labor quotation", count: 3 },
  { id: 5, key: "approval", name: "Approval", desc: "Client PO confirmation", count: 2 },
  { id: 6, key: "repair", name: "Repair", desc: "Shaft re-grinding & bearing rebuild", count: 4 },
  { id: 7, key: "testing", name: "Testing", desc: "Dynamic balancing & 6h run-in", count: 3 },
  { id: 8, key: "qc", name: "QC", desc: "Final certificate sign-off", count: 2 },
  { id: 9, key: "dispatch", name: "Dispatch", desc: "Express crated delivery", count: 3 },
];

export const DASHBOARD_METRICS = [
  { id: "active_jobs", label: "Active Jobs", value: "24", trend: "18 in rotation", isUp: true, icon: "Cpu" },
  { id: "in_prod", label: "In Production", value: "18", trend: "6 stations active", isUp: true, icon: "Cog" },
  { id: "pending_qc", label: "Pending QC", value: "4", trend: "4 awaiting sign-off", isUp: false, alert: true, icon: "CheckCircle2" },
  { id: "ready_dispatch", label: "Ready Dispatch", value: "6", trend: "Ready for logistics", isUp: true, icon: "Truck" },
  { id: "active_service", label: "Active Service", value: "7", trend: "7 spindle rebuilds", isUp: true, icon: "Wrench" },
  { id: "low_stock", label: "Low Stock Items", value: "3", trend: "Reorder triggered", alert: true, isUp: false, icon: "AlertTriangle" },
  { id: "receivables", label: "Outstanding Rec.", value: "₹18.4L", trend: "₹4.96L due this week", isUp: true, icon: "DollarSign" },
];

// Physical Spindle Fleet & Serialized Assets
export const SPINDLES = [
  {
    serialNumber: "GPS-2026-0842",
    model: "GPS-HSK-A63-24K",
    customer: "Tata Advanced Systems Ltd",
    type: "Motorized Built-in",
    rpm: "24,000 RPM",
    maxRpm: 24000,
    power: "15.0 kW",
    powerKw: 15.0,
    torque: "32.0 Nm",
    torqueNm: 32.0,
    interface: "HSK-A63",
    status: "Testing",
    stage: "Testing",
    location: "Bay 5 (High-Speed Endurance Rig)",
    runoutTaper: "0.6 µm",
    vibrationRms: "0.42 mm/s",
    tempRise: "14.2 °C",
    clampForce: "18.2 kN",
    balanceGrade: "ISO 1940 G0.28",
    bearings: "Ceramic Hybrid (FAG HC7008-E)",
    lubrication: "Air-Oil Mist (0.03 ml/min)",
    cooling: "Water-Glycol Closed Circuit",
    qrCode: "GPS-2026-0842-HSK-A63-TASL",
    notes: "Aerospace titanium 5-axis milling spindle unit."
  },
  {
    serialNumber: "GPS-2026-0841",
    model: "GPS-BT40-15K",
    customer: "Bharat Forge Limited",
    type: "Belt Driven",
    rpm: "15,000 RPM",
    maxRpm: 15000,
    power: "11.0 kW",
    powerKw: 11.0,
    torque: "48.0 Nm",
    torqueNm: 48.0,
    interface: "BT40",
    status: "QC Passed",
    stage: "QC",
    location: "Bay 6 (Precision Metrology Lab)",
    runoutTaper: "0.5 µm",
    vibrationRms: "0.38 mm/s",
    tempRise: "12.5 °C",
    clampForce: "12.2 kN",
    balanceGrade: "ISO 1940 G0.4",
    bearings: "Matched Steel Angular Contact (FAG B7009-C)",
    lubrication: "High-Speed Sealed Klüber Grease",
    cooling: "Jacket Chilled Coolant",
    qrCode: "GPS-2026-0841-BT40-BFL",
    notes: "Heavy forging die machining spindle."
  },
  {
    serialNumber: "GPS-2026-0840",
    model: "GPS-HF-60K",
    customer: "Linamar India Pvt Ltd",
    type: "High Frequency",
    rpm: "60,000 RPM",
    maxRpm: 60000,
    power: "5.5 kW",
    powerKw: 5.5,
    torque: "4.2 Nm",
    torqueNm: 4.2,
    interface: "HSK-E25",
    status: "In Production",
    stage: "Machining",
    location: "Bay 2 (Studer CNC Grinder)",
    runoutTaper: "0.8 µm",
    vibrationRms: "0.48 mm/s",
    tempRise: "16.1 °C",
    clampForce: "4.8 kN",
    balanceGrade: "ISO 1940 G0.2",
    bearings: "Hybrid Ceramic Super-Precision",
    lubrication: "Air-Oil Micro Mist",
    cooling: "Closed Loop Chiller (18°C Setpoint)",
    qrCode: "GPS-2026-0840-HF60K-LINAMAR",
    notes: "Ultra-high-speed PCB micro-drilling spindle."
  },
  {
    serialNumber: "GPS-2026-0843",
    model: "GPS-BT50-10K",
    customer: "Kirloskar Oil Engines Ltd",
    type: "Direct Drive",
    rpm: "10,000 RPM",
    maxRpm: 10000,
    power: "22.0 kW",
    powerKw: 22.0,
    torque: "160.0 Nm",
    torqueNm: 160.0,
    interface: "BT50",
    status: "In Production",
    stage: "Grinding",
    location: "Bay 2 (Studer Cylindrical Grinder)",
    runoutTaper: "0.7 µm",
    vibrationRms: "0.36 mm/s",
    tempRise: "15.4 °C",
    clampForce: "24.5 kN",
    balanceGrade: "ISO 1940 G0.4",
    bearings: "Heavy Quad Angular Contact Pack",
    lubrication: "Continuous Micro Oil Droplet",
    cooling: "Continuous External Chilled Fluid",
    qrCode: "GPS-2026-0843-BT50-KOEL",
    notes: "Heavy diesel engine block milling spindle."
  },
  {
    serialNumber: "GPS-2026-0844",
    model: "GPS-HSK-A63-24K",
    customer: "Godrej & Boyce Aerospace",
    type: "Motorized Built-in",
    rpm: "24,000 RPM",
    maxRpm: 24000,
    power: "15.0 kW",
    powerKw: 15.0,
    torque: "32.0 Nm",
    torqueNm: 32.0,
    interface: "HSK-A63",
    status: "Ready",
    stage: "Dispatch",
    location: "Bay 6 (Dispatch Packaging)",
    runoutTaper: "0.6 µm",
    vibrationRms: "0.32 mm/s",
    tempRise: "13.8 °C",
    clampForce: "18.5 kN",
    balanceGrade: "ISO 1940 G0.28",
    bearings: "Ceramic Hybrid (FAG HC7008-E)",
    lubrication: "Air-Oil Mist",
    cooling: "Water-Glycol Closed Circuit",
    qrCode: "GPS-2026-0844-HSK-A63-GBA",
    notes: "Turbine blisk 5-axis aerospace machining."
  },
  {
    serialNumber: "GPS-2025-0721",
    model: "GPS-HSK-A63-24K",
    customer: "Kirloskar Oil Engines Ltd",
    type: "Motorized Built-in",
    rpm: "24,000 RPM",
    maxRpm: 24000,
    power: "15.0 kW",
    powerKw: 15.0,
    torque: "32.0 Nm",
    torqueNm: 32.0,
    interface: "HSK-A63",
    status: "Under Maintenance",
    stage: "Balancing",
    location: "Bay 4 (Schenck Balancing Stand)",
    runoutTaper: "0.9 µm",
    vibrationRms: "0.45 mm/s",
    tempRise: "18.2 °C",
    clampForce: "17.8 kN",
    balanceGrade: "ISO 1940 G0.4",
    bearings: "Ceramic Hybrid Bearing Set",
    lubrication: "Air-Oil Mist",
    cooling: "Water Glycol",
    qrCode: "GPS-2025-0721-REBUILD-KOEL",
    notes: "Service rebuild: raceway spalling restored; new ceramic bearings."
  },
  {
    serialNumber: "GPS-2024-0512",
    model: "GPS-BT40-15K",
    customer: "Mahindra Heavy Engines Ltd",
    type: "Belt Driven",
    rpm: "15,000 RPM",
    maxRpm: 15000,
    power: "11.0 kW",
    powerKw: 11.0,
    torque: "48.0 Nm",
    torqueNm: 48.0,
    interface: "BT40",
    status: "Testing",
    stage: "Testing",
    location: "Bay 5 (Thermal Endurance Bench)",
    runoutTaper: "0.6 µm",
    vibrationRms: "0.35 mm/s",
    tempRise: "14.0 °C",
    clampForce: "12.0 kN",
    balanceGrade: "ISO 1940 G0.4",
    bearings: "Precision Angular Contact Set",
    lubrication: "Klüber Sealed Grease",
    cooling: "Jacket Chilled",
    qrCode: "GPS-2024-0512-SERVICE-MHE",
    notes: "4-hour burn-in completed post front bearing replacement."
  },
  {
    serialNumber: "GPS-2025-0688",
    model: "GPS-BT50-10K",
    customer: "Bharat Forge Limited",
    type: "Direct Drive",
    rpm: "10,000 RPM",
    maxRpm: 10000,
    power: "22.0 kW",
    powerKw: 22.0,
    torque: "160.0 Nm",
    torqueNm: 160.0,
    interface: "BT50",
    status: "In Production",
    stage: "Grinding",
    location: "Bay 2 (Studer Cylindrical Grinder)",
    runoutTaper: "1.1 µm",
    vibrationRms: "0.55 mm/s",
    tempRise: "19.5 °C",
    clampForce: "23.8 kN",
    balanceGrade: "ISO 1940 G0.4",
    bearings: "Heavy Quad Bearing Set",
    lubrication: "Micro Oil Droplet",
    cooling: "Chilled Fluid",
    qrCode: "GPS-2025-0688-CRASH-BFL",
    notes: "Toolholder crash rebuild: taper re-ground and drawbar replaced."
  },
  {
    serialNumber: "GPS-2024-0490",
    model: "GPS-HF-60K",
    customer: "Godrej & Boyce Aerospace",
    type: "High Frequency",
    rpm: "60,000 RPM",
    maxRpm: 60000,
    power: "5.5 kW",
    powerKw: 5.5,
    torque: "4.2 Nm",
    torqueNm: 4.2,
    interface: "HSK-E25",
    status: "In Production",
    stage: "Assembly",
    location: "Bay 3 (ISO Class 6 Cleanroom)",
    runoutTaper: "0.5 µm",
    vibrationRms: "0.29 mm/s",
    tempRise: "13.1 °C",
    clampForce: "4.6 kN",
    balanceGrade: "ISO 1940 G0.2",
    bearings: "Ceramic Micro Hybrid Bearings",
    lubrication: "Air-Oil Mist",
    cooling: "Closed Loop Chiller",
    qrCode: "GPS-2024-0490-OVERHAUL-GBA",
    notes: "Scheduled 3000-hr overhaul and dynamic balancing."
  }
];

// Production Work Orders with full routing travelers
export const WORK_ORDERS = [
  {
    id: "WO-2026-0148",
    workOrderNo: "WO-2026-0148",
    spindleSerial: "GPS-2026-0842",
    spindleModel: "GPS-HSK-A63-24K",
    customer: "Tata Advanced Systems Ltd",
    priority: "High",
    currentStage: "Testing",
    progress: 75,
    shopBay: "Station 5 — 4-Hour Dynamic Run-in & Thermal Stand",
    assignedOperator: "Rahul Patil (Master Machinist)",
    dueDate: "2026-03-15",
    plannedStartDate: "2026-02-18",
    status: "In Progress",
    specifications: {
      toolTaper: "HSK-A63",
      maxSpeed: "24,000 RPM",
      ratedPower: "15 kW",
      targetRunout: "<0.8 µm",
      balanceGrade: "ISO 1940 G0.4"
    },
    operations: [
      { step: 1, name: "Material Bar Stock Sawing & Inspection", bay: "Station 1", status: "Completed", operator: "Rahul Patil", duration: "45m" },
      { step: 2, name: "Rough CNC Shaft Turning & Center Bore", bay: "Station 1", status: "Completed", operator: "Rahul Patil", duration: "120m" },
      { step: 3, name: "Studer S33 Sub-Micron Taper Grinding", bay: "Station 2", status: "Completed", operator: "Suresh Sawant", duration: "150m" },
      { step: 4, name: "Class 1000 Cleanroom Bearing Assembly", bay: "Station 3", status: "Completed", operator: "Vikram Shinde", duration: "180m" },
      { step: 5, name: "Dual-Plane Dynamic Balancing (ISO G0.4)", bay: "Station 4", status: "Completed", operator: "Milind Joshi", duration: "90m" },
      { step: 6, name: "4-Hour Thermal Run-In & Vibration Test", bay: "Station 5", status: "In Progress", operator: "Rahul Patil", duration: "240m" },
      { step: 7, name: "Final Air Gauging & Runout Certification", bay: "Station 6", status: "Pending", operator: "Milind Joshi", duration: "60m" },
      { step: 8, name: "Anti-Corrosion Crate Packaging & Desiccant Seal", bay: "Station 6", status: "Pending", operator: "Dinesh More", duration: "60m" }
    ],
    bom: [
      { item: "FAG HC7008-E-T-P4S Ceramic Bearings", qty: 4, status: "Issued", source: "WH-CLEAN" },
      { item: "OTT-Jakob HSK-A63 Power Drawbar Gripper", qty: 1, status: "Issued", source: "WH-MAIN" },
      { item: "Forged 18CrNiMo7-6 Shaft Core Bar Ø80mm", qty: 1, status: "Machined", source: "WH-YARD" },
      { item: "Lenord+Bauer High-Speed Rotary Mini-Coder", qty: 1, status: "Issued", source: "WH-MAIN" }
    ]
  },
  {
    id: "WO-2026-0147",
    workOrderNo: "WO-2026-0147",
    spindleSerial: "GPS-2026-0841",
    spindleModel: "GPS-BT40-15K",
    customer: "Bharat Forge Limited",
    priority: "Medium",
    currentStage: "QC",
    progress: 92,
    shopBay: "Station 6 — Precision Air Gauge Metrology Lab",
    assignedOperator: "Milind Joshi (Lead QA)",
    dueDate: "2026-03-10",
    plannedStartDate: "2026-02-14",
    status: "QC",
    specifications: {
      toolTaper: "BT40",
      maxSpeed: "15,000 RPM",
      ratedPower: "11 kW",
      targetRunout: "<1.0 µm",
      balanceGrade: "ISO 1940 G0.4"
    },
    operations: [
      { step: 1, name: "Raw Forging Inward Metrology", bay: "Station 1", status: "Completed", operator: "Rahul Patil", duration: "40m" },
      { step: 2, name: "Heavy Rough Turning Pass", bay: "Station 1", status: "Completed", operator: "Rahul Patil", duration: "110m" },
      { step: 3, name: "Journal Cylindrical Grinding", bay: "Station 2", status: "Completed", operator: "Suresh Sawant", duration: "140m" },
      { step: 4, name: "Angular Contact Bearing Preload Pack", bay: "Station 3", status: "Completed", operator: "Vikram Shinde", duration: "160m" },
      { step: 5, name: "Dynamic Spin Balancing", bay: "Station 4", status: "Completed", operator: "Milind Joshi", duration: "80m" },
      { step: 6, name: "Thermal Stabilization Run", bay: "Station 5", status: "Completed", operator: "Rahul Patil", duration: "240m" },
      { step: 7, name: "Final Metrology Certificate Sign-off", bay: "Station 6", status: "In Progress", operator: "Milind Joshi", duration: "60m" },
      { step: 8, name: "Anti-Corrosion Crate Packaging", bay: "Station 6", status: "Pending", operator: "Dinesh More", duration: "45m" }
    ],
    bom: [
      { item: "FAG B7009-C Angular Contact Steel Bearings", qty: 4, status: "Issued", source: "WH-CLEAN" },
      { item: "BT40 Standard Drawbar Retention Mechanism", qty: 1, status: "Issued", source: "WH-MAIN" },
      { item: "Forged Alloy Steel 42CrMo4 Bar Ø75mm", qty: 1, status: "Machined", source: "WH-YARD" }
    ]
  },
  {
    id: "WO-2026-0146",
    workOrderNo: "WO-2026-0146",
    spindleSerial: "GPS-2026-0840",
    spindleModel: "GPS-HF-60K",
    customer: "Linamar India Pvt Ltd",
    priority: "Critical",
    currentStage: "Grinding",
    progress: 55,
    shopBay: "Station 2 — Studer S33 CNC Grinding Cell",
    assignedOperator: "Suresh Sawant (Sr. Grinder)",
    dueDate: "2026-03-08",
    plannedStartDate: "2026-02-10",
    status: "In Progress",
    specifications: {
      toolTaper: "HSK-E25",
      maxSpeed: "60,000 RPM",
      ratedPower: "5.5 kW",
      targetRunout: "<0.5 µm",
      balanceGrade: "ISO 1940 G0.2"
    },
    operations: [
      { step: 1, name: "Titanium Alloy Bar Blanking", bay: "Station 1", status: "Completed", operator: "Rahul Patil", duration: "35m" },
      { step: 2, name: "Precision CNC Lathe Turning", bay: "Station 1", status: "Completed", operator: "Rahul Patil", duration: "130m" },
      { step: 3, name: "Studer S33 Ultra-Precision Finish Grinding", bay: "Station 2", status: "In Progress", operator: "Suresh Sawant", duration: "160m" },
      { step: 4, name: "Class 1000 Cleanroom Bearing Assembly", bay: "Station 3", status: "Pending", operator: "Vikram Shinde", duration: "180m" },
      { step: 5, name: "Micro Balancing G0.2", bay: "Station 4", status: "Pending", operator: "Milind Joshi", duration: "90m" },
      { step: 6, name: "High Frequency 60k Run-in Test", bay: "Station 5", status: "Pending", operator: "Rahul Patil", duration: "240m" },
      { step: 7, name: "Sub-Micron Runout Verification", bay: "Station 6", status: "Pending", operator: "Milind Joshi", duration: "60m" },
      { step: 8, name: "Nitrogen Purge Packaging", bay: "Station 6", status: "Pending", operator: "Dinesh More", duration: "45m" }
    ],
    bom: [
      { item: "Super-Precision Hybrid Ceramic Bearing Set", qty: 2, status: "Allocated", source: "WH-CLEAN" },
      { item: "High-Frequency Internal Stator 60k RPM", qty: 1, status: "Allocated", source: "WH-MAIN" }
    ]
  },
  {
    id: "WO-2026-0149",
    workOrderNo: "WO-2026-0149",
    spindleSerial: "GPS-2026-0843",
    spindleModel: "GPS-BT50-10K",
    customer: "Kirloskar Oil Engines Ltd",
    priority: "High",
    currentStage: "Machining",
    progress: 40,
    shopBay: "Station 1 — CNC Heavy Turning & Boring",
    assignedOperator: "Rahul Patil (Master Machinist)",
    dueDate: "2026-03-25",
    plannedStartDate: "2026-02-22",
    status: "In Progress",
    specifications: {
      toolTaper: "BT50",
      maxSpeed: "10,000 RPM",
      ratedPower: "22 kW",
      targetRunout: "<1.2 µm",
      balanceGrade: "ISO 1940 G0.4"
    },
    operations: [
      { step: 1, name: "Raw Alloy Bar Inward Inspection", bay: "Station 1", status: "Completed", operator: "Rahul Patil", duration: "50m" },
      { step: 2, name: "Okuma LB3000 Heavy Rough Turning", bay: "Station 1", status: "In Progress", operator: "Rahul Patil", duration: "140m" },
      { step: 3, name: "Precision Shaft Grinding", bay: "Station 2", status: "Pending", operator: "Suresh Sawant", duration: "150m" },
      { step: 4, name: "Heavy Bearing Pack Fitting", bay: "Station 3", status: "Pending", operator: "Vikram Shinde", duration: "180m" },
      { step: 5, name: "Dual-Plane Dynamic Balancing", bay: "Station 4", status: "Pending", operator: "Milind Joshi", duration: "90m" },
      { step: 6, name: "High Torque Endurance Testing", bay: "Station 5", status: "Pending", operator: "Rahul Patil", duration: "240m" },
      { step: 7, name: "Air Gauge Quality Audit", bay: "Station 6", status: "Pending", operator: "Milind Joshi", duration: "60m" },
      { step: 8, name: "Heavy Palletized Crate Pack", bay: "Station 6", status: "Pending", operator: "Dinesh More", duration: "60m" }
    ],
    bom: [
      { item: "Forged 18CrNiMo7-6 Round Bar Ø110mm", qty: 1, status: "Issued", source: "WH-YARD" },
      { item: "BT50 High Torque Bearing Pack", qty: 1, status: "Allocated", source: "WH-CLEAN" }
    ]
  },
  {
    id: "WO-2026-0150",
    workOrderNo: "WO-2026-0150",
    spindleSerial: "GPS-2026-0844",
    spindleModel: "GPS-HSK-A63-24K",
    customer: "Godrej & Boyce Aerospace",
    priority: "Critical",
    currentStage: "Dispatch",
    progress: 100,
    shopBay: "Station 6 — Final Inspection & Dispatch Packaging",
    assignedOperator: "Dinesh More (Stores Lead)",
    dueDate: "2026-03-02",
    plannedStartDate: "2026-02-05",
    status: "Ready",
    specifications: {
      toolTaper: "HSK-A63",
      maxSpeed: "24,000 RPM",
      ratedPower: "15 kW",
      targetRunout: "<0.8 µm",
      balanceGrade: "ISO 1940 G0.28"
    },
    operations: [
      { step: 1, name: "Material Bar Inspection", bay: "Station 1", status: "Completed", operator: "Rahul Patil", duration: "45m" },
      { step: 2, name: "Shaft Turning & Boring", bay: "Station 1", status: "Completed", operator: "Rahul Patil", duration: "120m" },
      { step: 3, name: "Studer Taper Grinding", bay: "Station 2", status: "Completed", operator: "Suresh Sawant", duration: "150m" },
      { step: 4, name: "Cleanroom Assembly", bay: "Station 3", status: "Completed", operator: "Vikram Shinde", duration: "180m" },
      { step: 5, name: "Dynamic Balancing ISO G0.28", bay: "Station 4", status: "Completed", operator: "Milind Joshi", duration: "90m" },
      { step: 6, name: "4h Dynamic Run-in", bay: "Station 5", status: "Completed", operator: "Rahul Patil", duration: "240m" },
      { step: 7, name: "Air Gauge Metrology Sign-off", bay: "Station 6", status: "Completed", operator: "Milind Joshi", duration: "60m" },
      { step: 8, name: "Final Crated Packaging", bay: "Station 6", status: "Completed", operator: "Dinesh More", duration: "60m" }
    ],
    bom: [
      { item: "FAG Ceramic Hybrid HC7008 Bearings", qty: 4, status: "Fitted", source: "WH-CLEAN" },
      { item: "OTT-Jakob HSK-A63 Clamping Gripper", qty: 1, status: "Fitted", source: "WH-MAIN" }
    ]
  },
  {
    id: "WO-2026-104",
    workOrderNo: "WO-2026-104",
    spindleSerial: "GPS-2026-0842",
    spindleModel: "GPS-HSK-A63-24K",
    customer: "Tata Advanced Systems Ltd",
    priority: "High",
    currentStage: "Assembly",
    progress: 80,
    shopBay: "Station 3 — ISO Class 6 Cleanroom Assembly",
    assignedOperator: "Vikram Shinde (Cleanroom Lead)",
    dueDate: "2026-03-18",
    plannedStartDate: "2026-02-15",
    status: "In Progress",
    specifications: {
      toolTaper: "HSK-A63",
      maxSpeed: "24,000 RPM",
      ratedPower: "15 kW",
      targetRunout: "<0.8 µm",
      balanceGrade: "ISO 1940 G0.4"
    },
    operations: [
      { step: 1, name: "Shaft Preparation", bay: "Station 1", status: "Completed", operator: "Rahul Patil", duration: "60m" },
      { step: 2, name: "Bearing Pack Pressing", bay: "Station 3", status: "Completed", operator: "Vikram Shinde", duration: "120m" },
      { step: 3, name: "Preload Spring Tensioning", bay: "Station 3", status: "In Progress", operator: "Vikram Shinde", duration: "90m" }
    ],
    bom: [
      { item: "FAG Hybrid Ceramic Bearing Pack", qty: 4, status: "Issued", source: "WH-CLEAN" }
    ]
  }
];

// Production bays & equipment
export const SHOP_BAYS = [
  {
    id: "bay-1",
    name: "Station 1 — CNC Heavy Turning & Boring",
    machine: "Doosan Puma 2600Y / Okuma LB3000 Lathe",
    cleanliness: "Standard Machine Shop",
    status: "Operating",
    utilization: 88,
    activeOrder: "WO-2026-0149",
    activeOperator: "Rahul Patil (Master Machinist)",
    tolerance: "±1.5 µm"
  },
  {
    id: "bay-2",
    name: "Station 2 — Studer CNC Grinding Cell",
    machine: "Studer S33 CNC Cylindrical Grinder",
    cleanliness: "Temperature Controlled (20±0.5°C)",
    status: "Operating",
    utilization: 94,
    activeOrder: "WO-2026-0146",
    activeOperator: "Suresh Sawant (Sr. Grinder)",
    tolerance: "±0.4 µm"
  },
  {
    id: "bay-3",
    name: "Station 3 — ISO Class 6 Cleanroom Assembly",
    machine: "Class 1000 Laminar Flow Bench & Hydraulic Press",
    cleanliness: "ISO Class 6 (Class 1000)",
    status: "Operating",
    utilization: 82,
    activeOrder: "WO-2026-104",
    activeOperator: "Vikram Shinde (Cleanroom Lead)",
    tolerance: "±0.2 µm"
  },
  {
    id: "bay-4",
    name: "Station 4 — Schenck Dynamic Balancing Rig",
    machine: "Schenck SmartBalancing Rig (Dual Plane G0.4)",
    cleanliness: "Vibration Isolated Inertial Foundation",
    status: "Operating",
    utilization: 76,
    activeOrder: "SR-2026-042",
    activeOperator: "Milind Joshi (Lead QA)",
    tolerance: "ISO 1940 G0.4"
  },
  {
    id: "bay-5",
    name: "Station 5 — 4-Hour Dynamic Run-in & Thermal Stand",
    machine: "High-Speed Automated Test Stand TS-24K",
    cleanliness: "Acoustic & Safety Containment Cell",
    status: "Operating",
    utilization: 91,
    activeOrder: "WO-2026-0148",
    activeOperator: "Rahul Patil (Plant Head)",
    tolerance: "Vibration <0.4 mm/s RMS"
  },
  {
    id: "bay-6",
    name: "Station 6 — Precision Air Gauge Metrology Lab",
    machine: "Mahr Federal Air Metrology Probe & CMM",
    cleanliness: "ISO Class 7 Clean Metrology Lab (20.0°C)",
    status: "Operating",
    utilization: 85,
    activeOrder: "WO-2026-0147",
    activeOperator: "Milind Joshi (Quality Assurance Lead)",
    tolerance: "±0.1 µm"
  }
];

// Spindle Service & RMA Overhaul Pipeline
export const SERVICE_JOBS = [
  {
    id: "SR-2026-042",
    sr_number: "SR-2026-042",
    spindleSerial: "GPS-2025-0721",
    spindleModel: "GPS-HSK-A63-24K",
    customer: "Kirloskar Oil Engines Ltd",
    complaint: "High vibration (>4.8 mm/s) & chatter marks during cylinder head boring at 16k RPM. Coolant ingress suspected.",
    inwardDate: "2026-02-21",
    targetDate: "2026-03-02",
    currentStage: "Dynamic Balancing",
    status: "In Progress",
    priority: "Critical",
    technician: "Milind Joshi",
    taperInitial: 0.0058,
    taperFinal: 0.0008,
    cost: 218000,
    notes: "Bearing raceway spalled; fitting new FAG HC7008 ceramic bearings."
  },
  {
    id: "SR-2026-041",
    sr_number: "SR-2026-041",
    spindleSerial: "GPS-2024-0512",
    spindleModel: "GPS-BT40-15K",
    customer: "Mahindra Heavy Engines Ltd",
    complaint: "Excessive bearing temperature (>78°C) within 15 minutes of startup. Axis servo trip on CNC machine.",
    inwardDate: "2026-02-18",
    targetDate: "2026-02-28",
    currentStage: "Final QC Sign-off",
    status: "Testing",
    priority: "High",
    technician: "Rahul Patil",
    taperInitial: 0.0035,
    taperFinal: 0.0006,
    cost: 145000,
    notes: "QC air gauge check & 4-hour thermal run completed."
  },
  {
    id: "SR-2026-043",
    sr_number: "SR-2026-043",
    spindleSerial: "GPS-2025-0688",
    spindleModel: "GPS-BT50-10K",
    customer: "Bharat Forge Limited",
    complaint: "Crash during heavy crankshaft die-sink milling. Toolholder broke inside spindle taper.",
    inwardDate: "2026-02-24",
    targetDate: "2026-03-05",
    currentStage: "Metrology Diagnostic",
    status: "In Progress",
    priority: "Critical",
    technician: "Suresh Sawant",
    taperInitial: 0.0072,
    taperFinal: null,
    cost: 340000,
    notes: "Internal gripper fingers cracked; nose taper regrind required."
  },
  {
    id: "SR-2026-044",
    sr_number: "SR-2026-044",
    spindleSerial: "GPS-2024-0490",
    spindleModel: "GPS-HF-60K",
    customer: "Godrej & Boyce Aerospace",
    complaint: "Scheduled preventative 3,000-hour overhaul & dynamic rebalancing for titanium turbine blade milling.",
    inwardDate: "2026-02-25",
    targetDate: "2026-03-04",
    currentStage: "Inward Inspection",
    status: "In Progress",
    priority: "Medium",
    technician: "Vikram Shinde",
    taperInitial: 0.0018,
    taperFinal: null,
    cost: 190000,
    notes: "Preventative re-greasing and dynamic balancing to ISO G0.4 target."
  }
];

// Inventory & Warehouse Stock Items
export const INVENTORY_ITEMS = [
  {
    id: "INV-001",
    sku: "FAG-HC7008-EDLR",
    name: "FAG High-Speed Hybrid Ceramic Bearing HC7008-E-T-P4S",
    category: "Precision Bearings",
    availableQty: 48,
    reservedQty: 6,
    minStock: 12,
    unit: "Pairs",
    unitCost: "₹42,500",
    location: "Cleanroom Kitting Store (BIN-CR-01)",
    supplier: "Schaeffler India Limited (FAG Spindle Bearings)",
    status: "In Stock"
  },
  {
    id: "INV-002",
    sku: "OTT-JAKOB-95.600",
    name: "OTT-Jakob Power Drawbar Collet Gripper HSK-A63",
    category: "Tool Clamping",
    availableQty: 18,
    reservedQty: 2,
    minStock: 6,
    unit: "Sets",
    unitCost: "₹34,000",
    location: "Central Stores (RACK-B-04)",
    supplier: "OTT-Jakob Spanntechnik GmbH",
    status: "In Stock"
  },
  {
    id: "INV-003",
    sku: "LENORD-GEL-2444",
    name: "Lenord+Bauer Mini-Coder High-Speed Spindle Encoder",
    category: "Electronics & Sensors",
    availableQty: 12,
    reservedQty: 1,
    minStock: 4,
    unit: "Pcs",
    unitCost: "₹28,500",
    location: "Central Stores (RACK-E-02)",
    supplier: "Lenord+Bauer Precision Encoders",
    status: "In Stock"
  },
  {
    id: "INV-004",
    sku: "MAT-18CR-80",
    name: "18CrNiMo7-6 Forged Alloy Steel Round Bar Ø80mm",
    category: "Raw Alloy Steel",
    availableQty: 32,
    reservedQty: 8,
    minStock: 15,
    unit: "Meters",
    unitCost: "₹6,800",
    location: "Rear Steel Storage Dock (YARD-02)",
    supplier: "Bharat Special Steel Ltd",
    status: "In Stock"
  },
  {
    id: "INV-005",
    sku: "SPR-DISC-34",
    name: "Belleville Disc Springs 34 x 16.3 x 2.0 mm (Drawbar Stack)",
    category: "Tool Clamping",
    availableQty: 140,
    reservedQty: 60,
    minStock: 200,
    unit: "Pcs",
    unitCost: "₹250",
    location: "Central Stores (BIN-SP-12)",
    supplier: "Schaeffler India Limited",
    status: "Low Stock"
  },
  {
    id: "INV-006",
    sku: "KLUBER-ISOFLEX-NBU15",
    name: "Klüber Isoflex NBU 15 High-Speed Spindle Grease (1kg Can)",
    category: "Consumables & Lubricants",
    availableQty: 3,
    reservedQty: 1,
    minStock: 5,
    unit: "Pcs",
    unitCost: "₹18,200",
    location: "Cleanroom Kitting Store (CAB-LUB-01)",
    supplier: "Klüber Lubrication India",
    status: "Low Stock"
  },
  {
    id: "INV-007",
    sku: "FAG-B7009-CTP4S",
    name: "FAG High-Precision Steel Angular Contact Bearing B7009",
    category: "Precision Bearings",
    availableQty: 26,
    reservedQty: 4,
    minStock: 8,
    unit: "Pairs",
    unitCost: "₹24,800",
    location: "Cleanroom Kitting Store (BIN-CR-04)",
    supplier: "Schaeffler India Limited",
    status: "In Stock"
  },
  {
    id: "INV-008",
    sku: "SEAL-VITON-63",
    name: "High-Temperature Viton Rotary Labyrinth Seal Kit HSK-63",
    category: "Seals & Gaskets",
    availableQty: 14,
    reservedQty: 6,
    minStock: 20,
    unit: "Packs",
    unitCost: "₹4,200",
    location: "Central Stores (BIN-SL-03)",
    supplier: "Simrit Freudenberg Seals",
    status: "Low Stock"
  }
];

// Quality Inspections & Metrology Reports
export const QUALITY_INSPECTIONS = [
  {
    id: "QC-2026-0842",
    inspectionNumber: "QC-2026-0842",
    spindleSerial: "GPS-2026-0842",
    workOrder: "WO-2026-0148",
    customer: "Tata Advanced Systems Ltd",
    spindleModel: "GPS-HSK-A63-24K",
    inspector: "Milind Joshi",
    inspectionDate: "2026-03-08",
    overallResult: "Pass",
    approvalStatus: "Approved",
    checkpoints: [
      { parameter: "Nose Taper Dynamic Runout", nominal: 0.0008, toleranceMin: 0.0, toleranceMax: 0.0010, measured: 0.0006, unit: "µm", result: "Pass" },
      { parameter: "Dual-Plane Dynamic Balancing (ISO 1940)", nominal: 0.40, toleranceMin: 0.0, toleranceMax: 0.40, measured: 0.28, unit: "ISO G", result: "Pass" },
      { parameter: "4-Hour Stabilized Thermal Rise", nominal: 20.0, toleranceMin: 0.0, toleranceMax: 25.0, measured: 14.2, unit: "°C", result: "Pass" },
      { parameter: "Drawbar Retention Clamping Force", nominal: 18.0, toleranceMin: 16.5, toleranceMax: 19.5, measured: 18.2, unit: "kN", result: "Pass" },
      { parameter: "Labyrinth Seal Air Purge Back-Pressure", nominal: 2.5, toleranceMin: 2.2, toleranceMax: 2.8, measured: 2.5, unit: "bar", result: "Pass" }
    ]
  },
  {
    id: "QC-2026-0841",
    inspectionNumber: "QC-2026-0841",
    spindleSerial: "GPS-2026-0841",
    workOrder: "WO-2026-0147",
    customer: "Bharat Forge Limited",
    spindleModel: "GPS-BT40-15K",
    inspector: "Milind Joshi",
    inspectionDate: "2026-03-07",
    overallResult: "Pass",
    approvalStatus: "Approved",
    checkpoints: [
      { parameter: "Nose Taper Dynamic Runout", nominal: 0.0010, toleranceMin: 0.0, toleranceMax: 0.0012, measured: 0.0005, unit: "µm", result: "Pass" },
      { parameter: "Dynamic Balancing (ISO 1940)", nominal: 0.40, toleranceMin: 0.0, toleranceMax: 0.40, measured: 0.38, unit: "ISO G", result: "Pass" },
      { parameter: "Thermal Rise @ 15,000 RPM", nominal: 18.0, toleranceMin: 0.0, toleranceMax: 22.0, measured: 12.5, unit: "°C", result: "Pass" },
      { parameter: "Clamping Retention Force", nominal: 11.0, toleranceMin: 10.0, toleranceMax: 13.0, measured: 12.2, unit: "kN", result: "Pass" }
    ]
  }
];

// Commercial Quotations
export const QUOTATIONS = [
  {
    id: "QTN/2026-27/294",
    estimateNo: "QTN/2026-27/294",
    customer: "Tata Advanced Systems Ltd",
    customerAddress: "Aerospace SEZ, Adibatla, Hyderabad, Telangana 501510",
    gstin: "36AAACT2718E1ZQ",
    placeOfSupply: "36-Telangana",
    date: "2026-08-28",
    validUntil: "2026-09-28",
    spindleSerial: "GPS-2026-0842",
    scopeOfWork: "Precision manufacturing and testing of 24k HSK-A63 motorized spindle unit for aerospace airframe machining",
    subtotal: 842000,
    cgst: 75780,
    sgst: 75780,
    totalAmount: 993560,
    status: "Approved",
    items: [
      { id: 1, name: "GPS-HSK-A63-24K Precision Motorized Spindle Unit", hsn: "84669390", qty: 1, unitPrice: 720000, total: 720000 },
      { id: 2, name: "FAG Hybrid Ceramic Precision Bearing Pack Assembly", hsn: "84821010", qty: 1, unitPrice: 85000, total: 85000 },
      { id: 3, name: "Dual-Plane High-Speed Dynamic Balancing & Metrology Certificate", hsn: "998719", qty: 1, unitPrice: 37000, total: 37000 }
    ]
  },
  {
    id: "QT-2026-0184",
    estimateNo: "QT-2026-0184",
    customer: "Bharat Forge Limited",
    customerAddress: "Mundhwa Industrial Area, Pune, Maharashtra 411036",
    gstin: "27AAACB0565F1ZS",
    placeOfSupply: "27-Maharashtra",
    date: "2026-09-01",
    validUntil: "2026-10-01",
    spindleSerial: "GPS-2025-0688",
    scopeOfWork: "Complete teardown, taper re-grinding, bearing rebuild and dynamic balancing for BT50 milling spindle",
    subtotal: 544322,
    cgst: 48989,
    sgst: 48989,
    totalAmount: 642300,
    status: "Ordered",
    items: [
      { id: 1, name: "GPS-BT50 Taper Nose Precision Re-Grinding & Truing", hsn: "998719", qty: 1, unitPrice: 185000, total: 185000 },
      { id: 2, name: "Heavy Quad Angular Contact Bearing Pack Fitting", hsn: "84821010", qty: 1, unitPrice: 240000, total: 240000 },
      { id: 3, name: "OTT-Jakob Drawbar Replacement & Gripper Clamping Service", hsn: "84669390", qty: 1, unitPrice: 119322, total: 119322 }
    ]
  },
  {
    id: "QT-2026-0185",
    estimateNo: "QT-2026-0185",
    customer: "Linamar India Pvt Ltd",
    customerAddress: "Survey No. 332/3, Industrial Area-3, Dewas, MP 455001",
    gstin: "23AACCL5351J1ZM",
    placeOfSupply: "23-Madhya Pradesh",
    date: "2026-09-02",
    validUntil: "2026-10-02",
    spindleSerial: "GPS-2026-0840",
    scopeOfWork: "Manufacture of GPS-HF-60K direct-drive high frequency PCB micro-machining spindle",
    subtotal: 420000,
    cgst: 0,
    sgst: 0,
    igst: 75600,
    totalAmount: 495600,
    status: "Sent",
    items: [
      { id: 1, name: "GPS-HF-60K Ultra High-Frequency Direct Drive Spindle Unit", hsn: "84669390", qty: 1, unitPrice: 420000, total: 420000 }
    ]
  },
  {
    id: "QT-2026-0186",
    estimateNo: "QT-2026-0186",
    customer: "Godrej & Boyce Aerospace",
    customerAddress: "Plant 14, Pirojshanagar, Vikhroli, Mumbai 400079",
    gstin: "27AAACG0561F1Z2",
    placeOfSupply: "27-Maharashtra",
    date: "2026-09-03",
    validUntil: "2026-10-03",
    spindleSerial: "GPS-2024-0490",
    scopeOfWork: "3,000-Hour Scheduled Preventative Overhaul & Dynamic ISO G0.2 Rebalancing",
    subtotal: 190000,
    cgst: 17100,
    sgst: 17100,
    totalAmount: 224200,
    status: "Sent",
    items: [
      { id: 1, name: "Cleanroom Teardown & Ultrasonic Degreasing", hsn: "998719", qty: 1, unitPrice: 45000, total: 45000 },
      { id: 2, name: "Ceramic Micro Bearing Set Replacement & Re-greasing", hsn: "84821010", qty: 1, unitPrice: 115000, total: 115000 },
      { id: 3, name: "Dual-Plane High-Frequency Balancing Audit", hsn: "998719", qty: 1, unitPrice: 30000, total: 30000 }
    ]
  }
];

export const SEED_QUOTATIONS = QUOTATIONS;

// Customers Directory
export const CUSTOMERS = [
  {
    id: "CUST-TATA",
    name: "Tata Advanced Systems Ltd",
    companyName: "Tata Advanced Systems Ltd",
    customerCode: "CUST-TATA",
    address: "Aerospace SEZ, Adibatla, Hyderabad, Telangana 501510",
    billingAddress: "Aerospace SEZ, Adibatla, Hyderabad, Telangana 501510",
    gstin: "36AAACT2718E1ZQ",
    contactPerson: "Naveen Reddy",
    email: "procurement@tataadvanced.com",
    phone: "+91 94401 23456",
    industry: "Aerospace & Defense",
    state: "Telangana"
  },
  {
    id: "CUST-BFORGE",
    name: "Bharat Forge Limited",
    companyName: "Bharat Forge Limited",
    customerCode: "CUST-BFORGE",
    address: "Mundhwa Industrial Area, Pune, Maharashtra 411036",
    billingAddress: "Mundhwa Industrial Area, Pune, Maharashtra 411036",
    gstin: "27AAACB0565F1ZS",
    contactPerson: "Amit Kulkarni",
    email: "spindle.maintenance@bharatforge.com",
    phone: "+91 98221 54321",
    industry: "Automotive OEM & Forging",
    state: "Maharashtra"
  },
  {
    id: "CUST-LINAMAR",
    name: "Linamar India Private Limited",
    companyName: "Linamar India Private Limited",
    customerCode: "CUST-LINAMAR",
    address: "Survey No. 332/3, Industrial Area-3, Dewas, MP 455001",
    billingAddress: "Survey No. 332/3, Industrial Area-3, Dewas, MP 455001",
    gstin: "23AACCL5351J1ZM",
    contactPerson: "Rajesh Verma",
    email: "accounts@linamar.com",
    phone: "+91 72722 88120",
    industry: "Precision Machining & Tooling",
    state: "Madhya Pradesh"
  },
  {
    id: "CUST-KOEL",
    name: "Kirloskar Oil Engines Ltd",
    companyName: "Kirloskar Oil Engines Ltd",
    customerCode: "CUST-KOEL",
    address: "Laxmanrao Kirloskar Road, Khadki, Pune 411003",
    billingAddress: "Laxmanrao Kirloskar Road, Khadki, Pune 411003",
    gstin: "27AAACK1422G1ZZ",
    contactPerson: "Sunil Joshi",
    email: "maintenance@kirloskar.com",
    phone: "+91 20 2581 0341",
    industry: "Heavy Diesel Engines & Powergen",
    state: "Maharashtra"
  },
  {
    id: "CUST-GBA",
    name: "Godrej & Boyce Aerospace",
    companyName: "Godrej & Boyce Aerospace",
    customerCode: "CUST-GBA",
    address: "Plant 14, Pirojshanagar, Vikhroli, Mumbai 400079",
    billingAddress: "Plant 14, Pirojshanagar, Vikhroli, Mumbai 400079",
    gstin: "27AAACG0561F1Z2",
    contactPerson: "Mahesh Narang",
    email: "aerospace.procurement@godrej.com",
    phone: "+91 22 6796 2200",
    industry: "Aerospace Propulsion & Spacecraft",
    state: "Maharashtra"
  },
  {
    id: "CUST-MHE",
    name: "Mahindra Heavy Engines Ltd",
    companyName: "Mahindra Heavy Engines Ltd",
    customerCode: "CUST-MHE",
    address: "Plot A-1, Chakan Industrial Area Phase II, Pune 410501",
    billingAddress: "Plot A-1, Chakan Industrial Area Phase II, Pune 410501",
    gstin: "27AABCM8821M1ZX",
    contactPerson: "Prashant Jagtap",
    email: "jagtap.prashant@mahindra.com",
    phone: "+91 2135 647000",
    industry: "Automotive Engines & Powertrain",
    state: "Maharashtra"
  },
  {
    id: "CUST-PSM",
    name: "PS MAINTENANCE SERVICE",
    companyName: "PS MAINTENANCE SERVICE",
    customerCode: "CUST-PSM",
    address: "Plot 42, MIDC Bhosari, Pune 411026",
    billingAddress: "Plot 42, MIDC Bhosari, Pune 411026",
    gstin: "27AANFP1928K1Z3",
    contactPerson: "Pravin Salunke",
    email: "contact@psmaintenance.in",
    phone: "+91 98902 44100",
    industry: "CNC Machine Maintenance Contractor",
    state: "Maharashtra"
  },
  {
    id: "CUST-TTB",
    name: "T T B TOOLING",
    companyName: "T T B TOOLING",
    customerCode: "CUST-TTB",
    address: "Gat No 182, Chakan-Talegaon Road, Pune 410507",
    billingAddress: "Gat No 182, Chakan-Talegaon Road, Pune 410507",
    gstin: "27AAJFT8820B1Z1",
    contactPerson: "Tanaji Bhosale",
    email: "ttbtooling@rediffmail.com",
    phone: "+91 98224 99120",
    industry: "Precision Cutting Tools & Fixtures",
    state: "Maharashtra"
  }
];

export const SEED_CUSTOMERS = CUSTOMERS;

// Suppliers & Component Vendors
export const SUPPLIERS = [
  {
    id: "SUPP-01",
    name: "Schaeffler India Limited (FAG Spindle Bearings)",
    contact: "Markus Weber (+91 20 6608 4000)",
    contactPerson: "Markus Weber",
    phone: "+91 20 6608 4000",
    email: "orders.precision@schaeffler.com",
    location: "Pune / Herzogenaurach, Germany",
    category: "Precision Bearings",
    rating: "98% (Class A+)",
    leadTime: "12 Days",
    paymentTerms: "Net 30 Days"
  },
  {
    id: "SUPP-02",
    name: "OTT-Jakob Spanntechnik GmbH",
    contact: "Klaus Mueller (+49 8333 9204-0)",
    contactPerson: "Klaus Mueller",
    phone: "+49 8333 9204-0",
    email: "sales@ott-jakob.de",
    location: "Lengwang, Germany",
    category: "Tool Clamping & Power Drawbars",
    rating: "99% (Class A+)",
    leadTime: "18 Days",
    paymentTerms: "Advance Wire"
  },
  {
    id: "SUPP-03",
    name: "Lenord+Bauer Precision Encoders",
    contact: "Hans Schmidt (+49 208 9963-0)",
    contactPerson: "Hans Schmidt",
    phone: "+49 208 9963-0",
    email: "support@lenord.de",
    location: "Oberhausen, Germany",
    category: "Electronics & Sensors",
    rating: "97% (Class A)",
    leadTime: "14 Days",
    paymentTerms: "Net 45 Days"
  },
  {
    id: "SUPP-04",
    name: "Bharat Special Steel Ltd",
    contact: "Rajiv Singhania (+91 20 2712 0044)",
    contactPerson: "Rajiv Singhania",
    phone: "+91 20 2712 0044",
    email: "sales@bharatspecialsteel.com",
    location: "Pimpri-Chinchwad, Pune",
    category: "Raw Alloy Steel",
    rating: "95% (Class A)",
    leadTime: "3 Days",
    paymentTerms: "Net 30 Days"
  },
  {
    id: "SUPP-05",
    name: "Heidenhain India Pvt Ltd",
    contact: "Arun Swaminathan (+91 44 4296 2800)",
    contactPerson: "Arun Swaminathan",
    phone: "+91 44 4296 2800",
    email: "info@heidenhain.in",
    location: "Chennai / Traunreut, Germany",
    category: "Precision Optical Encoders",
    rating: "98% (Class A+)",
    leadTime: "10 Days",
    paymentTerms: "Net 30 Days"
  }
];

// Commercial Invoices & Receivables
export const INVOICES = [
  {
    id: "INV-2026-019",
    invoiceNumber: "INV-2026-019",
    customer: "Tata Advanced Systems Ltd",
    refOrder: "SO-2026-041",
    date: "2026-02-18",
    dueDate: "2026-03-20",
    amount: "₹9,93,560",
    totalAmount: 993560,
    paidAmount: "₹4,96,780",
    balance: "₹4,96,780",
    status: "Pending Payment",
    gstin: "36AAACT2718E1ZQ"
  },
  {
    id: "INV-2026-021",
    invoiceNumber: "INV-2026-021",
    customer: "Bharat Forge Limited",
    refOrder: "SO-2026-045",
    date: "2026-02-14",
    dueDate: "2026-03-16",
    amount: "₹6,42,300",
    totalAmount: 642300,
    paidAmount: "₹6,42,300",
    balance: "₹0",
    status: "Paid",
    gstin: "27AAACB0565F1ZS"
  },
  {
    id: "INV-2026-024",
    invoiceNumber: "INV-2026-024",
    customer: "Linamar India Pvt Ltd",
    refOrder: "SO-2026-038",
    date: "2026-02-10",
    dueDate: "2026-03-12",
    amount: "₹4,95,600",
    totalAmount: 495600,
    paidAmount: "₹4,95,600",
    balance: "₹0",
    status: "Paid",
    gstin: "23AACCL5351J1ZM"
  },
  {
    id: "INV-2026-028",
    invoiceNumber: "INV-2026-028",
    customer: "Godrej & Boyce Aerospace",
    refOrder: "SO-2026-048",
    date: "2026-02-05",
    dueDate: "2026-03-07",
    amount: "₹14,75,000",
    totalAmount: 1475000,
    paidAmount: "₹7,37,500",
    balance: "₹7,37,500",
    status: "Pending Payment",
    gstin: "27AAACG0561F1Z2"
  },
  {
    id: "INV-2026-032",
    invoiceNumber: "INV-2026-032",
    customer: "Mahindra Heavy Engines Ltd",
    refOrder: "SO-2026-052",
    date: "2026-01-28",
    dueDate: "2026-02-27",
    amount: "₹7,80,000",
    totalAmount: 780000,
    paidAmount: "₹0",
    balance: "₹7,80,000",
    status: "Overdue",
    gstin: "27AABCM8821M1ZX"
  },
  {
    id: "INV2026-27/265",
    invoiceNumber: "INV2026-27/265",
    customer: "Tata Advanced Systems Ltd",
    refOrder: "SO-2026-041",
    date: "2026-02-22",
    dueDate: "2026-03-24",
    amount: "₹9,93,560",
    totalAmount: 993560,
    paidAmount: "₹4,96,780",
    balance: "₹4,96,780",
    status: "Pending Payment",
    gstin: "36AAACT2718E1ZQ"
  }
];

export const SEED_INVOICES = INVOICES;

// Purchase Orders
export const PURCHASE_ORDERS = [
  {
    id: "PO-2026-001",
    poNumber: "PO-2026-001",
    supplier: "Schaeffler India Limited (FAG Spindle Bearings)",
    supplierEmail: "orders.precision@schaeffler.com",
    supplierContact: "Markus Weber",
    supplierPhone: "+91 20 6608 4000",
    orderDate: "2026-02-20",
    expectedDate: "2026-03-05",
    totalAmount: "₹4,85,000",
    subtotal: "₹4,11,017",
    status: "Approved",
    items: [
      { item: "FAG HC7008-EDLR Ceramic Hybrid Spindle Bearings", qty: 8, rate: "₹42,500", total: "₹3,40,000" },
      { item: "FAG B7009-CTP4S Angular Contact Precision Bearings", qty: 4, rate: "₹24,800", total: "₹99,200" }
    ]
  },
  {
    id: "PO-2026-002",
    poNumber: "PO-2026-002",
    supplier: "OTT-Jakob Spanntechnik GmbH",
    supplierEmail: "sales@ott-jakob.de",
    supplierContact: "Klaus Mueller",
    supplierPhone: "+49 8333 9204-0",
    orderDate: "2026-02-18",
    expectedDate: "2026-03-10",
    totalAmount: "₹3,20,000",
    subtotal: "₹2,71,186",
    status: "Sent",
    items: [
      { item: "OTT-Jakob Power Drawbar Collet Gripper HSK-A63", qty: 6, rate: "₹34,000", total: "₹2,04,000" },
      { item: "Belleville Disc Spring Pack Assembly", qty: 400, rate: "₹250", total: "₹1,00,000" }
    ]
  },
  {
    id: "PO-2026-003",
    poNumber: "PO-2026-003",
    supplier: "Bharat Special Steel Ltd",
    supplierEmail: "sales@bharatspecialsteel.com",
    supplierContact: "Rajiv Singhania",
    supplierPhone: "+91 20 2712 0044",
    orderDate: "2026-02-24",
    expectedDate: "2026-02-27",
    totalAmount: "₹1,70,000",
    subtotal: "₹1,44,068",
    status: "Received",
    items: [
      { item: "18CrNiMo7-6 Forged Round Bar Ø80mm", qty: 25, rate: "₹6,800", total: "₹1,70,000" }
    ]
  },
  {
    id: "PO-2026-004",
    poNumber: "PO-2026-004",
    supplier: "Lenord+Bauer Precision Encoders",
    supplierEmail: "support@lenord.de",
    supplierContact: "Hans Schmidt",
    supplierPhone: "+49 208 9963-0",
    orderDate: "2026-02-22",
    expectedDate: "2026-03-08",
    totalAmount: "₹2,85,000",
    subtotal: "₹2,41,525",
    status: "Approved",
    items: [
      { item: "Lenord+Bauer Mini-Coder High-Speed Spindle Encoder", qty: 10, rate: "₹28,500", total: "₹2,85,000" }
    ]
  }
];

// Proforma Invoices
export const PROFORMA_INVOICES = [
  {
    id: "PI-2026-0041",
    piNumber: "PI-2026-0041",
    customer: "Tata Advanced Systems Ltd",
    customerFullName: "Tata Advanced Systems Ltd",
    salesOrder: "SO-2026-041",
    date: "2026-02-15",
    validUntil: "2026-03-02",
    subtotal: 842000,
    totalAmount: 993560,
    advanceReceived: 496780,
    status: "Advance Paid",
    paymentTerms: "50% Advance with PI, 50% against Delivery Inspection",
    gstin: "36AAACT2718E1ZQ"
  },
  {
    id: "PI-2026-018",
    piNumber: "PI-2026-018",
    customer: "Tata Advanced Systems Ltd",
    customerFullName: "Tata Advanced Systems Ltd",
    salesOrder: "SO-2026-041",
    date: "2026-02-10",
    validUntil: "2026-02-25",
    subtotal: 842000,
    totalAmount: 993560,
    advanceReceived: 496780,
    status: "Converted to Tax Invoice",
    paymentTerms: "50% Advance with PI, 50% against Delivery Inspection",
    gstin: "36AAACT2718E1ZQ"
  },
  {
    id: "PI-2026-0042",
    piNumber: "PI-2026-0042",
    customer: "Godrej & Boyce Aerospace",
    customerFullName: "Godrej & Boyce Aerospace",
    salesOrder: "SO-2026-048",
    date: "2026-02-18",
    validUntil: "2026-03-05",
    subtotal: 1250000,
    totalAmount: 1475000,
    advanceReceived: 737500,
    status: "Advance Paid",
    paymentTerms: "50% Advance against PI, Balance before Dispatch",
    gstin: "27AAACG0561F1Z2"
  },
  {
    id: "PI-27",
    piNumber: "PI-27",
    customer: "Bharat Forge Limited",
    customerFullName: "Bharat Forge Limited",
    salesOrder: "SO-2026-045",
    date: "2026-02-08",
    validUntil: "2026-02-23",
    subtotal: 544322,
    totalAmount: 642300,
    advanceReceived: 642300,
    status: "Converted to Tax Invoice",
    paymentTerms: "100% Advance Payment",
    gstin: "27AAACB0565F1ZS"
  }
];

export const SEED_PROFORMA_INVOICES = PROFORMA_INVOICES;

// E-Way Bills & Transit Clearances
export const E_WAY_BILLS = [
  {
    id: "2418 9032 1198",
    ewbNumber: "2418 9032 1198",
    invoice: "INV-2026-019",
    customer: "Tata Advanced Systems Ltd",
    customerFullName: "Tata Advanced Systems Ltd",
    customerGstin: "36AAACT2718E1ZQ",
    customerAddress: "Aerospace SEZ, Adibatla, Hyderabad, Telangana 501510",
    vehicle: "MH12AB1234",
    transporter: "VRL Logistics Ltd",
    transporterId: "27AABCV9012T1Z8",
    distance: "540 km",
    validFrom: "2026-02-18 10:00 AM",
    validUntil: "2026-02-24 11:59 PM",
    totalInvoiceValue: 993560,
    status: "Active",
    goods: [
      { product: "GPS-HSK-A63-24K Precision Motorized Spindle Unit", hsn: "84669390", quantity: 1, taxableValue: 842000, totalValue: 993560 }
    ]
  },
  {
    id: "2418 9032 1199",
    ewbNumber: "2418 9032 1199",
    invoice: "INV-2026-028",
    customer: "Godrej & Boyce Aerospace",
    customerFullName: "Godrej & Boyce Aerospace",
    customerGstin: "27AAACG0561F1Z2",
    customerAddress: "Plant 14, Pirojshanagar, Vikhroli, Mumbai 400079",
    vehicle: "MH14GH5678",
    transporter: "Blue Dart Express Ltd",
    transporterId: "27AABCB1234T1Z0",
    distance: "165 km",
    validFrom: "2026-02-20 02:00 PM",
    validUntil: "2026-02-23 11:59 PM",
    totalInvoiceValue: 1475000,
    status: "Active",
    goods: [
      { product: "GPS-HF-60K Ultra High-Speed Aerospace Spindle Unit", hsn: "84669390", quantity: 1, taxableValue: 1250000, totalValue: 1475000 }
    ]
  },
  {
    id: "2418 9032 1200",
    ewbNumber: "2418 9032 1200",
    invoice: "INV-2026-021",
    customer: "Bharat Forge Limited",
    customerFullName: "Bharat Forge Limited",
    customerGstin: "27AAACB0565F1ZS",
    customerAddress: "Mundhwa Industrial Area, Pune, Maharashtra 411036",
    vehicle: "MH12PQ9012",
    transporter: "V-Trans India Ltd",
    transporterId: "27AABCV8811K1Z2",
    distance: "28 km",
    validFrom: "2026-02-14 09:00 AM",
    validUntil: "2026-02-16 11:59 PM",
    totalInvoiceValue: 642300,
    status: "Delivered",
    goods: [
      { product: "GPS-BT40 Spindle Rebuild Unit & Tooling", hsn: "84669390", quantity: 1, taxableValue: 544322, totalValue: 642300 }
    ]
  }
];

// Activity Feed & Logistics Timeline
export const RECENT_ACTIVITY = [
  { id: 1, action: "Final QC Approved", details: "Spindle GPS-2026-0842 passed sub-micron taper runout audit (0.6 µm)", timestamp: "10 mins ago", type: "success" },
  { id: 2, action: "Dynamic Balancing Completed", details: "Spindle GPS-2026-0841 balanced to ISO G0.28 on Schenck rig", timestamp: "35 mins ago", type: "info" },
  { id: 3, action: "Cleanroom Assembly Completed", details: "Ceramic hybrid bearings installed on WO-2026-0147", timestamp: "1 hour ago", type: "info" },
  { id: 4, action: "E-Way Bill Generated", details: "EWB 2418 9032 1198 created for Tata Advanced Systems dispatch", timestamp: "2 hours ago", type: "success" },
  { id: 5, action: "Low Stock Alert Triggered", details: "Belleville disc spring inventory dropped below reorder threshold (140 pcs)", timestamp: "3 hours ago", type: "warning" }
];

export const UPCOMING_DELIVERIES = [
  { id: "DEL-01", order: "WO-2026-0148", client: "Tata Advanced Systems Ltd", model: "GPS-HSK-A63-24K", date: "Tomorrow, 11:00 AM", carrier: "VRL Logistics Ltd", tracking: "LR-2026-88192", status: "Staged" },
  { id: "DEL-02", order: "WO-2026-0150", client: "Godrej & Boyce Aerospace", model: "GPS-HSK-A63-24K", date: "24 Feb, 02:30 PM", carrier: "Blue Dart Express", tracking: "BD-8821903", status: "Packaging" },
  { id: "DEL-03", order: "SR-2026-041", client: "Mahindra Heavy Engines Ltd", model: "GPS-BT40-15K", date: "26 Feb, 10:00 AM", carrier: "DTDC Priority", tracking: "DT-339182", status: "Testing" }
];

// Workforce KPIs & Floor Shift Status
export const WORKFORCE_KPIS = [
  { id: "active_workers", label: "Active Technicians", value: "14", sub: "Shift A (Morning)", isAlert: false },
  { id: "overall_efficiency", label: "Plant Efficiency", value: "94.2%", sub: "+2.8% vs last week", isAlert: false },
  { id: "stations_utilized", label: "Stations Operating", value: "6/6", sub: "100% active", isAlert: false },
  { id: "delayed_ops", label: "Delayed Ops", value: "1", sub: "Station 3 backlog", isAlert: true },
];

export const WORKFORCE_STAFF = [
  {
    id: "GPS-EMP-101",
    name: "Rahul Patil",
    role: "Plant Head & Master Machinist",
    department: "Production",
    shift: "Shift A",
    status: "Working",
    avatar: "RP",
    hoursLogged: "6h 45m",
    currentStation: "Station 1 — CNC Heavy Turning",
    efficiency: "96%",
    skills: ["Okuma CNC Lathe", "Center Boring", "Shaft Roughing"]
  },
  {
    id: "GPS-EMP-102",
    name: "Milind Joshi",
    role: "Quality Assurance Lead",
    department: "Quality",
    shift: "Shift A",
    status: "Working",
    avatar: "MJ",
    hoursLogged: "7h 10m",
    currentStation: "Station 6 — Precision Metrology Lab",
    efficiency: "98%",
    skills: ["Air Gauging", "ISO 1940 Balancing", "Sub-micron Metrology"]
  },
  {
    id: "GPS-EMP-103",
    name: "Suresh Sawant",
    role: "Sr. Precision Grinder",
    department: "Production",
    shift: "Shift A",
    status: "Working",
    avatar: "SS",
    hoursLogged: "6h 30m",
    currentStation: "Station 2 — Studer CNC Grinding Cell",
    efficiency: "95%",
    skills: ["Studer S33", "Taper Grinding", "Cylindrical Grinding"]
  },
  {
    id: "GPS-EMP-104",
    name: "Vikram Shinde",
    role: "Cleanroom Assembly Lead",
    department: "Assembly",
    shift: "Shift A",
    status: "Working",
    avatar: "VS",
    hoursLogged: "6h 50m",
    currentStation: "Station 3 — ISO Class 6 Cleanroom",
    efficiency: "94%",
    skills: ["Ceramic Hybrid Bearings", "Cleanroom Class 1000", "Preload Setting"]
  },
  {
    id: "GPS-EMP-105",
    name: "Dinesh More",
    role: "Stores & Logistics Lead",
    department: "Stores",
    shift: "Shift A",
    status: "Available",
    avatar: "DM",
    hoursLogged: "5h 45m",
    currentStation: "Central Stores & Dispatch Yard",
    efficiency: "92%",
    skills: ["Warehouse ERP", "FIFO Kitting", "E-Way Bill Compliance"]
  },
  {
    id: "GPS-EMP-106",
    name: "Shreyas Nair",
    role: "Commercial Desk Lead",
    department: "Commercial",
    shift: "Shift A",
    status: "Available",
    avatar: "SN",
    hoursLogged: "7h 00m",
    currentStation: "Commercial & Sales Office",
    efficiency: "97%",
    skills: ["Quotation Costing", "Client SLAs", "GST Invoicing"]
  }
];

export const DEPARTMENTS_WORKLOAD = [
  { department: "Production", staffCount: 5, activeTasks: 8, completedToday: 12, hoursLogged: "38h", utilization: 92, status: "Operating" },
  { department: "Assembly", staffCount: 3, activeTasks: 4, completedToday: 6, hoursLogged: "22h", utilization: 86, status: "Operating" },
  { department: "Quality", staffCount: 2, activeTasks: 3, completedToday: 8, hoursLogged: "15h", utilization: 95, status: "Operating" },
  { department: "Testing", staffCount: 2, activeTasks: 3, completedToday: 4, hoursLogged: "16h", utilization: 88, status: "Operating" },
  { department: "Balancing", staffCount: 2, activeTasks: 2, completedToday: 5, hoursLogged: "14h", utilization: 84, status: "Operating" },
  { department: "Service", staffCount: 3, activeTasks: 5, completedToday: 3, hoursLogged: "24h", utilization: 90, status: "Operating" },
  { department: "Stores", staffCount: 2, activeTasks: 6, completedToday: 14, hoursLogged: "16h", utilization: 78, status: "Available" },
  { department: "Engineering", staffCount: 2, activeTasks: 2, completedToday: 3, hoursLogged: "16h", utilization: 80, status: "Available" }
];

export const BAY_ALLOCATIONS = [
  { id: "bay-1", bayName: "Station 1 — CNC Heavy Turning", staff: "Rahul Patil", workOrder: "WO-2026-0149", status: "Operating", progress: 40 },
  { id: "bay-2", bayName: "Station 2 — Studer CNC Grinding Cell", staff: "Suresh Sawant", workOrder: "WO-2026-0146", status: "Operating", progress: 55 },
  { id: "bay-3", bayName: "Station 3 — ISO Class 6 Cleanroom", staff: "Vikram Shinde", workOrder: "WO-2026-104", status: "Operating", progress: 80 },
  { id: "bay-4", bayName: "Station 4 — Schenck Dynamic Balancing Rig", staff: "Milind Joshi", workOrder: "SR-2026-042", status: "Operating", progress: 75 },
  { id: "bay-5", bayName: "Station 5 — 4-Hour Dynamic Run-in Stand", staff: "Rahul Patil", workOrder: "WO-2026-0148", status: "Operating", progress: 75 },
  { id: "bay-6", bayName: "Station 6 — Precision Metrology Lab", staff: "Milind Joshi", workOrder: "WO-2026-0147", status: "Operating", progress: 92 }
];

export const WORKFORCE_ALERTS = [
  { id: 1, type: "warning", message: "Station 3 cleanroom filter differential pressure check due in 45 mins", time: "15 mins ago" },
  { id: 2, type: "info", message: "Shift A handover scheduled at 15:15 in Bay 1 conference console", time: "1 hour ago" },
  { id: 3, type: "success", message: "Milind Joshi completed metrology certification for spindle GPS-2026-0841", time: "2 hours ago" }
];

export const SHIFT_SUMMARY = {
  activeOperators: 14,
  wipSpindles: 18,
  qcSignoffsPending: 4,
  stationsOperational: "6/6",
  supervisor: "Rahul Patil (Plant Head & Operations)"
};
