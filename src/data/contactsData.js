// GPS Spindle ERP — Master Contacts & Systematic CC Email Directory

export const INTERNAL_GPS_CCS = [
  { id: 'billing', label: 'Accounts & Invoicing', email: 'billing@gpsspindle.com', role: 'Finance & Tax Invoices' },
  { id: 'sales_west', label: 'Western Sales Desk', email: 'sales.west@gpsspindle.com', role: 'Quotation Follow-ups' },
  { id: 'sales_head', label: 'Commercial Head', email: 'sales.head@gpsspindle.com', role: 'High-Value Approvals' },
  { id: 'dispatch', label: 'Logistics & Dispatch', email: 'dispatch@gpsspindle.com', role: 'E-Way Bill & Truck LR' },
  { id: 'quality', label: 'Quality & Testing', email: 'quality@gpsspindle.com', role: 'Test Certificates & QAP' },
  { id: 'service', label: 'Service & Spindle Overhaul', email: 'service@gpsspindle.com', role: 'RMA Teardown Reports' }
];

export const PRESET_EMAIL_GROUPS = [
  { id: 'quotation', label: 'Quotation & Commercial Proposals', icon: 'ShoppingBag', desc: 'Pre-fills Procurement Head, Plant Maintenance & Sales Desk' },
  { id: 'invoice', label: 'Tax Invoices & Proforma Invoices', icon: 'FileText', desc: 'Pre-fills Accounts Payable, Commercial Manager & GPS Billing' },
  { id: 'dispatch', label: 'Dispatch & E-Way Bill Intimations', icon: 'Truck', desc: 'Pre-fills Inward Stores, Security Gate, Transport & GPS Dispatch' },
  { id: 'service', label: 'Spindle Service & Overhaul Reports', icon: 'Wrench', desc: 'Pre-fills Maintenance Head, Toolroom & GPS Service Lead' },
  { id: 'quality', label: 'Quality Inspection & Balancing Reports', icon: 'ShieldCheck', desc: 'Pre-fills QC Inward, Metrology Lab & GPS QA' }
];

