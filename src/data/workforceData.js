// GPS Spindle ERP — Production Workforce & Shop Floor Operations Seed Data

export const INITIAL_WORKFORCE_KPIS = [
  { id: "total_employees", label: "Total Employees", value: "18", trend: "Full operational roster", isUp: true, icon: "Users" },
  { id: "working_now", label: "Working Now", value: "14", trend: "Shift A active", isUp: true, icon: "Cpu" },
  { id: "on_break", label: "On Break", value: "2", trend: "Scheduled tea break", isUp: true, icon: "Clock" },
  { id: "available", label: "Available", value: "2", trend: "Standby for Station 4", isUp: true, icon: "CheckCircle2" },
  { id: "tasks_today", label: "Tasks Today", value: "28", trend: "Across 6 stations", isUp: true, icon: "CheckSquare" },
  { id: "completed_today", label: "Completed Today", value: "19", trend: "68% completion rate", isUp: true, icon: "CheckCircle2" },
  { id: "total_work_hours", label: "Total Work Hours", value: "86h 30m", trend: "6.2h avg per technician", isUp: true, icon: "Clock" },
  { id: "overdue_tasks", label: "Overdue Tasks", value: "1", trend: "Station 3 preload check", alert: true, isUp: false, icon: "AlertTriangle" }
];

export const INITIAL_WORKFORCE_STAFF = [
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
    skills: ["Okuma CNC Lathe", "Shaft Boring", "Rough Machining", "Six Sigma Black Belt"],
    activeTask: "Rough CNC Shaft Turning for WO-2026-0149 (Kirloskar BT50)",
    workOrder: "WO-2026-0149"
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
    skills: ["Air Gauging", "ISO 1940 Balancing", "Mahr Dimensionair", "Zeiss CMM"],
    activeTask: "Final Metrology & Runout Certification for WO-2026-0147 (Bharat Forge)",
    workOrder: "WO-2026-0147"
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
    skills: ["Studer S33", "Sub-Micron Taper Grinding", "Journal Lapping"],
    activeTask: "Finish grinding spindle shaft nose for WO-2026-0146 (Linamar 60k)",
    workOrder: "WO-2026-0146"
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
    skills: ["Ceramic Hybrid Bearings", "Cleanroom Class 1000", "Preload Setting", "Air-Oil Sealing"],
    activeTask: "Bearing pack preloading and seating for WO-2026-104 (Tata HSK-A63)",
    workOrder: "WO-2026-104"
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
    skills: ["Warehouse ERP", "FIFO Kitting", "E-Way Bill Compliance", "Hardwood Crating"],
    activeTask: "Staging export crating for WO-2026-0150 (Godrej Aerospace)",
    workOrder: "WO-2026-0150"
  },
  {
    id: "GPS-EMP-106",
    name: "Shreyas Nair",
    role: "Commercial & Sales Lead",
    department: "Commercial",
    shift: "Shift A",
    status: "Available",
    avatar: "SN",
    hoursLogged: "7h 00m",
    currentStation: "Commercial & Sales Office",
    efficiency: "97%",
    skills: ["Quotation Costing", "Client SLAs", "GST Invoicing", "Proforma Management"],
    activeTask: "Drafting quotation QTN/2026-27/294 followup with TASL Procurement",
    workOrder: "SO-2026-041"
  },
  {
    id: "GPS-EMP-107",
    name: "Sachin Gaikwad",
    role: "Spindle Service Technician",
    department: "Service",
    shift: "Shift A",
    status: "Working",
    avatar: "SG",
    hoursLogged: "6h 15m",
    currentStation: "Bay 4 — Teardown & Inspection",
    efficiency: "93%",
    skills: ["RMA Teardown", "Bearing Failure Root-Cause", "Shaft Straightening"],
    activeTask: "Teardown diagnostics on SR-2026-043 (Bharat Forge Crash Rebuild)",
    workOrder: "SR-2026-043"
  },
  {
    id: "GPS-EMP-108",
    name: "Pooja Deshmukh",
    role: "Quality Metrology Auditor",
    department: "Quality",
    shift: "Shift A",
    status: "Working",
    avatar: "PD",
    hoursLogged: "6h 40m",
    currentStation: "Station 6 — Precision Metrology Lab",
    efficiency: "96%",
    skills: ["Air Gauging", "Surface Finish Ra", "CMM Coordinate Metrology"],
    activeTask: "Verifying taper runout and air-gap backpressure on GPS-2026-0842",
    workOrder: "WO-2026-0148"
  }
];

