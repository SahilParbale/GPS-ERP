import React, { useState, useEffect, useMemo, useCallback } from 'react';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import CustomSelect from '../components/common/CustomSelect';
import { proformaInvoiceService, DEFAULT_TTB_PROFORMA } from '../services/database/proformaInvoiceService';
import { salesService } from '../services/database/salesService';
import { invoiceService } from '../services/database/invoiceService';
import { TablePageSkeleton } from '../components/common/Skeleton';
import {
  exportProformaInvoicePdf,
  exportProformaInvoiceRegisterPdf,
  numberToIndianWords
} from '../utils/pdfGenerator';
import UpiQrCode from '../components/common/UpiQrCode';
import { getActiveUpiId } from '../utils/upiQrGenerator';
import {
  Search, Plus, Eye, Printer, FileText, Send,
  Download, Trash2, Edit3, Check, X, Building2,
  User, Phone, MapPin, Mail, Clock, ShoppingCart,
  CheckCircle2, AlertCircle, Calendar, DollarSign,
  ChevronRight, ArrowRight, ShieldCheck, Link2, RefreshCw,
  Maximize2, Minimize2, CheckCircle, XCircle, FileCheck, Loader2, Sparkles, ZoomIn, ZoomOut, ChevronDown,
  ChevronLeft, ChevronUp,
  Info, AlertTriangle
} from 'lucide-react';
import OutlookEmailComposer from '../components/email/OutlookEmailComposer';

const PI_STATUS_OPTIONS = [
  { value: 'Ready to Send', label: 'Ready to Send', color: '#92400e', bg: '#fffbeb', icon: Clock, description: 'Created / Awaiting Dispatch' },
  { value: 'Sent', label: 'Sent', color: '#0369a1', bg: '#f0f9ff', icon: Send, description: 'Sent to Customer' },
  { value: 'Paid', label: 'Paid', color: '#166534', bg: '#f0fdf4', icon: CheckCircle2, description: 'Payment Received' },
  { value: 'Cancelled', label: 'Cancelled', color: '#991b1b', bg: '#fef2f2', icon: XCircle, description: 'Invoice Cancelled' }
];

const PRESET_CUSTOMERS = [
  {
    name: 'Tata Advanced Systems Ltd',
    email: 'procurement@tataadvanced.com',
    contact: 'Naveen Reddy (+91 94401 23456)',
    billingAddress: 'Aerospace SEZ, Adibatla, Hyderabad, Telangana 501510',
    gstin: '36AAACT2718E1ZQ',
    state: '36-Telangana',
    defaultSO: 'PO-TASL-2026-8812'
  },
  {
    name: 'Bharat Forge Limited',
    email: 'spindle.maintenance@bharatforge.com',
    contact: 'Amit Kulkarni (+91 98221 54321)',
    billingAddress: 'Mundhwa Industrial Area, Pune, Maharashtra 411036',
    gstin: '27AAACB0565F1ZS',
    state: '27-Maharashtra',
    defaultSO: 'BFL/CHAKAN/2026/884'
  },
  {
    name: 'Linamar India Private Limited',
    email: 'accounts@linamar.com',
    contact: 'Rajesh Verma (+91 72722 88120)',
    billingAddress: 'Survey No. 332/3, Industrial Area-3, Dewas, MP 455001',
    gstin: '23AACCL5351J1ZM',
    state: '23-Madhya Pradesh',
    defaultSO: 'LIN/DEWAS/2026/192'
  },
  {
    name: 'Kirloskar Oil Engines Ltd',
    email: 'maintenance@kirloskar.com',
    contact: 'Sunil Joshi (+91 20 2581 0341)',
    billingAddress: 'Laxmanrao Kirloskar Road, Khadki, Pune 411003',
    gstin: '27AAACK1422G1ZZ',
    state: '27-Maharashtra',
    defaultSO: 'KOEL/PO/2026/0411'
  },
  {
    name: 'Godrej & Boyce Aerospace',
    email: 'aerospace.procurement@godrej.com',
    contact: 'Mahesh Narang (+91 22 6796 2200)',
    billingAddress: 'Plant 14, Pirojshanagar, Vikhroli, Mumbai 400079',
    gstin: '27AAACG0561F1Z2',
    state: '27-Maharashtra',
    defaultSO: 'GBA/AERO/PO/1192'
  },
  {
    name: 'Mahindra Heavy Engines Ltd',
    email: 'jagtap.prashant@mahindra.com',
    contact: 'Prashant Jagtap (+91 2135 647000)',
    billingAddress: 'Plot A-1, Chakan Industrial Area Phase II, Pune 410501',
    gstin: '27AABCM8821M1ZX',
    state: '27-Maharashtra',
    defaultSO: 'MHE/ENG3/2026/410'
  }
];