export const MASTER_CONTACTS = [
  {
    companyId: "CUST-TATA",
    companyName: "Tata Advanced Systems Ltd",
    category: "Customer",
    gstin: "36AAACT2718E1ZQ",
    address: "Aerospace SEZ, Adibatla, Hyderabad, Telangana 501510",
    primaryContact: {
      name: "Naveen Reddy",
      email: "naveen.reddy@tataadvanced.com",
      phone: "+91 94401 23456",
      designation: "Head of Procurement",
      department: "Procurement"
    },
    secondaryContact: {
      name: "K. Venkat",
      email: "k.venkat@tataadvanced.com",
      phone: "+91 94401 23457",
      designation: "Finance Accounts Lead",
      department: "Accounts & Finance"
    },
    defaultCcList: ["procurement@tataadvanced.com", "billing@gpsspindle.com"]
  },
  {
    companyId: "CUST-BFORGE",
    companyName: "Bharat Forge Limited",
    category: "Customer",
    gstin: "27AAACB0565F1ZS",
    address: "Mundhwa Industrial Area, Pune, Maharashtra 411036",
    primaryContact: {
      name: "Amit Kulkarni",
      email: "amit.kulkarni@bharatforge.com",
      phone: "+91 98221 54321",
      designation: "Sr. Manager Spindle Cell",
      department: "Plant Maintenance"
    },
    secondaryContact: {
      name: "Sunil Kadam",
      email: "sunil.kadam@bharatforge.com",
      phone: "+91 98221 54322",
      designation: "Procurement Head",
      department: "Sourcing & Commercial"
    },
    defaultCcList: ["spindle.maintenance@bharatforge.com", "finance@bharatforge.com"]
  },
  {
    companyId: "CUST-LINAMAR",
    companyName: "Linamar India Private Limited",
    category: "Customer",
    gstin: "23AACCL5351J1ZM",
    address: "Survey No. 332/3, Industrial Area-3, Dewas, MP 455001",
    primaryContact: {
      name: "Rajesh Verma",
      email: "rajesh.verma@linamar.com",
      phone: "+91 72722 88120",
      designation: "Plant Maintenance Lead",
      department: "Machining Division"
    },
    secondaryContact: {
      name: "Vikas Sharma",
      email: "accounts@linamar.com",
      phone: "+91 72722 88125",
      designation: "Commercial Manager",
      department: "Accounts Payable"
    },
    defaultCcList: ["purchase@linamar.com", "billing@gpsspindle.com"]
  },
  {
    companyId: "CUST-KOEL",
    companyName: "Kirloskar Oil Engines Ltd",
    category: "Customer",
    gstin: "27AAACK1422G1ZZ",
    address: "Laxmanrao Kirloskar Road, Khadki, Pune 411003",
    primaryContact: {
      name: "Sunil Joshi",
      email: "sunil.joshi@kirloskar.com",
      phone: "+91 20 2581 0341",
      designation: "Head of Tooling & Maintenance",
      department: "Heavy Engineering"
    },
    secondaryContact: {
      name: "Pradeep Deshpande",
      email: "maintenance@kirloskar.com",
      phone: "+91 20 2581 0350",
      designation: "Procurement Officer",
      department: "Commercial"
    },
    defaultCcList: ["maintenance@kirloskar.com", "billing@gpsspindle.com"]
  },
  {
    companyId: "CUST-GBA",
    companyName: "Godrej & Boyce Aerospace",
    category: "Customer",
    gstin: "27AAACG0561F1Z2",
    address: "Plant 14, Pirojshanagar, Vikhroli, Mumbai 400079",
    primaryContact: {
      name: "Mahesh Narang",
      email: "mahesh.narang@godrej.com",
      phone: "+91 22 6796 2200",
      designation: "Aerospace Sourcing Manager",
      department: "Propulsion Division"
    },
    secondaryContact: {
      name: "Anita Saxena",
      email: "aerospace.procurement@godrej.com",
      phone: "+91 22 6796 2210",
      designation: "Lead Quality Auditor",
      department: "QA Metrology"
    },
    defaultCcList: ["aerospace.procurement@godrej.com", "quality@gpsspindle.com"]
  },
  {
    companyId: "CUST-MHE",
    companyName: "Mahindra Heavy Engines Ltd",
    category: "Customer",
    gstin: "27AABCM8821M1ZX",
    address: "Plot A-1, Chakan Industrial Area Phase II, Pune 410501",
    primaryContact: {
      name: "Prashant Jagtap",
      email: "jagtap.prashant@mahindra.com",
      phone: "+91 2135 647000",
      designation: "Head of Engine Machining Line",
      department: "Production"
    },
    secondaryContact: {
      name: "Gaurav Shinde",
      email: "accounts@mahindra.com",
      phone: "+91 2135 647020",
      designation: "Finance Executive",
      department: "Accounts Payable"
    },
    defaultCcList: ["projects@mahindra.com", "billing@gpsspindle.com"]
  },
  {
    companyId: "SUPP-01",
    companyName: "Schaeffler India Limited (FAG Spindle Bearings)",
    category: "Supplier",
    gstin: "27AAACS1209M1Z5",
    address: "Plot 18, MIDC Industrial Area, Pune / Herzogenaurach, Germany",
    primaryContact: {
      name: "Markus Weber",
      email: "orders.precision@schaeffler.com",
      phone: "+91 20 6608 4000",
      designation: "Precision Spindle Bearing Specialist",
      department: "Industrial Bearings"
    },
    secondaryContact: {
      name: "Anil Khurana",
      email: "anil.khurana@schaeffler.com",
      phone: "+91 20 6608 4022",
      designation: "Technical Sales Engineer",
      department: "Key Accounts"
    },
    defaultCcList: ["orders.precision@schaeffler.com", "purchase@gpsspindle.com"]
  },
  {
    companyId: "SUPP-02",
    companyName: "OTT-Jakob Spanntechnik GmbH",
    category: "Supplier",
    gstin: "DE12821903",
    address: "Industriestrasse 3-7, D-87663 Lengwang, Germany",
    primaryContact: {
      name: "Klaus Mueller",
      email: "sales@ott-jakob.de",
      phone: "+49 8333 9204-0",
      designation: "Head of International Exports",
      department: "Power Drawbar Division"
    },
    secondaryContact: {
      name: "Stefan Meyer",
      email: "service@ott-jakob.de",
      phone: "+49 8333 9204-12",
      designation: "Clamping Systems Engineer",
      department: "Application Engineering"
    },
    defaultCcList: ["sales@ott-jakob.de", "procurement@gpsspindle.com"]
  }
];

export const SEED_MASTER_CONTACTS = MASTER_CONTACTS;