export const INITIAL_WORK_LOGS = [
  {
    id: "WL-2026-1001",
    employeeId: "GPS-EMP-101",
    employeeName: "Rahul Patil",
    workOrder: "WO-2026-0148",
    spindle: "GPS-2026-0842",
    bay: "Station 1 — CNC Heavy Turning",
    task: "Rough CNC Shaft Turning and Center Boring",
    date: "2026-03-08",
    period: "Shift A (07:30 - 10:00)",
    duration: "2h 30m",
    progress: 75,
    status: "Completed",
    remarks: "Passes initial concentricity checks, ready for Studer grinding pass."
  },
  {
    id: "WL-2026-1002",
    employeeId: "GPS-EMP-103",
    employeeName: "Suresh Sawant",
    workOrder: "WO-2026-0148",
    spindle: "GPS-2026-0842",
    bay: "Station 2 — Studer CNC Grinding Cell",
    task: "Precision Taper Nose Grinding Finish Pass",
    date: "2026-03-08",
    period: "Shift A (10:30 - 13:30)",
    duration: "3h 00m",
    progress: 80,
    status: "Completed",
    remarks: "Taper runout holding steady at 0.6 microns; Studer S33 wheel dressed."
  },
  {
    id: "WL-2026-1003",
    employeeId: "GPS-EMP-104",
    employeeName: "Vikram Shinde",
    workOrder: "WO-2026-0147",
    spindle: "GPS-2026-0841",
    bay: "Station 3 — ISO Class 6 Cleanroom",
    task: "Ceramic Hybrid Bearing Pair Installation",
    date: "2026-03-08",
    period: "Shift A (08:00 - 10:00)",
    duration: "2h 00m",
    progress: 85,
    status: "Completed",
    remarks: "Bearing preload adjusted to 1.2 kN spec in Class 1000 cleanroom."
  },
  {
    id: "WL-2026-1004",
    employeeId: "GPS-EMP-102",
    employeeName: "Milind Joshi",
    workOrder: "WO-2026-0147",
    spindle: "GPS-2026-0841",
    bay: "Station 4 — Schenck Dynamic Balancing Rig",
    task: "Dual-Plane High-Speed Dynamic Balancing",
    date: "2026-03-08",
    period: "Shift A (11:00 - 12:30)",
    duration: "1h 30m",
    progress: 92,
    status: "Completed",
    remarks: "Residual unbalance reduced to 0.28 g·mm (Exceeds ISO 1940 G0.4 standard)."
  },
  {
    id: "WL-2026-1005",
    employeeId: "GPS-EMP-101",
    employeeName: "Rahul Patil",
    workOrder: "WO-2026-0148",
    spindle: "GPS-2026-0842",
    bay: "Station 5 — 4-Hour Dynamic Run-in Stand",
    task: "4-Hour High-Speed Thermal Stabilization Run",
    date: "2026-03-08",
    period: "Shift A (13:00 - Ongoing)",
    duration: "2h 15m",
    progress: 60,
    status: "In Progress",
    remarks: "Front bearing temp stabilized at 23.8°C; vibration velocity 0.42 mm/s."
  }
];

export const INITIAL_ACTIVITY_FEED = [
  { id: 1, user: "Milind Joshi", action: "Signed off QC metrology certificate for WO-2026-0147", time: "15 mins ago", type: "success" },
  { id: 2, user: "Rahul Patil", action: "Initiated 4-hour thermal run-in test on spindle GPS-2026-0842", time: "45 mins ago", type: "info" },
  { id: 3, user: "Suresh Sawant", action: "Completed finish grinding pass on Station 2 (Studer S33)", time: "1 hour ago", type: "info" },
  { id: 4, user: "Vikram Shinde", action: "Installed FAG ceramic hybrid bearings on WO-2026-104", time: "2 hours ago", type: "info" },
  { id: 5, user: "Dinesh More", action: "Received raw material shipment of 18CrNiMo7-6 forging bars", time: "3 hours ago", type: "success" }
];