export default function ProformaInvoiceScreen({ onNavigate, onNotify }) {
  const [proformaInvoices, setProformaInvoices] = useState([]);
  const [selectedPI, setSelectedPI] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isDocExpanded, setIsDocExpanded] = useState(false);
  const [mobileTab, setMobileTab] = useState('list'); // 'list' | 'preview' for mobile
  const [isMobilePreviewActionsOpen, setIsMobilePreviewActionsOpen] = useState(false);

  // Approved Quotations for conversion selector
  const [approvedQuotations, setApprovedQuotations] = useState([]);
  const [selectedQuoteId, setSelectedQuoteId] = useState('');

  // Modals & Editing
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingPIId, setEditingPIId] = useState(null);
  const [isEmailComposerOpen, setIsEmailComposerOpen] = useState(false);
  const [emailDoc, setEmailDoc] = useState(null);
  const [piToDelete, setPiToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isConvertingToTaxInvoice, setIsConvertingToTaxInvoice] = useState(false);
  const [issuedTaxInvoices, setIssuedTaxInvoices] = useState(new Map());

  const [updatingPIId, setUpdatingPIId] = useState(null);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [sidebarStatusMenuPIId, setSidebarStatusMenuPIId] = useState(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.status-dropdown-container') && !e.target.closest('.sidebar-status-container')) {
        setStatusDropdownOpen(false);
        setSidebarStatusMenuPIId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const previewContainerRef = React.useRef(null);
  const [zoomScale, setZoomScale] = useState(1);

  const handleFitWidth = useCallback(() => {
    if (previewContainerRef.current) {
      const containerWidth = previewContainerRef.current.clientWidth - 48;
      if (containerWidth > 0 && containerWidth < 794) {
        const calculatedScale = Math.max(0.5, Math.min(1, Number((containerWidth / 794).toFixed(2))));
        setZoomScale(calculatedScale);
      } else {
        setZoomScale(1);
      }
    }
  }, []);

  const CLEAN_PI_TEMPLATE = {
    piNumber: '',
    customer: '',
    customerEmail: '',
    customerContact: '',
    billingAddress: '',
    gstin: '',
    placeOfSupply: '27-Maharashtra',
    salesOrder: '',
    piDate: new Date().toISOString().split('T')[0].split('-').reverse().join('-'),
    validUntil: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0].split('-').reverse().join('-'),
    spindleSerial: '',
    challanNo: '',
    challanDate: '',
    scopeOfWork: '',
    paymentTerms: '50% Advance with Proforma, 50% against Dispatch Inspection',
    terms: 'Thanks for doing business with us!',
    quotationId: null,
    items: [
      { id: 1, name: '', hsn: '84669390', qty: 1, unit: '-', unitPrice: 0 }
    ]
  };

  // Form State for Create / Edit PI
  const [formState, setFormState] = useState(CLEAN_PI_TEMPLATE);

  // Load Proforma Invoices & Approved Quotations
  const loadPIs = async (preferredId = null) => {
    setIsLoading(true);
    setError(null);

    // 1. Fetch proformas
    const res = await proformaInvoiceService.getProformaInvoices();
    if (res.error) {
      setError(res.error);
      setIsLoading(false);
      return;
    }
    const data = res.data || [];
    setProformaInvoices(data);

    setSelectedPI(prev => {
      const targetId = preferredId || (prev ? (prev.piNumber || prev.id) : null);
      if (targetId) {
        const match = data.find(p => p.id === targetId || p.piNumber === targetId || p.dbId === targetId);
        if (match) return match;
      }
      return data[0] || null;
    });

    // 2. Fetch approved quotations for conversion dropdown
    try {
      const qRes = await salesService.getQuotations();
      if (qRes && qRes.data) {
        const approved = qRes.data.filter(q => q.status?.toLowerCase() === 'approved');
        setApprovedQuotations(approved);
      }
    } catch (_err) { }

    // 3. Fetch tax invoices to check which PIs already have a Tax Invoice issued
    try {
      const invRes = await invoiceService.getInvoices();
      if (!invRes.error && invRes.data) {
        const taxMap = new Map();
        invRes.data.forEach(inv => {
          if (inv.proformaInvoiceId) {
            taxMap.set(String(inv.proformaInvoiceId), inv);
          }
          if (inv.notes && inv.notes.includes('Issued from Proforma Invoice')) {
            const match = inv.notes.match(/Issued from Proforma Invoice\s+([\w/-]+)/i);
            if (match && match[1]) {
              const matchedRef = match[1].trim();
              taxMap.set(matchedRef, inv);
              if (matchedRef.startsWith('PI-')) {
                taxMap.set(matchedRef.replace('PI-', ''), inv);
              } else {
                taxMap.set(`PI-${matchedRef}`, inv);
              }
            }
          }
        });
        setIssuedTaxInvoices(taxMap);
      }
    } catch (_err) {
      console.warn('Error fetching tax invoices for link check:', _err);
    }

    setIsLoading(false);
  };

  useEffect(() => {
    loadPIs();
  }, []);

  // Helper to check if a Tax Invoice has already been issued for a Proforma Invoice
  const getLinkedTaxInvoice = useCallback((pi) => {
    if (!pi || !issuedTaxInvoices || issuedTaxInvoices.size === 0) return null;
    const candidates = [
      pi.dbId ? String(pi.dbId) : null,
      pi.id ? String(pi.id) : null,
      pi.piNumber ? String(pi.piNumber) : null,
      pi.piNumber ? `PI-${pi.piNumber}` : null,
      (pi.id && !pi.id.startsWith('PI-')) ? `PI-${pi.id}` : null,
      (pi.id && pi.id.startsWith('PI-')) ? pi.id.replace('PI-', '') : null
    ].filter(Boolean);

    for (const key of candidates) {
      if (issuedTaxInvoices.has(key)) {
        return issuedTaxInvoices.get(key);
      }
    }
    return null;
  }, [issuedTaxInvoices]);

  // Form Live Calculations
  const formCalculations = useMemo(() => {
    const subtotal = formState.items.reduce((s, it) => s + ((Number(it.qty) || 0) * (Number(it.unitPrice || it.rate) || 0)), 0);
    const isInterState = formState.placeOfSupply && !formState.placeOfSupply.startsWith('27');
    const taxTotal = Math.round(subtotal * 0.18);
    const cgst = isInterState ? 0 : Math.round(taxTotal / 2);
    const sgst = isInterState ? 0 : Math.round(taxTotal / 2);
    const igst = isInterState ? taxTotal : 0;
    const grandTotal = subtotal + taxTotal;
    const totalQty = formState.items.reduce((s, it) => s + (Number(it.qty) || 0), 0);
    const amountInWords = numberToIndianWords(grandTotal);

    return { subtotal, taxTotal, cgst, sgst, igst, grandTotal, totalQty, amountInWords, isInterState };
  }, [formState.items, formState.placeOfSupply]);

  // Calculate Dashboard KPI Metrics: Total, Ready, Sent, Paid
  const metrics = useMemo(() => {
    const totalCount = proformaInvoices.length;
    const readyPI = proformaInvoices.filter(p => p.status?.toLowerCase() === 'ready to send').length;
    const sentPI = proformaInvoices.filter(p => p.status?.toLowerCase() === 'sent').length;
    const paidPI = proformaInvoices.filter(p => p.status?.toLowerCase() === 'paid' || p.status?.toLowerCase() === 'partially paid').length;
    const totalValue = proformaInvoices.reduce((sum, p) => sum + (Number(p.totalAmount) || 0), 0);

    return { totalCount, readyPI, sentPI, paidPI, totalValue };
  }, [proformaInvoices]);

  // Filtered list for left column
  const filteredPIs = useMemo(() => {
    return proformaInvoices.filter((pi) => {
      // Keep selected PI visible to prevent jumpy UI
      const isCurrentlySelected = selectedPI && (pi.id === selectedPI.id || pi.dbId === selectedPI.dbId);

      const status = pi.status?.toLowerCase() || 'ready to send';
      const filter = statusFilter.toLowerCase();

      const matchesStatus =
        filter === 'all'
          ? true
          : (isCurrentlySelected || status === filter);

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q ||
        (pi.piNumber && pi.piNumber.toLowerCase().includes(q)) ||
        (pi.id && String(pi.id).toLowerCase().includes(q)) ||
        (pi.customer && pi.customer.toLowerCase().includes(q)) ||
        (pi.spindleSerial && pi.spindleSerial.toLowerCase().includes(q)) ||
        (pi.salesOrder && pi.salesOrder.toLowerCase().includes(q));

      return matchesStatus && matchesSearch;
    });
  }, [proformaInvoices, searchQuery, statusFilter]);

  // Open Create Modal & reset form
  const handleOpenCreateModal = () => {
    setEditingPIId(null);
    setSelectedQuoteId('');
    setFormState({
      ...CLEAN_PI_TEMPLATE,
      piNumber: String(proformaInvoices.length + 27)
    });
    setIsCreateModalOpen(true);
  };

  const handleResetForm = () => {
    if (window.confirm("Are you sure you want to clear all form data?")) {
      setFormState({
        ...CLEAN_PI_TEMPLATE,
        piNumber: formState.piNumber
      });
    }
  };

  // Open Edit Modal to modify proforma details
  const handleOpenEdit = (pi) => {
    setEditingPIId(pi.dbId || pi.id);
    setSelectedQuoteId('');
    setFormState({
      piNumber: pi.piNumber || pi.id,
      customer: pi.customer || '',
      customerEmail: pi.customerEmail || '',
      customerContact: pi.contactNo || pi.customerContact || '',
      billingAddress: pi.billingAddress || pi.customerAddress || '',
      gstin: pi.gstin || '',
      placeOfSupply: pi.placeOfSupply || '27-Maharashtra',
      salesOrder: pi.salesOrder || '',
      piDate: pi.date || pi.issueDate || '',
      validUntil: pi.validUntil || '',
      spindleSerial: pi.spindleSerial || '',
      challanNo: pi.challanNo || '',
      challanDate: pi.challanDate || '',
      scopeOfWork: typeof pi.scopeOfWork === 'string' ? pi.scopeOfWork : (Array.isArray(pi.scopeOfWork) ? pi.scopeOfWork.join('\n') : ''),
      paymentTerms: pi.paymentTerms || '50% Advance with Proforma, 50% against Dispatch Inspection',
      terms: pi.terms || 'Thanks for doing business with us!',
      quotationId: pi.quotationId || null,
      items: (pi.items && pi.items.length > 0) ? pi.items.map((it, idx) => ({
        id: it.id || Date.now() + idx,
        name: it.name || it.product || it.desc || '',
        hsn: it.hsn || '',
        qty: Number(it.qty) || 1,
        unit: it.unit || '-',
        unitPrice: Number(it.unitPrice || it.rate) || 0
      })) : [
        { id: 1, name: 'Spindle Inspection & Reconditioning', hsn: '84669390', qty: 1, unit: '-', unitPrice: 35000 }
      ]
    });
    setIsCreateModalOpen(true);
  };

  // Convert / Auto-populate from Approved Quotation
  const handleSelectApprovedQuotation = (quoteId) => {
    setSelectedQuoteId(quoteId);
    if (!quoteId) return;

    const matchedQuote = approvedQuotations.find(q => q.id === quoteId || q.dbId === quoteId);
    if (!matchedQuote) return;

    const nextNum = String(proformaInvoices.length + 27);
    const newItems = (matchedQuote.items || []).map((it, idx) => ({
      id: Date.now() + idx,
      name: it.name || it.product || it.desc || 'Spindle Service Item',
      hsn: it.hsn || '',
      qty: Number(it.qty) || 1,
      unit: it.unit || '-',
      unitPrice: Number(it.unitPrice || it.rate) || 0
    }));

    setFormState(prev => ({
      ...prev,
      piNumber: prev.piNumber || nextNum,
      customer: matchedQuote.customer || prev.customer,
      customerEmail: matchedQuote.customerEmail || prev.customerEmail,
      customerContact: matchedQuote.contactNo || matchedQuote.contactPerson || prev.customerContact,
      billingAddress: matchedQuote.customerAddress || prev.billingAddress,
      gstin: matchedQuote.gstin || prev.gstin,
      placeOfSupply: matchedQuote.placeOfSupply || matchedQuote.state || '27-Maharashtra',
      salesOrder: `SO-2026-0${nextNum}`,
      spindleSerial: matchedQuote.spindleSerial || prev.spindleSerial,
      scopeOfWork: matchedQuote.scopeOfWork || prev.scopeOfWork,
      quotationId: matchedQuote.id || matchedQuote.dbId,
      items: newItems.length > 0 ? newItems : prev.items
    }));

    if (onNotify) onNotify(`Auto-populated details from Approved Quotation ${matchedQuote.id}`);
  };

  // Customer preset selection
  const handleCustomerSelect = (customerName) => {
    const matched = PRESET_CUSTOMERS.find(c => c.name === customerName);
    if (matched) {
      setFormState(prev => ({
        ...prev,
        customer: matched.name,
        customerEmail: matched.email,
        customerContact: matched.contact,
        billingAddress: matched.billingAddress,
        gstin: matched.gstin,
        placeOfSupply: matched.state,
        salesOrder: matched.defaultSO
      }));
    } else {
      setFormState(prev => ({ ...prev, customer: customerName }));
    }
  };

  // Line item manipulation
  const handleAddItem = () => {
    setFormState(prev => ({
      ...prev,
      items: [
        ...prev.items,
        { id: Date.now(), name: '', hsn: '84669390', qty: 1, unit: '-', unitPrice: 0 }
      ]
    }));
  };

  const handleRemoveItem = (id) => {
    if (formState.items.length <= 1) {
      if (onNotify) onNotify('A Proforma Invoice must have at least one line item', 'warning');
      return;
    }
    setFormState(prev => ({
      ...prev,
      items: prev.items.filter(it => it.id !== id)
    }));
  };

  const handleItemChange = (id, field, val) => {
    setFormState(prev => ({
      ...prev,
      items: prev.items.map(it => it.id === id ? { ...it, [field]: val } : it)
    }));
  };

  // Save Proforma Invoice:
  // - targetStatus: 'Ready to Send' or 'Sent' (if previously sent)
  // - openEmailImmediately: Saves then triggers email transmission
  const handleSavePI = async (openEmailImmediately = false) => {
    if (!formState.customer.trim()) {
      if (onNotify) onNotify('Please enter a customer name', 'danger');
      return;
    }

    const currentDoc = editingPIId ? proformaInvoices.find(p => p.dbId === editingPIId || p.id === editingPIId) : null;
    const targetStatus = (currentDoc && currentDoc.status === 'Sent' && !openEmailImmediately) ? 'Sent' : 'Ready to Send';

    const piNum = formState.piNumber || String(proformaInvoices.length + 27);
    const piPayload = {
      piNumber: piNum,
      customerName: formState.customer,
      customerEmail: formState.customerEmail,
      contactNo: formState.customerContact,
      customerAddress: formState.billingAddress,
      customerGstin: formState.gstin,
      placeOfSupply: formState.placeOfSupply,
      spindleSerial: formState.spindleSerial,
      challanNo: formState.challanNo,
      challanDate: formState.challanDate,
      scopeOfWork: formState.scopeOfWork,
      quotationId: formState.quotationId,
      salesOrderNo: formState.salesOrder,
      issueDate: formState.piDate,
      validUntil: formState.validUntil,
      paymentTerms: formState.paymentTerms,
      terms: formState.terms,
      subtotal: formCalculations.subtotal,
      discount: 0,
      totalAmount: formCalculations.grandTotal,
      status: targetStatus,
      items: formState.items
    };

    let res;
    if (editingPIId) {
      res = await proformaInvoiceService.updateProformaInvoice(editingPIId, piPayload);
    } else {
      res = await proformaInvoiceService.createProformaInvoice(piPayload);
    }

    if (res.error) {
      if (onNotify) onNotify(res.error.message || 'Failed to save Proforma Invoice in database.', 'error');
      return;
    }

    setIsCreateModalOpen(false);
    if (onNotify) onNotify(`Proforma Invoice ${piNum} saved successfully.`);
    await loadPIs(piNum);

    if (openEmailImmediately) {
      const newlyCreated = {
        id: piNum,
        piNumber: piNum,
        customer: formState.customer,
        customerEmail: formState.customerEmail,
        customerAddress: formState.billingAddress,
        placeOfSupply: formState.placeOfSupply,
        spindleSerial: formState.spindleSerial,
        totalAmount: formCalculations.grandTotal,
        items: formState.items,
        status: targetStatus
      };
      setEmailDoc(newlyCreated);
      setIsEmailComposerOpen(true);
    }
  };

  // Status updates (Ready to Send, Sent) with instant 0ms optimistic UI
  const handleUpdateStatus = async (piId, newStatus) => {
    const targetPI = proformaInvoices.find(p => p.id === piId || p.dbId === piId);
    if (!targetPI) return;

    // 1. Instant 0ms optimistic UI update
    setProformaInvoices(prev => prev.map(p => {
      if (p.id === targetPI.id || p.dbId === targetPI.dbId) {
        return { ...p, status: newStatus, rawStatus: newStatus };
      }
      return p;
    }));

    setSelectedPI(prev => {
      if (prev && (prev.id === targetPI.id || prev.dbId === targetPI.dbId)) {
        return { ...prev, status: newStatus, rawStatus: newStatus };
      }
      return prev;
    });

    if (onNotify) onNotify(`Proforma Invoice status updated to ${newStatus}`, 'success');

    // 2. Background sync
    try {
      setUpdatingPIId(piId);
      const idToUpdate = targetPI.dbId || targetPI.id;
      const res = await proformaInvoiceService.updateProformaInvoiceStatus(idToUpdate, newStatus);
      if (res && res.error) {
        console.warn(`[ProformaInvoiceScreen] Status sync notice:`, res.error.message);
      }
    } catch (err) {
      console.warn(`[ProformaInvoiceScreen] Background status sync error:`, err);
    } finally {
      setUpdatingPIId(null);
    }
  };

  // Delete Proforma Invoice with confirmation
  const confirmDeletePI = (pi) => {
    setPiToDelete(pi);
  };

  const handleDeletePI = async () => {
    if (!piToDelete) return;
    setIsDeleting(true);
    const idToDelete = piToDelete.dbId || piToDelete.id;
    const res = await proformaInvoiceService.deleteProformaInvoice(idToDelete);
    if (res.error) {
      if (onNotify) onNotify(res.error.message || 'Failed to delete Proforma Invoice', 'error');
      setIsDeleting(false);
      setPiToDelete(null);
      return;
    }

    if (onNotify) onNotify(`Proforma Invoice ${piToDelete.piNumber || piToDelete.id} deleted successfully`);
    setPiToDelete(null);
    setIsDeleting(false);
    await loadPIs();
  };

  // Print & PDF exports
  const handlePrint = async () => {
    try {
      if (selectedPI) {
        await exportProformaInvoicePdf(selectedPI, 'print');
        if (onNotify) onNotify(`Opening Proforma Invoice ${selectedPI.piNumber || selectedPI.id} for printing`);
      }
    } catch (err) {
      console.error('Failed to print PI:', err);
      if (onNotify) onNotify('Failed to print PI', 'error');
    }
  };

  const handleDownloadPdf = async () => {
    try {
      if (selectedPI) {
        await exportProformaInvoicePdf(selectedPI, 'download');
        if (onNotify) onNotify(`Proforma Invoice ${selectedPI.piNumber || selectedPI.id} downloaded (PDF)`);
      }
    } catch (err) {
      console.error('Failed to download PI PDF:', err);
      if (onNotify) onNotify('Failed to download PI PDF', 'error');
    }
  };

  // Email Actions: Sending the email is the sole trigger to mark as Sent
  const handleOpenEmail = (pi) => {
    setEmailDoc(pi);
    setIsEmailComposerOpen(true);
  };

  const handleEmailSent = async () => {
    if (!emailDoc) return;
    const piId = emailDoc.dbId || emailDoc.id;

    // Automatically transition to 'Sent' upon successful email transmission
    await proformaInvoiceService.updateProformaInvoiceStatus(piId, 'Sent');

    setProformaInvoices(prev => prev.map(p => {
      if (p.id === emailDoc.id || p.dbId === emailDoc.dbId) {
        return { ...p, status: 'Sent', rawStatus: 'Sent' };
      }
      return p;
    }));

    setSelectedPI(prev => {
      if (prev && (prev.id === emailDoc.id || prev.dbId === emailDoc.dbId)) {
        return { ...prev, status: 'Sent', rawStatus: 'Sent' };
      }
      return prev;
    });

    if (onNotify) onNotify(`Proforma Invoice sent via email to ${emailDoc.customerEmail || emailDoc.customer}. Status updated to Sent.`);
  };

  // Convert Proforma Invoice directly to official Tax Invoice
  const handleConvertToTaxInvoice = async () => {
    if (!selectedPI) return;
    setIsConvertingToTaxInvoice(true);
    try {
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const yyyy = now.getFullYear();
      const todayStr = `${yyyy}-${mm}-${dd}`;

      const dueD = new Date();
      dueD.setDate(dueD.getDate() + 15);
      const dueDD = String(dueD.getDate()).padStart(2, '0');
      const dueMM = String(dueD.getMonth() + 1).padStart(2, '0');
      const dueYYYY = dueD.getFullYear();
      const dueStr = `${dueYYYY}-${dueMM}-${dueDD}`;

      const randomSuffix = Math.floor(100 + Math.random() * 900);
      const newInvNumber = `INV2026-27/${randomSuffix}`;

      const items = (selectedPI.items || []).map((it, idx) => ({
        id: idx + 1,
        name: it.name || it.item_name || 'Spindle Service / Component',
        hsn: it.hsn || it.hsn_sac || '84669390',
        qty: Number(it.qty || it.quantity || 1),
        unitPrice: Number(it.unitPrice || it.rate || it.unit_price || 0)
      }));

      const subtotal = items.reduce((sum, it) => sum + (it.qty * it.unitPrice), 0);
      const isInterstate = (selectedPI.placeOfSupply || '').trim().startsWith('27') ? false : true;
      const gstAmount = Math.round(subtotal * 0.18);
      const totalAmount = subtotal + gstAmount;

      const taxInvPayload = {
        invoiceNumber: newInvNumber,
        customerName: selectedPI.customer || selectedPI.customerFullName || 'Valued Customer',
        customerEmail: selectedPI.customerEmail || '',
        customerAddress: selectedPI.billingAddress || selectedPI.customerAddress || '',
        customerGstin: selectedPI.gstin || '',
        placeOfSupply: selectedPI.placeOfSupply || '27-Maharashtra',
        contactNo: selectedPI.customerContact || selectedPI.contactNo || '',
        spindleSerial: selectedPI.spindleSerial || '',
        poNumber: selectedPI.salesOrder || 'VERBAL',
        scopeOfWork: selectedPI.scopeOfWork || '',
        proformaInvoiceId: selectedPI.dbId || null,
        quotationId: selectedPI.quotationId || null,
        invoiceDate: todayStr,
        dueDate: dueStr,
        paymentTerms: 'Due on Receipt / Net 15 Days',
        subtotal: subtotal,
        discount: 0,
        totalAmount: totalAmount,
        paidAmount: 0,
        status: 'Payment Pending',
        terms: `We declare that this invoice shows the actual price of the goods\ndescribed and that all particulars are true and correct.\nBank Details:\nICICI Bank Ltd(Nanded City Branch)\nA/c No : 349105000701\nIFSC Code: ICIC0003491\nMSME (UDYAM ADHAR) NO-MH26A0189736\nTYPE OF ENTERPRISES: SPINDLE MANUFACTURING AND REPAIRING\nMAJOR ACTIVITIES IN OUR INVOICE: ALL TYPES OF CNC,VMC,HMC,BELT DRIVEN,DIRECT DRIVEN,INTEGRATED,SPINDLE REPAIRING ,SPINDLE MANUFACTURING.`,
        notes: `Issued from Proforma Invoice ${selectedPI.piNumber || selectedPI.id}`,
        items: items
      };

      const res = await invoiceService.createInvoice(taxInvPayload);
      if (res.error) {
        if (onNotify) onNotify(`Failed to create Tax Invoice: ${res.error.message || 'Database error'}`, 'error');
      } else {
        const createdTaxInv = res.data || taxInvPayload;
        setIssuedTaxInvoices(prev => {
          const next = new Map(prev);
          if (selectedPI.dbId) next.set(String(selectedPI.dbId), createdTaxInv);
          if (selectedPI.id) next.set(String(selectedPI.id), createdTaxInv);
          if (selectedPI.piNumber) {
            next.set(String(selectedPI.piNumber), createdTaxInv);
            next.set(`PI-${selectedPI.piNumber}`, createdTaxInv);
          }
          return next;
        });
        if (typeof window !== 'undefined') {
          window.__TARGET_TAX_INVOICE_ID__ = createdTaxInv.id || createdTaxInv.invoiceNumber || newInvNumber;
        }
        if (onNotify) onNotify(`Tax Invoice ${newInvNumber} issued successfully from Proforma Invoice ${selectedPI.piNumber || selectedPI.id}!`, 'success');
        if (onNavigate) {
          onNavigate('invoices');
        }
      }
    } catch (err) {
      console.error('Error converting PI to Tax Invoice:', err);
      if (onNotify) onNotify('Failed to convert Proforma Invoice to Tax Invoice', 'error');
    } finally {
      setIsConvertingToTaxInvoice(false);
    }
  };

  if (isLoading) {
    return <TablePageSkeleton hasMetrics={true} metricCount={4} columns={['100px', '160px', '120px', '90px', '90px', '90px', '80px', '70px']} rows={6} />;
  }

  if (error) {
    return (
      <div className="content-area">
        <PageHeader
          title="Proforma Invoices"
          subtitle="Commercial proforma invoices, advance payment milestones, and approved quotation conversion"
          badge="Notice"
        />
        <div className="content-body">
          <div className="section-card" style={{ padding: '40px', textAlign: 'center' }}>
            <AlertCircle size={32} color="#dc2626" style={{ marginBottom: '12px' }} />
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#dc2626', marginBottom: '8px' }}>
              {error.isRlsDenied ? 'Access Restricted' : 'Connection Notice'}
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', maxWidth: '480px', margin: '0 auto 16px' }}>
              {error.message || 'Unable to retrieve proforma invoices. Please check your connection.'}
            </p>
            <button type="button" className="btn btn-secondary" onClick={() => loadPIs()}>
              <RefreshCw size={14} />
              <span>Retry Connection</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="content-area">
      {/* Page Header */}
      <PageHeader
        title="Proforma Invoices"
        subtitle="Commercial proforma invoices, advance payment milestones, and approved quotation conversion"
        badge={`${proformaInvoices.length} Proforma Invoices`}
      >
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            try {
              exportProformaInvoiceRegisterPdf(proformaInvoices);
              if (onNotify) onNotify('Proforma Invoice Register downloaded (PDF)');
            } catch (err) {
              console.error('Failed to export PI register PDF:', err);
              if (onNotify) onNotify('Failed to export PI register PDF', 'error');
            }
          }}
        >
          <Download size={14} />
          <span>Export PIs</span>
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleOpenCreateModal}
        >
          <Plus size={14} />
          <span className="desktop-only-inline">Create Proforma Invoice</span>
          <span className="mobile-only-inline">New PI</span>
        </button>
      </PageHeader>

      <div className="content-body">
        {/* Top KPI Metric Cards: Total Invoices, Ready to Send, Sent, Total Value */}
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-label">Total Invoices</span>
              <div className="metric-icon-wrap"><FileText size={16} /></div>
            </div>
            <div className="metric-value">{metrics.totalCount}</div>
            <div className="metric-footer" style={{ color: 'var(--primary)' }}>Proforma registry</div>
          </div>

          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-label">Ready to Send</span>
              <div className="metric-icon-wrap"><Sparkles size={16} /></div>
            </div>
            <div className="metric-value">{metrics.readyPI}</div>
            <div className="metric-footer" style={{ color: '#d97706' }}>Awaiting email transmission</div>
          </div>

          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-label">Sent PI</span>
              <div className="metric-icon-wrap"><Send size={16} /></div>
            </div>
            <div className="metric-value">{metrics.sentPI}</div>
            <div className="metric-footer" style={{ color: '#0284c7' }}>Transmitted via email</div>
          </div>



          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-label">Total Value</span>
              <div className="metric-icon-wrap"><DollarSign size={16} /></div>
            </div>
            <div className="metric-value">₹{metrics.totalValue.toLocaleString('en-IN')}</div>
            <div className="metric-footer" style={{ color: '#7A1F3D' }}>Total pipeline billing</div>
          </div>
        </div>

        {/* Mobile View Switcher (Proforma Invoices List vs Document Preview) */}
        <div className="mobile-only-flex sales-mobile-tabs">
          <button
            type="button"
            className={`sales-mobile-tab-btn ${mobileTab === 'list' ? 'active' : ''}`}
            onClick={() => setMobileTab('list')}
          >
            <FileText size={14} />
            <span>Proforma Invoices ({filteredPIs.length})</span>
          </button>
          <button
            type="button"
            className={`sales-mobile-tab-btn ${mobileTab === 'preview' ? 'active' : ''}`}
            onClick={() => {
              if (!selectedPI && filteredPIs.length > 0) {
                setSelectedPI(filteredPIs[0]);
              }
              setMobileTab('preview');
            }}
          >
            <Eye size={14} />
            <span>Document Preview</span>
          </button>
        </div>

        {/* Master-Detail Split Layout */}
        <div
          className="doc-split-layout grid-2col-sales"
          style={{
            gridTemplateColumns: isDocExpanded ? '1fr' : undefined,
            gap: '12px'
          }}
        >
          {/* Left Column: Compact Proforma Invoice List */}
          {!isDocExpanded && (
            <div className={`section-card sales-col-list ${mobileTab !== 'list' ? 'mobile-hidden' : ''}`} style={{ padding: '0', overflow: 'hidden' }}>
              {/* Search & Filter Bar: All, Ready, Sent */}
              <div style={{ padding: '12px', borderBottom: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="search-input-wrap">
                  <Search size={14} className="search-icon" />
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search PI #, Customer, Serial..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="search-clear-btn"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <CustomSelect
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{ width: '100%', fontSize: '11.5px', height: '30px' }}
                    options={[
                      { value: 'all', label: `All Statuses (${proformaInvoices.length})` },
                      { value: 'ready to send', label: `Ready to Send (${proformaInvoices.filter(p => p.status?.toLowerCase() === 'ready to send').length})` },
                      { value: 'sent', label: `Sent (${proformaInvoices.filter(p => p.status?.toLowerCase() === 'sent').length})` },
                      { value: 'paid', label: `Paid (${proformaInvoices.filter(p => p.status?.toLowerCase() === 'paid').length})` },
                      { value: 'cancelled', label: `Cancelled (${proformaInvoices.filter(p => p.status?.toLowerCase() === 'cancelled').length})` }
                    ]}
                  />
                </div>
              </div>

              {/* PI Cards List */}
              <div style={{ maxHeight: 'calc(100vh - 340px)', overflowY: 'auto' }}>
                {filteredPIs.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)', fontSize: '12px' }}>
                    No proforma invoices found matching your criteria.
                  </div>
                ) : (
                  filteredPIs.map((pi) => {
                    const isSelected = selectedPI && (selectedPI.id === pi.id || selectedPI.piNumber === pi.piNumber || selectedPI.dbId === pi.dbId);
                    return (
                      <div
                        key={pi.id || pi.dbId}
                        onClick={() => {
                          setSelectedPI(pi);
                          setMobileTab('preview');
                          setIsMobilePreviewActionsOpen(false);
                        }}
                        style={{
                          padding: '12px 14px',
                          borderBottom: '1px solid var(--border-color)',
                          cursor: 'pointer',
                          background: isSelected ? 'var(--bg-surface-subtle)' : '#ffffff',
                          borderLeft: isSelected ? '4px solid var(--primary)' : '4px solid transparent',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <span className="mono" style={{ fontWeight: 700, fontSize: '13px', color: isSelected ? 'var(--primary)' : 'var(--text-main)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <span>{pi.piNumber ? `PI No. ${pi.piNumber}` : pi.id}</span>
                            {getLinkedTaxInvoice(pi) && (
                              <span
                                title={`Tax Invoice issued: ${getLinkedTaxInvoice(pi).invoiceNumber || getLinkedTaxInvoice(pi).id || ''}`}
                                style={{
                                  fontSize: '9.5px',
                                  fontWeight: 600,
                                  color: '#0284c7',
                                  background: '#e0f2fe',
                                  padding: '1px 5px',
                                  borderRadius: '4px',
                                  lineHeight: '1.2'
                                }}
                              >
                                Tax Inv
                              </span>
                            )}
                          </span>
                          <div style={{ position: 'relative' }} className="sidebar-status-container">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSidebarStatusMenuPIId(prev => (prev === (pi.id || pi.dbId) ? null : (pi.id || pi.dbId)));
                              }}
                              title={`Status: ${pi.status}. Click to change.`}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                padding: 0,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '2px',
                                borderRadius: '12px',
                                outline: 'none'
                              }}
                            >
                              {updatingPIId === (pi.id || pi.dbId) ? (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '10px', color: 'var(--primary)', fontWeight: 600 }}>
                                  <Loader2 size={11} className="animate-spin" />
                                  <span>Updating...</span>
                                </span>
                              ) : (
                                <>
                                  <StatusBadge status={pi.status} size="sm" />
                                  <ChevronDown size={10} color="var(--text-muted)" style={{ opacity: 0.6 }} />
                                </>
                              )}
                            </button>

                            {/* Quick Status Dropdown in Sidebar */}
                            {sidebarStatusMenuPIId === (pi.id || pi.dbId) && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                  position: 'absolute',
                                  top: 'calc(100% + 4px)',
                                  right: 0,
                                  zIndex: 120,
                                  minWidth: '150px',
                                  background: 'var(--bg-surface)',
                                  border: '1px solid var(--border-color)',
                                  borderRadius: '8px',
                                  boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2), 0 8px 10px -6px rgba(0,0,0,0.1)',
                                  padding: '4px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '2px',
                                  animation: 'fadeIn 0.1s ease-out'
                                }}
                              >
                                {PI_STATUS_OPTIONS.map(opt => {
                                  const isCurrent = pi.status === opt.value;
                                  return (
                                    <button
                                      key={opt.value}
                                      type="button"
                                      onClick={() => {
                                        handleUpdateStatus(pi.id || pi.dbId, opt.value);
                                        setSidebarStatusMenuPIId(null);
                                      }}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '5px 8px',
                                        borderRadius: '6px',
                                        border: 'none',
                                        background: isCurrent ? opt.bg : 'transparent',
                                        color: opt.color,
                                        fontSize: '11px',
                                        fontWeight: isCurrent ? 700 : 500,
                                        cursor: 'pointer',
                                        textAlign: 'left',
                                        transition: 'all 0.12s ease'
                                      }}
                                      onMouseEnter={e => {
                                        if (!isCurrent) e.currentTarget.style.background = 'var(--bg-surface-subtle)';
                                      }}
                                      onMouseLeave={e => {
                                        if (!isCurrent) e.currentTarget.style.background = 'transparent';
                                      }}
                                    >
                                      <span>{opt.label}</span>
                                      {isCurrent && <Check size={11} color={opt.color} />}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>

                        <div style={{ fontWeight: 600, fontSize: '12.5px', color: 'var(--text-main)', marginBottom: '3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {pi.customer}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                          <span>{pi.placeOfSupply || '27-Maharashtra'}</span>
                          <span className="mono">{pi.date || pi.issueDate || '22-08-2026'}</span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px', borderTop: '1px dashed #f1f5f9' }}>
                          <span className="mono" style={{ fontWeight: 700, color: '#7A1F3D', fontSize: '12.5px' }}>
                            {pi.formattedTotal || `₹${Number(pi.totalAmount || 0).toLocaleString('en-IN')}`}
                          </span>

                          <div style={{ display: 'flex', gap: '4px' }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              style={{ height: '22px', fontSize: '10px', padding: '0 6px' }}
                              onClick={() => {
                                setSelectedPI(pi);
                                setMobileTab('preview');
                                setIsMobilePreviewActionsOpen(false);
                              }}
                              title="View Document"
                            >
                              <Eye size={10} />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              style={{ height: '22px', fontSize: '10px', padding: '0 6px' }}
                              onClick={() => handleOpenEdit(pi)}
                              title="Edit Proforma"
                            >
                              <Edit3 size={10} />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              style={{ height: '22px', fontSize: '10px', padding: '0 6px' }}
                              onClick={() => handleOpenEmail(pi)}
                              title="Send Email"
                            >
                              <Mail size={10} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              style={{ height: '22px', fontSize: '10px', padding: '0 6px', color: '#dc2626' }}
                              onClick={() => confirmDeletePI(pi)}
                              title="Delete Proforma Invoice"
                            >
                              <Trash2 size={10} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Right Column: Authentic PDF Proforma Invoice Document View */}
          {selectedPI && (() => {
            const calculatedSubtotal = Number(selectedPI.subtotal) || (selectedPI.items || []).reduce(
              (sum, it) => sum + (Number(it.total != null ? it.total : (Number(it.qty || 0) * Number(it.unitPrice || it.rate || 0))) || 0),
              0
            ) || 95500;

            const isInterState = selectedPI.placeOfSupply && !selectedPI.placeOfSupply.startsWith('27');
            const calculatedTax = Math.round(calculatedSubtotal * 0.18);
            const calculatedCgst = isInterState ? 0 : Math.round(calculatedTax / 2);
            const calculatedSgst = isInterState ? 0 : Math.round(calculatedTax / 2);
            const calculatedIgst = isInterState ? calculatedTax : 0;
            const calculatedTotal = calculatedSubtotal + calculatedTax;
            const totalQuantity = (selectedPI.items || []).reduce((s, it) => s + (Number(it.qty) || 0), 0);
            const receivedAmt = Number(selectedPI.receivedAmount || 0);
            const balanceAmt = Math.max(0, calculatedTotal - receivedAmt);

            const computeHsnBreakdown = (itemList) => {
              const map = {};
              (itemList || []).forEach(it => {
                const rawCode = it.hsn != null ? String(it.hsn).trim() : '';
                const key = rawCode === '' ? '__blank__' : rawCode;
                const amt = Number(it.total != null ? it.total : (Number(it.qty || 0) * Number(it.unitPrice || it.rate || 0))) || 0;
                if (!map[key]) {
                  map[key] = { hsn: rawCode, taxable: 0, rate: '18%', igst: 0, totalTax: 0 };
                }
                map[key].taxable += amt;
              });
              return Object.values(map)
                .sort((a, b) => {
                  if (!a.hsn && b.hsn) return -1;
                  if (a.hsn && !b.hsn) return 1;
                  return String(a.hsn).localeCompare(String(b.hsn));
                })
                .map(entry => {
                  const tax = Math.round(entry.taxable * 0.18);
                  return {
                    hsn: entry.hsn,
                    taxable: entry.taxable,
                    rate: '18%',
                    igst: tax,
                    totalTax: tax
                  };
                });
            };

            const hsnBreakdown = (selectedPI.hsnSummary && selectedPI.hsnSummary.length > 0)
              ? selectedPI.hsnSummary
              : computeHsnBreakdown(selectedPI.items);

            return (
              <div className={`section-card sales-col-preview ${mobileTab !== 'preview' ? 'mobile-hidden' : ''}`} style={{ padding: '0', overflow: 'hidden', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                {/* Top Action Header with State Transitions, Edit, Send Email, Print, Download, Full Screen & Delete */}
                <div className="sales-preview-toolbar">
                  {/* Top Row: Navigation, ID, Status, Customer and Mobile Actions Toggle */}
                  <div className="sales-preview-top-row">
                    <div className="sales-preview-id-group">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm mobile-only-inline sales-mobile-back-btn"
                        onClick={() => setMobileTab('list')}
                        style={{ height: '26px', fontSize: '11px', padding: '0 7px', gap: '4px', flexShrink: 0 }}
                        title="Back to Proforma Invoices List"
                      >
                        <ChevronLeft size={13} />
                        <span>List</span>
                      </button>

                      <span className="mono sales-preview-quote-id" style={{ fontWeight: 700, fontSize: '12.5px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                        {selectedPI.piNumber ? `PI No. ${selectedPI.piNumber}` : selectedPI.id}
                      </span>

                      {getLinkedTaxInvoice(selectedPI) && (
                        <span
                          onClick={() => {
                            const linked = getLinkedTaxInvoice(selectedPI);
                            if (typeof window !== 'undefined') {
                              window.__TARGET_TAX_INVOICE_ID__ = linked.id || linked.invoiceNumber;
                            }
                            if (onNavigate) onNavigate('invoices');
                          }}
                          title={`Linked to official Tax Invoice ${getLinkedTaxInvoice(selectedPI).invoiceNumber || getLinkedTaxInvoice(selectedPI).id}. Click to view.`}
                          style={{
                            fontSize: '10px',
                            fontWeight: 600,
                            color: '#0284c7',
                            background: '#e0f2fe',
                            border: '1px solid #bae6fd',
                            padding: '1px 6px',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          <Link2 size={10} />
                          <span>Tax Inv: {getLinkedTaxInvoice(selectedPI).invoiceNumber || getLinkedTaxInvoice(selectedPI).id}</span>
                        </span>
                      )}
                    </div>

                    <div className="sales-preview-status-customer-wrap">
                      {/* Interactive Status Changer Dropdown */}
                      <div style={{ position: 'relative' }} className="status-dropdown-container">
                        <button
                          type="button"
                          onClick={() => setStatusDropdownOpen(prev => !prev)}
                          title={`Status is "${selectedPI.status}". Click to switch to Ready to Send, Sent, Paid, or Cancelled.`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '2px 7px',
                            borderRadius: '16px',
                            border: '1px solid var(--border-color)',
                            background: 'var(--bg-surface)',
                            cursor: 'pointer',
                            fontSize: '10.5px',
                            fontWeight: 600,
                            boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                            transition: 'all 0.15s ease',
                            height: '24px'
                          }}
                          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
                        >
                          {updatingPIId === (selectedPI.id || selectedPI.dbId) ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--primary)', fontSize: '10.5px' }}>
                              <Loader2 size={11} className="animate-spin" />
                              <span>Updating...</span>
                            </span>
                          ) : (
                            <StatusBadge status={selectedPI.status} size="sm" />
                          )}
                          <ChevronDown size={10} color="var(--text-muted)" style={{ transition: 'transform 0.2s ease', transform: statusDropdownOpen ? 'rotate(180deg)' : 'none' }} />
                        </button>

                        {statusDropdownOpen && (
                          <div
                            style={{
                              position: 'absolute',
                              top: 'calc(100% + 4px)',
                              left: 0,
                              zIndex: 100,
                              minWidth: '220px',
                              background: 'var(--bg-surface)',
                              border: '1px solid var(--border-color)',
                              borderRadius: '8px',
                              boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2), 0 8px 10px -6px rgba(0,0,0,0.1)',
                              padding: '6px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '3px',
                              animation: 'fadeIn 0.15s ease-out'
                            }}
                          >
                            <div style={{ padding: '4px 8px', fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                              Change Invoice Status
                            </div>
                            {PI_STATUS_OPTIONS.map(opt => {
                              const isCurrent = selectedPI.status === opt.value;
                              const Icon = opt.icon;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => {
                                    handleUpdateStatus(selectedPI.id || selectedPI.dbId, opt.value);
                                    setStatusDropdownOpen(false);
                                  }}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '6px 10px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    background: isCurrent ? opt.bg : 'transparent',
                                    color: opt.color,
                                    fontSize: '11.5px',
                                    fontWeight: isCurrent ? 700 : 500,
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    transition: 'all 0.12s ease'
                                  }}
                                  onMouseEnter={e => {
                                    if (!isCurrent) e.currentTarget.style.background = 'var(--bg-surface-subtle)';
                                  }}
                                  onMouseLeave={e => {
                                    if (!isCurrent) e.currentTarget.style.background = 'transparent';
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Icon size={13} color={opt.color} />
                                    <div>
                                      <div style={{ lineHeight: 1.2 }}>{opt.label}</div>
                                      <div style={{ fontSize: '9.5px', color: 'var(--text-muted)', fontWeight: 400 }}>{opt.description}</div>
                                    </div>
                                  </div>
                                  {isCurrent && <Check size={13} color={opt.color} />}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <span className="sales-preview-customer-label">
                        <span className="desktop-only-inline">• </span>
                        <span className="mobile-only-inline" style={{ color: 'var(--text-muted)' }}>Customer: </span>
                        <strong style={{ color: 'var(--text-main)' }}>{selectedPI.customer}</strong>
                      </span>
                    </div>

                    {/* Actions button for mobile screens */}
                    <button
                      type="button"
                      className="sales-preview-actions-toggle-mobile"
                      onClick={() => setIsMobilePreviewActionsOpen(prev => !prev)}
                      aria-expanded={isMobilePreviewActionsOpen}
                      title={isMobilePreviewActionsOpen ? 'Hide action buttons' : 'Show action buttons'}
                    >
                      <span>Actions</span>
                      {isMobilePreviewActionsOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  </div>

                  {/* Action Buttons Group */}
                  <div className={`sales-preview-actions-group ${isMobilePreviewActionsOpen ? 'is-open' : 'is-collapsed'}`}>
                    {/* Send Email */}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm sales-btn-email"
                      onClick={() => handleOpenEmail(selectedPI)}
                      title="Send Proforma Invoice via Outlook-style email composer"
                      style={{ height: '28px', fontSize: '11px', padding: '0 8px', gap: '4px' }}
                    >
                      <Mail size={12} color="var(--primary)" />
                      <span className="desktop-only-inline">{selectedPI.status === 'Sent' ? 'Resend Email' : 'Send Email'}</span>
                      <span className="mobile-only-inline">Email</span>
                    </button>

                    {/* Issue / View Tax Invoice */}
                    {(() => {
                      const linkedTaxInvoice = getLinkedTaxInvoice(selectedPI);
                      return (
                        <button
                          type="button"
                          className="btn btn-sm sales-btn-pi"
                          onClick={() => {
                            if (linkedTaxInvoice) {
                              if (typeof window !== 'undefined') {
                                window.__TARGET_TAX_INVOICE_ID__ = linkedTaxInvoice.id || linkedTaxInvoice.invoiceNumber;
                              }
                              if (onNavigate) onNavigate('invoices');
                            } else {
                              handleConvertToTaxInvoice();
                            }
                          }}
                          disabled={isConvertingToTaxInvoice}
                          title={linkedTaxInvoice
                            ? `Tax Invoice ${linkedTaxInvoice.invoiceNumber || linkedTaxInvoice.id || ''} has already been issued. Click to view Tax Invoices.`
                            : "Issue official Tax Invoice from this approved Proforma Invoice"}
                          style={{
                            height: '28px',
                            fontSize: '11px',
                            padding: '0 10px',
                            gap: '5px',
                            background: linkedTaxInvoice
                              ? 'var(--bg-surface-subtle)'
                              : 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                            color: linkedTaxInvoice
                              ? 'var(--primary)'
                              : '#ffffff',
                            border: linkedTaxInvoice
                              ? '1px solid var(--border-color)'
                              : 'none',
                            fontWeight: 600,
                            boxShadow: linkedTaxInvoice ? 'none' : '0 1px 3px rgba(2, 132, 199, 0.25)',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          {isConvertingToTaxInvoice ? (
                            <>
                              <Loader2 size={12} className="spin" />
                              <span>Issuing...</span>
                            </>
                          ) : linkedTaxInvoice ? (
                            <>
                              <Eye size={12} color="var(--primary)" />
                              <span className="desktop-only-inline">View Tax Invoice</span>
                              <span className="mobile-only-inline">View Tax Inv</span>
                            </>
                          ) : (
                            <>
                              <FileCheck size={12} />
                              <span className="desktop-only-inline">Issue Tax Invoice</span>
                              <span className="mobile-only-inline">Issue Tax Inv</span>
                            </>
                          )}
                        </button>
                      );
                    })()}

                    <div className="sales-preview-divider" style={{ width: '1px', height: '18px', background: 'var(--border-color)', margin: '0 2px' }} />

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm sales-btn-download"
                      onClick={handleDownloadPdf}
                      title="Download authentic Proforma Invoice PDF"
                      style={{ height: '28px', fontSize: '11px', padding: '0 8px', gap: '4px' }}
                    >
                      <Download size={12} />
                      <span className="desktop-only-inline">Download PDF</span>
                      <span className="mobile-only-inline">PDF</span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm sales-btn-print"
                      onClick={handlePrint}
                      title="Print official Proforma Invoice"
                      style={{ height: '28px', fontSize: '11px', padding: '0 8px', gap: '4px' }}
                    >
                      <Printer size={12} />
                      <span>Print</span>
                    </button>

                    {/* Zoom & Fit Controls */}
                    <div
                      className="sales-preview-zoom-controls"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '6px',
                        height: '26px',
                        padding: '1px 4px',
                        boxSizing: 'border-box'
                      }}
                    >
                      {/* Left Side: Zoom Out / Percentage / Zoom In */}
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                        <button
                          type="button"
                          onClick={() => setZoomScale(prev => Math.max(0.5, Number((prev - 0.1).toFixed(2))))}
                          title="Zoom Out (reduce scale)"
                          style={{
                            background: 'var(--bg-surface-subtle)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '4px',
                            padding: '0 6px',
                            cursor: 'pointer',
                            height: '22px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '2px',
                            color: 'var(--text-main)',
                            fontSize: '10.5px',
                            fontWeight: 500
                          }}
                        >
                          <ZoomOut size={12} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setZoomScale(1)}
                          title="Reset to 100% (Actual Desktop Size)"
                          style={{
                            background: 'transparent',
                            border: '1px solid var(--border-color)',
                            borderRadius: '4px',
                            padding: '0 6px',
                            cursor: 'pointer',
                            height: '22px',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            color: 'var(--text-main)',
                            minWidth: '42px',
                            textAlign: 'center'
                          }}
                        >
                          {Math.round(zoomScale * 100)}%
                        </button>

                        <button
                          type="button"
                          onClick={() => setZoomScale(prev => Math.min(1.5, Number((prev + 0.1).toFixed(2))))}
                          title="Zoom In (enlarge scale)"
                          style={{
                            background: 'var(--bg-surface-subtle)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '4px',
                            padding: '0 6px',
                            cursor: 'pointer',
                            height: '22px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '2px',
                            color: 'var(--text-main)',
                            fontSize: '10.5px',
                            fontWeight: 500
                          }}
                        >
                          <ZoomIn size={12} />
                        </button>
                      </div>

                      {/* Right Side: Fit Button */}
                      <button
                        type="button"
                        onClick={handleFitWidth}
                        title="Fit invoice to screen width"
                        style={{
                          background: 'var(--primary-bg, #fdf2f4)',
                          border: '1px solid rgba(122, 31, 61, 0.25)',
                          borderRadius: '4px',
                          padding: '0 8px',
                          cursor: 'pointer',
                          height: '22px',
                          fontSize: '10.5px',
                          color: 'var(--primary, #7A1F3D)',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px'
                        }}
                      >
                        <Maximize2 size={11} />
                        <span>Fit</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm sales-btn-expand"
                      onClick={() => setIsDocExpanded(!isDocExpanded)}
                      title={isDocExpanded ? "Split view" : "Full screen preview"}
                      style={{ height: '28px', fontSize: '11px', padding: '0 8px' }}
                    >
                      {isDocExpanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                      <span className="desktop-only-inline">{isDocExpanded ? "Split View" : "Full Screen"}</span>
                      <span className="mobile-only-inline">{isDocExpanded ? "Split" : "Expand"}</span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm sales-btn-edit"
                      onClick={() => handleOpenEdit(selectedPI)}
                      title="Edit Proforma details, line items, and terms"
                      style={{ height: '28px', fontSize: '11px', padding: '0 8px', gap: '4px' }}
                    >
                      <Edit3 size={12} />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-sm sales-preview-delete-btn"
                      onClick={() => confirmDeletePI(selectedPI)}
                      title="Delete this Proforma Invoice"
                      style={{
                        height: '28px',
                        fontSize: '11px',
                        padding: '0 8px',
                        gap: '4px',
                        background: '#fee2e2',
                        border: '1px solid #fca5a5',
                        color: '#dc2626',
                        fontWeight: 600
                      }}
                    >
                      <Trash2 size={12} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {/* Document Body — Authentic 1:1 A4 Page Preview matching Proforma Invoice_27_TTB.pdf */}
                <div
                  ref={previewContainerRef}
                  style={{
                    background: 'transparent',
                    padding: '16px 0',
                    overflowY: 'auto',
                    overflowX: 'auto',
                    WebkitOverflowScrolling: 'touch',
                    flex: 1,
                    minHeight: '0',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                >
                  <div style={{
                    minWidth: 'max-content',
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'center',
                    minHeight: '100%',
                    padding: '0 8px',
                    boxSizing: 'border-box',
                    transform: `scale(${zoomScale})`,
                    transformOrigin: 'top center',
                    transition: 'transform 0.15s ease-out'
                  }}>
                    <div
                      id="printable-proforma"
                      style={{
                        width: '794px',
                        minWidth: '794px',
                        maxWidth: '794px',
                        height: '1123px',
                        minHeight: '1123px',
                        maxHeight: '1123px',
                        background: '#ffffff',
                        padding: '24px 28px',
                        color: '#000000',
                        fontFamily: 'Arial, Helvetica, sans-serif',
                        boxShadow: 'none',
                        border: '1px solid var(--border-color)',
                        boxSizing: 'border-box',
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                    >
                      {/* 1. Document Title Banner: Proforma Invoice */}
                      <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '15px', color: '#000000', marginBottom: '6px', letterSpacing: '0.02em', flexShrink: 0 }}>
                        Proforma Invoice
                      </div>

                      {/* Outer Document Border Box */}
                      <div style={{
                        border: '1px solid #b8b8b8',
                        background: '#ffffff',
                        boxSizing: 'border-box',
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                        minHeight: 0
                      }}>
                        {/* 2. Company Header & Metadata Grid */}
                        <div className="preview-header-grid" style={{ display: 'grid', gridTemplateColumns: '62% 38%', borderBottom: '1px solid #b8b8b8', flexShrink: 0 }}>
                          {/* Left: GPS Logo & Details */}
                          <div style={{ padding: '8px 10px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                            <img
                              src="/logo.jpg"
                              alt="GPS General Precision Spindles"
                              style={{ width: '115px', height: 'auto', maxHeight: '54px', objectFit: 'contain', flexShrink: 0, marginTop: '2px' }}
                            />
                            <div style={{ lineHeight: '1.25' }}>
                              <div style={{ fontWeight: 700, fontSize: '13px', color: '#000000', lineHeight: 1.15 }}>
                                GENERAL PRECISION<br />
                                SPINDLES
                              </div>
                              <div style={{ fontSize: '7.8px', color: '#000000', marginTop: '3px' }}>
                                SR NO 15/A/2 GKD INDUSTRIAL ESTATE, NEAR SAVLI<br />
                                DHABA,NANDED PHATA SINHAGAD ROAD PUNE-411041 ,<br />
                                <Phone size={8} style={{ display: 'inline', verticalAlign: '-1px', marginRight: '2px' }} />+919764252188 / 9764032929<br />
                                Email: process@gpsspindles.net<br />
                                GSTIN: 27AATFG1527D1ZF<br />
                                State: 27-Maharashtra
                              </div>
                            </div>
                          </div>

                          {/* Right: Metadata Grid (3 rows: Row 1 = Proforma Invoice No/Date, Row 2 = Place of supply/empty corner, Row 3 = empty bottom space) */}
                          <div style={{ borderLeft: '1px solid #b8b8b8', display: 'flex', flexDirection: 'column' }}>
                            {/* Row 1: Proforma Invoice No. & Date */}
                            <div className="preview-meta-row-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid #b8b8b8', minHeight: '32px' }}>
                              <div style={{ padding: '3.5px 6px' }}>
                                <div style={{ fontSize: '7px', color: '#000000' }}>Proforma Invoice No.</div>
                                <div style={{ fontWeight: 700, fontSize: '8px', color: '#000000', marginTop: '1px' }}>
                                  {selectedPI.piNumber || selectedPI.id || '27'}
                                </div>
                              </div>
                              <div style={{ padding: '3.5px 6px', borderLeft: '1px solid #b8b8b8' }}>
                                <div style={{ fontSize: '7px', color: '#000000' }}>Date</div>
                                <div style={{ fontWeight: 700, fontSize: '8px', color: '#000000', marginTop: '1px' }}>
                                  {selectedPI.date || selectedPI.issueDate || '22-08-2026'}
                                </div>
                              </div>
                            </div>

                            {/* Row 2: Place of supply & empty right corner */}
                            <div className="preview-meta-row-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid #b8b8b8', minHeight: '32px' }}>
                              <div style={{ padding: '3.5px 6px' }}>
                                <div style={{ fontSize: '7px', color: '#000000' }}>Place of supply</div>
                                <div style={{ fontWeight: 700, fontSize: '8px', color: '#000000', marginTop: '1px' }}>
                                  {selectedPI.placeOfSupply || selectedPI.state || '27-Maharashtra'}
                                </div>
                              </div>
                              <div style={{ borderLeft: '1px solid #b8b8b8' }}></div>
                            </div>

                            {/* Row 3: Empty bottom column space */}
                            <div style={{ flex: 1, minHeight: '34px' }}></div>
                          </div>
                        </div>

                        {/* 3. Proforma Invoice For (Customer Box) */}
                        <div style={{ padding: '8px 12px 14px 12px', borderBottom: '1px solid #b8b8b8', flexShrink: 0 }}>
                          <div style={{ fontSize: '7.8px', color: '#000000', marginBottom: '3px' }}>
                            Proforma Invoice For
                          </div>
                          <div style={{ fontWeight: 700, fontSize: '10.5px', color: '#000000', marginBottom: '4px' }}>
                            {selectedPI.customer || 'T T B TOOLING'}
                          </div>
                          <div style={{ fontSize: '8px', color: '#000000', lineHeight: '1.32', marginBottom: '16px' }}>
                            {selectedPI.customerAddress ? (
                              selectedPI.customerAddress.includes('\n') ? (
                                selectedPI.customerAddress.split('\n').map((l, i) => <div key={i}>{l}</div>)
                              ) : (
                                <div>{selectedPI.customerAddress}</div>
                              )
                            ) : (
                              <>
                                <div>PLOT NO. A-29-A PHASE-II, KHALUMBRE Chakan</div>
                                <div>Pune, Maharashtra-410501</div>
                                <div>India</div>
                              </>
                            )}
                          </div>
                          <div style={{ fontSize: '8px', color: '#000000', marginBottom: '6px' }}>
                            Contact No. : {selectedPI.contactNo || selectedPI.customerContact || '9975108709'}
                          </div>
                          <div style={{ fontSize: '8px', color: '#000000', marginBottom: '6px' }}>
                            GSTIN : {selectedPI.gstin || '27AAKFT2876K1ZI'}
                          </div>
                          <div style={{ fontSize: '8px', color: '#000000' }}>
                            State: {selectedPI.state || selectedPI.placeOfSupply || '27-Maharashtra'}
                          </div>
                        </div>

                        {/* 4. Line Items Table with Unit column */}
                        <table style={{ width: '100%', borderCollapse: 'collapse', borderBottom: '1px solid #b8b8b8', fontSize: '8px', color: '#000000', flexShrink: 0 }}>
                          <thead>
                            <tr>
                              <th style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '3.5px 5px', width: '28px', textAlign: 'left', fontWeight: 700, background: '#ffffff' }}>#</th>
                              <th style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '3.5px 6px', textAlign: 'left', fontWeight: 700, background: '#ffffff' }}>Item name</th>
                              <th style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '3.5px 6px', width: '85px', textAlign: 'left', fontWeight: 700, background: '#ffffff' }}>HSN/ SAC</th>
                              <th style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '3.5px 6px', width: '60px', textAlign: 'right', fontWeight: 700, background: '#ffffff' }}>Quantity</th>
                              <th style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '3.5px 6px', width: '50px', textAlign: 'right', fontWeight: 700, background: '#ffffff' }}>Unit</th>
                              <th style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '3.5px 6px', width: '90px', textAlign: 'right', fontWeight: 700, background: '#ffffff' }}>Price/ Unit</th>
                              <th style={{ borderBottom: '1px solid #b8b8b8', padding: '3.5px 6px', width: '100px', textAlign: 'right', fontWeight: 700, background: '#ffffff' }}>Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(selectedPI.items || []).map((item, idx) => {
                              const itemTotal = Number(item.total != null ? item.total : (Number(item.qty || 0) * Number(item.unitPrice || item.rate || 0))) || 0;
                              return (
                                <tr key={item.id || idx}>
                                  <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '3.2px 5px', textAlign: 'left' }}>
                                    {idx + 1}
                                  </td>
                                  <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '3.2px 6px', fontWeight: 700 }}>
                                    {item.name || item.product || item.desc}
                                  </td>
                                  <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '3.2px 6px', textAlign: 'left' }}>
                                    {item.hsn || ''}
                                  </td>
                                  <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '3.2px 6px', textAlign: 'right' }}>
                                    {item.qty}
                                  </td>
                                  <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '3.2px 6px', textAlign: 'right' }}>
                                    {item.unit || '-'}
                                  </td>
                                  <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '3.2px 6px', textAlign: 'right' }}>
                                    ₹ {Number(item.unitPrice || item.rate || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                  <td style={{ borderBottom: '1px solid #b8b8b8', padding: '3.2px 6px', textAlign: 'right' }}>
                                    ₹ {itemTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                </tr>
                              );
                            })}
                            {/* Table Total Row directly follows items */}
                            <tr style={{ fontWeight: 700 }}>
                              <td style={{ borderRight: '1px solid #b8b8b8', padding: '3.5px 5px' }}></td>
                              <td style={{ borderRight: '1px solid #b8b8b8', padding: '3.5px 6px', textAlign: 'left' }}>Total</td>
                              <td style={{ borderRight: '1px solid #b8b8b8', padding: '3.5px 6px' }}></td>
                              <td style={{ borderRight: '1px solid #b8b8b8', padding: '3.5px 6px', textAlign: 'right' }}>
                                {totalQuantity}
                              </td>
                              <td style={{ borderRight: '1px solid #b8b8b8', padding: '3.5px 6px' }}></td>
                              <td style={{ borderRight: '1px solid #b8b8b8', padding: '3.5px 6px' }}></td>
                              <td style={{ padding: '3.5px 6px', textAlign: 'right' }}>
                                ₹ {calculatedSubtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                            </tr>
                          </tbody>
                        </table>

                        {/* 5. Middle Section: Words, Description & Amounts */}
                        <div className="preview-amounts-grid" style={{ display: 'grid', gridTemplateColumns: '62% 38%', borderBottom: '1px solid #b8b8b8', flexShrink: 0 }}>
                          {/* Left: Words + Description */}
                          <div>
                            {/* Proforma Invoice Amount in Words */}
                            <div style={{ padding: '5px 8px', borderBottom: '1px solid #b8b8b8' }}>
                              <div style={{ fontSize: '7.5px', color: '#000000' }}>Proforma Invoice Amount in Words</div>
                              <div style={{ fontSize: '8.5px', fontWeight: 700, color: '#000000', marginTop: '2px' }}>
                                INR {selectedPI.amountInWords || numberToIndianWords(calculatedTotal)}
                              </div>
                            </div>

                            {/* Description */}
                            <div style={{ padding: '6px 8px', fontSize: '7.8px', color: '#000000', lineHeight: '1.3' }}>
                              <div style={{ color: '#000000' }}>Description</div>
                              <div style={{ fontWeight: 700, marginTop: '2px' }}>
                                SERIAL NO. {selectedPI.spindleSerial || 'HMMXXVI (M77-002)'}
                              </div>
                              <div style={{ fontWeight: 700 }}>
                                CHALLAN NO. {selectedPI.challanNo || '049'}
                              </div>
                              <div style={{ fontWeight: 700 }}>
                                CHALLAN DATE. {selectedPI.challanDate || '18-08-2026'}
                              </div>
                              <div style={{ fontWeight: 700, marginTop: '2px' }}>
                                SCOPE OF WORK :
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', marginTop: '2px', fontSize: '7.4px', lineHeight: '1.5', fontWeight: 700 }}>
                                {(() => {
                                  const rawScope = Array.isArray(selectedPI.scopeOfWork)
                                    ? selectedPI.scopeOfWork
                                    : (selectedPI.scopeOfWork || `1. DISMENTAL\n2. CLEANING\n3. INSPECTION\n4. BEARING REPLACEMENT\n5. DRAWBAR HARDCHROME\n6. DRAWBAR RECONDITIONING\n7. DISC SPRING REPLACEMENT\n8. TAPER GRINDING\n9. SHAFT BALANCING\n10. DYNAMIC RUN TEST`).split('\n');
                                  return rawScope.map((line, idx) => (
                                    <div key={idx}>{line.trim()}</div>
                                  ));
                                })()}
                              </div>
                            </div>
                          </div>

                          {/* Right: Amounts & Tax Breakdown matching Proforma Invoice_27_TTB.pdf */}
                          <div style={{ borderLeft: '1px solid #b8b8b8', padding: '6px 10px', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ fontSize: '8px', color: '#000000', marginBottom: '4px', fontWeight: 600 }}>Amounts</div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8px', padding: '3.5px 0' }}>
                              <span>Sub Total</span>
                              <span>₹ {calculatedSubtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8px', padding: '3.5px 0' }}>
                              <span>Tax (18%)</span>
                              <span>₹ {calculatedTax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>

                            <div style={{ borderTop: '1px solid #b8b8b8', margin: '4px -10px' }} />

                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8.8px', fontWeight: 700, padding: '3px 0' }}>
                              <span>Total</span>
                              <span>₹ {calculatedTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>

                          </div>
                        </div>

                        {/* 6. HSN/SAC Tax Summary Table */}
                        <table style={{ width: '100%', borderCollapse: 'collapse', borderBottom: '1px solid #b8b8b8', fontSize: '7.8px', color: '#000000', flexShrink: 0 }}>
                          <thead>
                            <tr style={{ background: '#ffffff', borderBottom: '1px solid #b8b8b8' }}>
                              <th rowSpan={2} style={{ borderRight: '1px solid #b8b8b8', padding: '3px 4px', textAlign: 'center', verticalAlign: 'middle', fontWeight: 700, width: isInterState ? '22%' : '18%' }}>HSN/ SAC</th>
                              <th rowSpan={2} style={{ borderRight: '1px solid #b8b8b8', padding: '3px 6px', textAlign: 'center', verticalAlign: 'middle', fontWeight: 700, width: isInterState ? '24%' : '20%' }}>Taxable amount</th>
                              {!isInterState ? (
                                <>
                                  <th colSpan={2} style={{ borderRight: '1px solid #b8b8b8', padding: '3px 4px', textAlign: 'center', fontWeight: 700, width: '22%' }}>CGST</th>
                                  <th colSpan={2} style={{ borderRight: '1px solid #b8b8b8', padding: '3px 4px', textAlign: 'center', fontWeight: 700, width: '22%' }}>SGST</th>
                                </>
                              ) : (
                                <th colSpan={2} style={{ borderRight: '1px solid #b8b8b8', padding: '3px 4px', textAlign: 'center', fontWeight: 700, width: '30%' }}>IGST</th>
                              )}
                              <th rowSpan={2} style={{ padding: '3px 6px', textAlign: 'center', verticalAlign: 'middle', fontWeight: 700, width: isInterState ? '24%' : '18%' }}>Total Tax Amount</th>
                            </tr>
                            <tr style={{ background: '#ffffff', borderBottom: '1px solid #b8b8b8' }}>
                              {!isInterState ? (
                                <>
                                  <th style={{ borderRight: '1px solid #b8b8b8', padding: '2px 4px', textAlign: 'center', fontWeight: 700 }}>Rate</th>
                                  <th style={{ borderRight: '1px solid #b8b8b8', padding: '2px 4px', textAlign: 'center', fontWeight: 700 }}>Amount</th>
                                  <th style={{ borderRight: '1px solid #b8b8b8', padding: '2px 4px', textAlign: 'center', fontWeight: 700 }}>Rate</th>
                                  <th style={{ borderRight: '1px solid #b8b8b8', padding: '2px 4px', textAlign: 'center', fontWeight: 700 }}>Amount</th>
                                </>
                              ) : (
                                <>
                                  <th style={{ borderRight: '1px solid #b8b8b8', padding: '2px 4px', textAlign: 'center', fontWeight: 700, width: '14%' }}>Rate</th>
                                  <th style={{ borderRight: '1px solid #b8b8b8', padding: '2px 6px', textAlign: 'center', fontWeight: 700, width: '16%' }}>Amount</th>
                                </>
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {hsnBreakdown.map((row, idx) => {
                              const cgstAmt = Math.round(row.taxable * 0.09);
                              const sgstAmt = Math.round(row.taxable * 0.09);
                              const igstAmt = Math.round(row.taxable * 0.18);
                              const totalTax = isInterState ? igstAmt : (cgstAmt + sgstAmt);
                              return (
                                <tr key={idx}>
                                  <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '2.5px 6px', textAlign: 'left' }}>
                                    {row.hsn || ''}
                                  </td>
                                  <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '2.5px 6px', textAlign: 'right' }}>
                                    ₹ {Number(row.taxable || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                  {!isInterState ? (
                                    <>
                                      <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '2.5px 4px', textAlign: 'right' }}>9%</td>
                                      <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '2.5px 4px', textAlign: 'right' }}>
                                        ₹ {cgstAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                      </td>
                                      <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '2.5px 4px', textAlign: 'right' }}>9%</td>
                                      <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '2.5px 4px', textAlign: 'right' }}>
                                        ₹ {sgstAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                      </td>
                                    </>
                                  ) : (
                                    <>
                                      <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '2.5px 6px', textAlign: 'right' }}>
                                        {row.rate || '18%'}
                                      </td>
                                      <td style={{ borderBottom: '1px solid #b8b8b8', borderRight: '1px solid #b8b8b8', padding: '2.5px 6px', textAlign: 'right' }}>
                                        ₹ {igstAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                      </td>
                                    </>
                                  )}
                                  <td style={{ borderBottom: '1px solid #b8b8b8', padding: '2.5px 6px', textAlign: 'right' }}>
                                    ₹ {totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                </tr>
                              );
                            })}
                            {/* HSN Table Total */}
                            <tr style={{ fontWeight: 700 }}>
                              <td style={{ borderRight: '1px solid #b8b8b8', padding: '3px 6px', textAlign: 'right' }}>Total</td>
                              <td style={{ borderRight: '1px solid #b8b8b8', padding: '3px 6px', textAlign: 'right' }}>
                                ₹ {calculatedSubtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                              {!isInterState ? (
                                <>
                                  <td style={{ borderRight: '1px solid #b8b8b8', padding: '3px 4px', textAlign: 'right' }}></td>
                                  <td style={{ borderRight: '1px solid #b8b8b8', padding: '3px 4px', textAlign: 'right' }}>
                                    ₹ {calculatedCgst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                  <td style={{ borderRight: '1px solid #b8b8b8', padding: '3px 4px', textAlign: 'right' }}></td>
                                  <td style={{ borderRight: '1px solid #b8b8b8', padding: '3px 4px', textAlign: 'right' }}>
                                    ₹ {calculatedSgst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td style={{ borderRight: '1px solid #b8b8b8', padding: '3px 4px', textAlign: 'right' }}></td>
                                  <td style={{ borderRight: '1px solid #b8b8b8', padding: '3px 6px', textAlign: 'right' }}>
                                    ₹ {calculatedIgst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </td>
                                </>
                              )}
                              <td style={{ padding: '3px 6px', textAlign: 'right' }}>
                                ₹ {calculatedTax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                            </tr>
                          </tbody>
                        </table>

                        {/* 7. Bottom Section: Bank Details, Terms, and Signatory (3 Columns) */}
                        <div className="preview-footer-grid" style={{ display: 'grid', gridTemplateColumns: '29% 41% 30%', fontSize: '7.2px', color: '#000000', flex: 1, minHeight: 0 }}>
                          {/* Col 1: Bank Details */}
                          <div style={{ padding: '8px 10px', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ fontWeight: 700, fontSize: '8.5px', marginBottom: '6px' }}>Bank Details</div>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                              <UpiQrCode
                                amount={calculatedTotal}
                                quoteNo={selectedPI.proformaNo || selectedPI.piNumber || selectedPI.id}
                                upiId={selectedPI.bankDetails?.upiId || selectedPI.upiId || getActiveUpiId()}
                                payeeName={selectedPI.bankDetails?.accountName || 'GENERAL PRECISION SPINDLES'}
                                size={48}
                                onNotify={onNotify}
                              />

                              <div style={{ fontSize: '7.4px', lineHeight: '1.45' }}>
                                <div style={{ marginBottom: '4px' }}>Name : ICICI BANK LIMITED, PUNE<br />NANDED CITY</div>
                                <div style={{ marginBottom: '4px' }}>Account No. : 349105000701</div>
                                <div style={{ marginBottom: '4px' }}>IFSC code : ICIC0003491</div>
                                <div style={{ marginBottom: '4px' }}>
                                  UPI ID : <span className="mono" style={{ color: '#7A1F3D', fontWeight: 600 }}>{selectedPI.bankDetails?.upiId || selectedPI.upiId || getActiveUpiId()}</span>
                                </div>
                                <div>Account holder's name : GENERAL<br />PRECISION SPINDLES</div>
                              </div>
                            </div>
                          </div>

                          {/* Col 2: Terms and conditions */}
                          <div style={{ borderLeft: '1px solid #b8b8b8', padding: '8px 10px' }}>
                            <div style={{ fontWeight: 700, fontSize: '8.5px', marginBottom: '6px' }}>Terms and conditions</div>
                            <div style={{ fontSize: '8px', lineHeight: '1.5', color: '#000000', whiteSpace: 'pre-wrap' }}>
                              {selectedPI.terms || 'Thanks for doing business with us!'}
                            </div>
                          </div>

                          {/* Col 3: Signatory */}
                          <div style={{ borderLeft: '1px solid #b8b8b8', padding: '8px 10px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', boxSizing: 'border-box' }}>
                            <div style={{ fontSize: '8px', fontWeight: 400, textAlign: 'center' }}>
                              For : GENERAL PRECISION SPINDLES
                            </div>
                            <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '8.5px', paddingBottom: '8px' }}>
                              Authorized Signatory
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* CREATE / EDIT PROFORMA INVOICE MODAL (With Approved Quotation Auto-Fill) */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', paddingRight: '20px', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontWeight: 700, fontSize: '14px' }}>{editingPIId ? `Edit Proforma Invoice: ${formState.piNumber || editingPIId}` : "Create Proforma Invoice"}</span>
            {!editingPIId && (
              <button
                onClick={handleResetForm}
                title="Clear all form fields to start fresh"
                style={{
                  background: 'var(--bg-surface-subtle)',
                  border: '1px solid var(--border-color)',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: 'var(--text-main)',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.borderColor = 'var(--danger-light)' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-surface-subtle)'; e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.borderColor = 'var(--border-color)' }}
              >
                <RefreshCw size={12} />
                <span>Reset / Clear Form</span>
              </button>
            )}
          </div>
        }
        maxWidth="860px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Total: <strong className="mono" style={{ color: '#7A1F3D', fontSize: '14px' }}>₹{formCalculations.grandTotal.toLocaleString('en-IN')}</strong> (Incl. 18% GST)
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsCreateModalOpen(false)}
              >
                Discard
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleSavePI(false)}
                title="Generate and save Proforma Invoice"
                style={{ fontWeight: 600, background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', border: 'none', color: '#fff', gap: '6px' }}
              >
                <FileCheck size={14} />
                <span>{editingPIId ? "Update Proforma Invoice" : "Generate Proforma Invoice"}</span>
              </button>
            </div>
          </div>
        }
      >
        <form onSubmit={(e) => { e.preventDefault(); handleSavePI(false); }} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Mode 1: Import from Approved Quotations (Available in creation mode) */}
          {!editingPIId && (
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '6px', padding: '12px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#166534', fontWeight: 700, fontSize: '12.5px' }}>
                  <FileCheck size={16} color="#16a34a" />
                  <span>Import from Approved Quotation (Automatic Auto-Fill)</span>
                </div>
                {selectedQuoteId && (
                  <span className="badge" style={{ background: '#dcfce7', color: '#15803d', fontSize: '11px', fontWeight: 600 }}>
                    Linked: {selectedQuoteId}
                  </span>
                )}
              </div>

              <CustomSelect
                searchable={true}
                options={approvedQuotations.map(q => ({
                  value: q.id,
                  label: `${q.id} - ${q.customer}`,
                  subtext: `₹${Number(q.totalAmount || 0).toLocaleString('en-IN')}`
                }))}
                value={selectedQuoteId}
                onChange={(val) => handleSelectApprovedQuotation(val)}
                placeholder="Search approved quotation by customer name or ID..."
              />
              {approvedQuotations.length === 0 ? (
                <div style={{ fontSize: '11px', color: '#15803d', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Info size={12} />
                  <span>No approved quotations found in system right now. You can create a Proforma Invoice standalone directly below!</span>
                </div>
              ) : (
                <div style={{ fontSize: '11px', color: '#15803d', marginTop: '4px' }}>
                  Selecting an approved quotation instantly imports customer details, spindle specifications, scope of work, and line items.
                </div>
              )}
            </div>
          )}

          {/* Customer & Invoice Coordinates */}
          <div style={{ border: '1px solid var(--border-color)', borderRadius: '6px', padding: '14px', background: '#ffffff' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', color: '#7A1F3D', fontWeight: 700, fontSize: '12.5px' }}>
              <Building2 size={15} />
              <span>Customer Information & Invoice Details</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '10px' }}>
              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Customer Name (Preset or Custom)</label>
                <input
                  list="pi-customer-presets"
                  className="form-control"
                  value={formState.customer}
                  onChange={(e) => handleCustomerSelect(e.target.value)}
                  placeholder="e.g. T T B TOOLING"
                  required
                />
                <datalist id="pi-customer-presets">
                  {PRESET_CUSTOMERS.map(c => <option key={c.name} value={c.name} />)}
                </datalist>
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Customer Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={formState.customerEmail}
                  onChange={(e) => setFormState(prev => ({ ...prev, customerEmail: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Contact No.</label>
                <input
                  type="text"
                  className="form-control mono"
                  value={formState.customerContact}
                  onChange={(e) => setFormState(prev => ({ ...prev, customerContact: e.target.value }))}
                  placeholder="e.g. 9975108709"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '10px' }}>
              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Customer Address</label>
                <input
                  type="text"
                  className="form-control"
                  value={formState.billingAddress}
                  onChange={(e) => setFormState(prev => ({ ...prev, billingAddress: e.target.value }))}
                />
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Customer GSTIN</label>
                <input
                  type="text"
                  className="form-control mono"
                  value={formState.gstin}
                  onChange={(e) => setFormState(prev => ({ ...prev, gstin: e.target.value.toUpperCase() }))}
                  placeholder="27AAKFT2876K1ZI"
                />
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Place of Supply / State</label>
                <select
                  className="form-control"
                  value={formState.placeOfSupply}
                  onChange={(e) => setFormState(prev => ({ ...prev, placeOfSupply: e.target.value }))}
                >
                  <option value="27-Maharashtra">27-Maharashtra (CGST 9% + SGST 9%)</option>
                  <option value="23-Madhya Pradesh">23-Madhya Pradesh (IGST 18%)</option>
                  <option value="24-Gujarat">24-Gujarat (IGST 18%)</option>
                  <option value="29-Karnataka">29-Karnataka (IGST 18%)</option>
                  <option value="33-Tamil Nadu">33-Tamil Nadu (IGST 18%)</option>
                  <option value="36-Telangana">36-Telangana (IGST 18%)</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>PI Number</label>
                <input
                  type="text"
                  className="form-control mono"
                  value={formState.piNumber}
                  onChange={(e) => setFormState(prev => ({ ...prev, piNumber: e.target.value }))}
                  placeholder="27"
                  required
                />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>PI Date</label>
                <input
                  type="text"
                  className="form-control mono"
                  value={formState.piDate}
                  onChange={(e) => setFormState(prev => ({ ...prev, piDate: e.target.value }))}
                />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Valid Until</label>
                <input
                  type="text"
                  className="form-control mono"
                  value={formState.validUntil}
                  onChange={(e) => setFormState(prev => ({ ...prev, validUntil: e.target.value }))}
                />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Sales Order / PO Ref</label>
                <input
                  type="text"
                  className="form-control mono"
                  value={formState.salesOrder}
                  onChange={(e) => setFormState(prev => ({ ...prev, salesOrder: e.target.value }))}
                  placeholder="e.g. SO-2026-027"
                />
              </div>
            </div>
          </div>

          {/* Spindle Details & Scope of Work */}
          <div style={{ border: '1px solid var(--border-color)', borderRadius: '6px', padding: '14px', background: '#ffffff' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', color: '#7A1F3D', fontWeight: 700, fontSize: '12.5px' }}>
              <ShieldCheck size={15} />
              <span>Spindle Specifications, Challan & Scope of Work</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '10px' }}>
              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Spindle Serial No.</label>
                <input
                  type="text"
                  className="form-control mono"
                  value={formState.spindleSerial}
                  onChange={(e) => setFormState(prev => ({ ...prev, spindleSerial: e.target.value }))}
                  placeholder="e.g. HMMXXVI (M77-002)"
                />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Challan No.</label>
                <input
                  type="text"
                  className="form-control mono"
                  value={formState.challanNo}
                  onChange={(e) => setFormState(prev => ({ ...prev, challanNo: e.target.value }))}
                  placeholder="049"
                />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '11px' }}>Challan Date</label>
                <input
                  type="text"
                  className="form-control mono"
                  value={formState.challanDate}
                  onChange={(e) => setFormState(prev => ({ ...prev, challanDate: e.target.value }))}
                  placeholder="18-08-2026"
                />
              </div>
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '11px' }}>Scope of Work (Numbered List)</label>
              <textarea
                className="form-control"
                rows={4}
                value={formState.scopeOfWork}
                onChange={(e) => setFormState(prev => ({ ...prev, scopeOfWork: e.target.value }))}
                style={{ fontSize: '11.5px', fontFamily: 'monospace' }}
              />
            </div>
          </div>

          {/* Line Items Table */}
          <div style={{ border: '1px solid var(--border-color)', borderRadius: '6px', padding: '14px', background: '#ffffff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, fontSize: '12.5px', color: '#7A1F3D' }}>Line Items (7-Column Format)</span>
                <span className="mobile-only-inline" style={{ fontSize: '10px', color: 'var(--text-muted)', fontStyle: 'italic' }}>(Swipe to edit items →)</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleAddItem}
              >
                <Plus size={12} />
                <span>Add Item</span>
              </button>
            </div>

            <div className="table-responsive sales-items-table-wrapper" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <table style={{ width: '100%', minWidth: '580px', fontSize: '11.5px', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={{ padding: '6px 8px', textAlign: 'left' }}>Item name</th>
                    <th style={{ padding: '6px 8px', width: '90px', textAlign: 'center' }}>HSN/ SAC</th>
                    <th style={{ padding: '6px 8px', width: '60px', textAlign: 'center' }}>Qty</th>
                    <th style={{ padding: '6px 8px', width: '60px', textAlign: 'right' }}>Unit</th>
                    <th style={{ padding: '6px 8px', width: '100px', textAlign: 'right' }}>Price/ Unit (₹)</th>
                    <th style={{ padding: '6px 8px', width: '100px', textAlign: 'right' }}>Amount (₹)</th>
                    <th style={{ padding: '6px 8px', width: '35px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {formState.items.map((it) => {
                    const lineVal = (Number(it.qty) || 0) * (Number(it.unitPrice || it.rate) || 0);
                    return (
                      <tr key={it.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '6px 4px' }}>
                          <input
                            type="text"
                            className="form-control"
                            style={{ height: '28px', fontSize: '11.5px' }}
                            value={it.name}
                            onChange={(e) => handleItemChange(it.id, 'name', e.target.value)}
                            placeholder="Item description"
                            required
                          />
                        </td>
                        <td style={{ padding: '6px 4px' }}>
                          <input
                            type="text"
                            className="form-control mono"
                            style={{ height: '28px', fontSize: '11.5px', textAlign: 'center' }}
                            value={it.hsn}
                            onChange={(e) => handleItemChange(it.id, 'hsn', e.target.value)}
                            placeholder="84669390"
                          />
                        </td>
                        <td style={{ padding: '6px 4px' }}>
                          <input
                            type="number"
                            min="1"
                            className="form-control mono"
                            style={{ height: '28px', fontSize: '11.5px', textAlign: 'center' }}
                            value={it.qty}
                            onChange={(e) => handleItemChange(it.id, 'qty', e.target.value)}
                          />
                        </td>
                        <td style={{ padding: '6px 4px' }}>
                          <input
                            type="text"
                            className="form-control mono"
                            style={{ height: '28px', fontSize: '11.5px', textAlign: 'right' }}
                            value={it.unit}
                            onChange={(e) => handleItemChange(it.id, 'unit', e.target.value)}
                            placeholder="-"
                          />
                        </td>
                        <td style={{ padding: '6px 4px' }}>
                          <input
                            type="number"
                            min="0"
                            className="form-control mono"
                            style={{ height: '28px', fontSize: '11.5px', textAlign: 'right' }}
                            value={it.unitPrice}
                            onChange={(e) => handleItemChange(it.id, 'unitPrice', e.target.value)}
                          />
                        </td>
                        <td className="mono" style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 600 }}>
                          ₹{lineVal.toLocaleString('en-IN')}
                        </td>
                        <td style={{ padding: '6px 2px', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(it.id)}
                            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                            title="Remove row"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Calculations Summary */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
              <div style={{ width: 'min(100%, 280px)', background: '#F8FAF9', padding: '10px 14px', borderRadius: '4px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Sub Total:</span>
                  <span className="mono">₹{formCalculations.subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Tax (18%):</span>
                  <span className="mono">₹{(formCalculations.cgst + formCalculations.sgst + formCalculations.igst).toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '4px', marginTop: '2px', fontWeight: 800, color: 'var(--primary)', fontSize: '13px' }}>
                  <span>Grand Total:</span>
                  <span className="mono">₹{formCalculations.grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={Boolean(piToDelete)}
        onClose={() => setPiToDelete(null)}
        title="Delete Proforma Invoice"
        maxWidth="450px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', width: '100%', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setPiToDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleDeletePI}
              disabled={isDeleting}
              style={{
                background: '#dc2626',
                borderColor: '#dc2626',
                color: '#ffffff',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {isDeleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
              <span>{isDeleting ? 'Deleting...' : 'Delete Permanently'}</span>
            </button>
          </div>
        }
      >
        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', padding: '6px 0' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <AlertCircle size={20} color="#dc2626" />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '14px', color: '#1e293b', marginBottom: '6px' }}>
              Confirm Proforma Invoice Deletion
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', lineHeight: '1.45', margin: 0 }}>
              Are you sure you want to delete Proforma Invoice <strong className="mono" style={{ color: '#000000' }}>{piToDelete?.piNumber || piToDelete?.id}</strong> for <strong>{piToDelete?.customer}</strong>?
            </p>
            <p style={{ fontSize: '11.5px', color: '#dc2626', marginTop: '8px', marginBottom: 0, fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <AlertTriangle size={12} />
              <span>This will remove the proforma record and all associated line items.</span>
            </p>
          </div>
        </div>
      </Modal>

      {/* OUTLOOK EMAIL COMPOSER (Transmitting email updates status to 'Sent') */}
      {isEmailComposerOpen && emailDoc && (
        <OutlookEmailComposer
          isOpen={isEmailComposerOpen}
          onClose={() => setIsEmailComposerOpen(false)}
          documentData={emailDoc}
          documentType="invoice"
          onSent={handleEmailSent}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