export const INITIAL_DEPARTMENTS_WORKLOAD = [
  { department: "Production", staffCount: 5, activeTasks: 8, completedToday: 12, hoursLogged: "38h", utilization: 92, status: "Operating" },
  { department: "Assembly", staffCount: 3, activeTasks: 4, completedToday: 6, hoursLogged: "22h", utilization: 86, status: "Operating" },
  { department: "Quality", staffCount: 2, activeTasks: 3, completedToday: 8, hoursLogged: "15h", utilization: 95, status: "Operating" },
  { department: "Testing", staffCount: 2, activeTasks: 3, completedToday: 4, hoursLogged: "16h", utilization: 88, status: "Operating" },
  { department: "Balancing", staffCount: 2, activeTasks: 2, completedToday: 5, hoursLogged: "14h", utilization: 84, status: "Operating" },
  { department: "Service", staffCount: 3, activeTasks: 5, completedToday: 3, hoursLogged: "24h", utilization: 90, status: "Operating" },
  { department: "Stores", staffCount: 2, activeTasks: 6, completedToday: 14, hoursLogged: "16h", utilization: 78, status: "Available" },
  { department: "Engineering", staffCount: 2, activeTasks: 2, completedToday: 3, hoursLogged: "16h", utilization: 80, status: "Available" }
];

export const INITIAL_BAY_ALLOCATIONS = [
  { id: "bay-1", bayName: "Station 1 — CNC Heavy Turning", staff: "Rahul Patil", workOrder: "WO-2026-0149", status: "Operating", progress: 40 },
  { id: "bay-2", bayName: "Station 2 — Studer CNC Grinding Cell", staff: "Suresh Sawant", workOrder: "WO-2026-0146", status: "Operating", progress: 55 },
  { id: "bay-3", bayName: "Station 3 — ISO Class 6 Cleanroom", staff: "Vikram Shinde", workOrder: "WO-2026-104", status: "Operating", progress: 80 },
  { id: "bay-4", bayName: "Station 4 — Schenck Dynamic Balancing Rig", staff: "Milind Joshi", workOrder: "SR-2026-042", status: "Operating", progress: 75 },
  { id: "bay-5", bayName: "Station 5 — 4-Hour Dynamic Run-in Stand", staff: "Rahul Patil", workOrder: "WO-2026-0148", status: "Operating", progress: 75 },
  { id: "bay-6", bayName: "Station 6 — Precision Metrology Lab", staff: "Milind Joshi", workOrder: "WO-2026-0147", status: "Operating", progress: 92 }
];

export const INITIAL_WORKFORCE_ALERTS = [
  { id: 1, type: "warning", message: "Station 3 cleanroom filter differential pressure check due in 45 mins", time: "15 mins ago" },
  { id: 2, type: "info", message: "Shift A handover scheduled at 15:15 in Bay 1 conference console", time: "1 hour ago" },
  { id: 3, type: "success", message: "Milind Joshi completed metrology certification for spindle GPS-2026-0841", time: "2 hours ago" }
];

export const INITIAL_SHIFT_SUMMARY = {
  shiftName: "Shift A (Morning)",
  timing: "07:00 AM - 03:30 PM",
  staffScheduled: 18,
  staffPresent: 18,
  staffWorking: 14,
  staffOnBreak: 2,
  staffAvailable: 2,
  completedTasks: 19,
  tasksInProgress: 9,
  hoursLogged: "86h 30m",
  overtimeHours: "2h 15m",
  delayedTasks: 1,
  progressPercentage: 88,
  supervisor: "Rahul Patil (Plant Head & Operations)",
  openTasks: 9
};
