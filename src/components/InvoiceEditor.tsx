import React, { useState, useEffect, useRef } from 'react';
import { Invoice, ShippingMethod, InvoiceStatus, BDTCharge } from '../types';
import { ArrowLeft, Save, Printer, Package, Download, Loader2, Plus, Trash2 } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface InvoiceEditorProps {
  invoice?: Invoice;
  onSave: (invoice: Invoice) => void;
  onCancel: () => void;
}

const initialBDTCharges: BDTCharge[] = [
  { id: '1', name: 'DELIVERY ORDER', units: 0, amount_usd: 0, exchange_rate: 0, amount_bdt: 0 },
  { id: '2', name: 'VAT ON DELIVERY ORDER', units: 0, amount_usd: 0, exchange_rate: 0, amount_bdt: 0 },
  { id: '3', name: 'ADMINISTRATION', units: 0, amount_usd: 0, exchange_rate: 0, amount_bdt: 0 },
  { id: '4', name: 'DG CHARGE', units: 0, amount_usd: 0, exchange_rate: 0, amount_bdt: 0 },
  { id: '5', name: 'SURVEY AND INSPECTION', units: 0, amount_usd: 0, exchange_rate: 0, amount_bdt: 0 },
  { id: '6', name: 'ISPS (INTERNATIONAL SHIP AND PORT SECURITY)', units: 0, amount_usd: 0, exchange_rate: 0, amount_bdt: 0 },
  { id: '7', name: 'CMC (CONTAINER MONITORING CHARGE)', units: 0, amount_usd: 0, exchange_rate: 0, amount_bdt: 0 },
  { id: '8', name: 'FIRE PERMISSION', units: 0, amount_usd: 0, exchange_rate: 0, amount_bdt: 0 },
  { id: '9', name: 'DETENTION', units: 0, amount_usd: 0, exchange_rate: 0, amount_bdt: 0 },
  { id: '10', name: 'DAMAGE', units: 0, amount_usd: 0, exchange_rate: 0, amount_bdt: 0 },
  { id: '11', name: 'MISCELLANEOUS', units: 0, amount_usd: 0, exchange_rate: 0, amount_bdt: 0 },
];

const initialInvoice: Invoice = {
  invoice_number: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
  date: new Date().toISOString().split('T')[0],
  sender_name: '',
  sender_address: '',
  sender_contact: '',
  receiver_name: '',
  receiver_address: '',
  receiver_contact: '',
  origin: '',
  destination: '',
  weight: 0,
  shipping_method: 'air',
  tracking_number: '',
  notes: '',
  status: 'pending',
  total_amount: 0,
  items: [],
  bdt_charges: [...initialBDTCharges],
  currency: 'BDT',
  exchange_rate: 1,
  vat_rate: 0,
  vat_amount: 0,
  gross_weight: 0,
  net_weight: 0,
  dimensions: '',
  volume: 0,
  units_count: 0,
  packaging_type: '',
  bl_no: '',
  container_no: '',
  package_info: '',
  freight_terms: '',
  valid_up_to: new Date().toISOString().split('T')[0],
  file_ref: '',
  vessel_name: '',
  voy_no: '',
  reg_no: '',
  container_type: '',
  security_charge: 0,
};

export default function InvoiceEditor({ invoice: existingInvoice, onSave, onCancel }: InvoiceEditorProps) {
  const [invoice, setInvoice] = useState<Invoice>(existingInvoice || initialInvoice);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    // Small delay to ensure any pending UI updates are rendered
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleDownloadPDF = async () => {
    if (!invoiceRef.current) return;
    
    setIsGeneratingPDF(true);
    try {
      // Wait a bit for any layout shifts to settle
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const element = invoiceRef.current;
      const canvas = await html2canvas(element, {
        scale: 4, // Very high scale for crispness
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 1024, // Standard desktop width for consistent layout
        onclone: (clonedDoc) => {
          const clonedElement = clonedDoc.querySelector('.print-container') as HTMLElement;
          if (clonedElement) {
            clonedElement.style.boxShadow = 'none';
            clonedElement.style.border = 'none';
            clonedElement.style.padding = '40px'; // Add some padding for the PDF
          }

          // Force hide all no-print elements in the clone
          const noPrintElements = clonedDoc.querySelectorAll('.no-print');
          noPrintElements.forEach(el => (el as HTMLElement).style.display = 'none');

          // Replace inputs and selects with plain text for a cleaner look
          const inputs = clonedDoc.querySelectorAll('input, select, textarea');
          inputs.forEach(input => {
            const el = input as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
            const parent = el.parentElement;
            if (parent) {
              const span = clonedDoc.createElement('span');
              const placeholder = (el as HTMLInputElement | HTMLTextAreaElement).placeholder || '';
              span.textContent = el.value || (placeholder && placeholder !== ' ' ? '' : '');
              
              // Copy some basic styles to maintain look
              const style = window.getComputedStyle(el);
              span.style.fontSize = style.fontSize;
              span.style.fontWeight = '600'; // Make values slightly bolder for clarity
              span.style.fontFamily = style.fontFamily;
              span.style.color = style.color.includes('oklch') ? '#111827' : style.color;
              span.style.display = 'block'; // Force block display to prevent horizontal overlap
              span.style.marginTop = '2px'; // Add a tiny gap between label and value
              span.style.minHeight = '1.2em';
              span.style.lineHeight = '1.4';
              span.style.wordBreak = 'break-word'; // Prevent long text from overflowing its container
              
              // Also ensure the label is block-level to force the span below it
              const label = parent.querySelector('label');
              if (label) {
                label.style.display = 'block';
                label.style.marginBottom = '2px';
              }
              
              parent.replaceChild(span, el);
            }
          });

          // Fix oklch colors in the entire clone
          const allElements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i] as HTMLElement;
            const style = window.getComputedStyle(el);
            
            if (style.backgroundColor.includes('oklch')) el.style.backgroundColor = '#ffffff';
            if (style.color.includes('oklch')) el.style.color = '#111827';
            if (style.borderColor.includes('oklch')) el.style.borderColor = '#e5e7eb';
            
            // Prevent text cutting by ensuring enough line height
            if (el.innerText && el.children.length === 0) {
              el.style.lineHeight = '1.5';
            }
          }
        }
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      
      const finalWidth = imgWidth * ratio;
      const finalHeight = imgHeight * ratio;
      
      // Center the image on the PDF page
      const x = (pdfWidth - finalWidth) / 2;
      const y = 10; // Small top margin

      pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight, undefined, 'FAST');
      pdf.save(`${invoice.invoice_number || 'invoice'}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try the Print option instead.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  useEffect(() => {
    if (existingInvoice) {
      setInvoice({
        ...existingInvoice,
        bdt_charges: existingInvoice.bdt_charges || [...initialBDTCharges]
      });
    }
  }, [existingInvoice]);

  const handleInvoiceChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setInvoice(prev => ({ ...prev, [name]: value }));
  };

  const handleVatChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rate = parseFloat(e.target.value) || 0;
    const subtotal = (invoice.bdt_charges || []).reduce((sum, c) => sum + (c.amount_bdt || 0), 0);
    const vatAmount = subtotal * rate / 100;
    const totalAmount = subtotal + vatAmount;

    setInvoice(prev => ({
      ...prev,
      vat_rate: rate,
      vat_amount: vatAmount,
      total_amount: totalAmount
    }));
  };

  const handleBDTChargeChange = (index: number, field: keyof BDTCharge, value: any) => {
    const newCharges = [...(invoice.bdt_charges || [])];
    const charge = { ...newCharges[index], [field]: value };
    
    if (field === 'units' || field === 'amount_usd' || field === 'exchange_rate') {
      charge.amount_bdt = (charge.units || 0) * (charge.amount_usd || 0) * (charge.exchange_rate || 0);
    }
    
    newCharges[index] = charge;
    
    const subtotal = newCharges.reduce((sum, c) => sum + (c.amount_bdt || 0), 0);
    const vatAmount = subtotal * (invoice.vat_rate || 0) / 100;
    const totalAmount = subtotal + vatAmount;

    setInvoice(prev => ({ 
      ...prev, 
      bdt_charges: newCharges,
      total_amount: totalAmount,
      vat_amount: vatAmount
    }));
  };

  const handleAddBDTCharge = () => {
    const newCharge: BDTCharge = {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      units: 0,
      amount_usd: 0,
      exchange_rate: 0,
      amount_bdt: 0
    };
    setInvoice(prev => ({
      ...prev,
      bdt_charges: [...(prev.bdt_charges || []), newCharge]
    }));
  };

  const handleRemoveBDTCharge = (index: number) => {
    const newCharges = [...(invoice.bdt_charges || [])];
    newCharges.splice(index, 1);
    
    const subtotal = newCharges.reduce((sum, c) => sum + (c.amount_bdt || 0), 0);
    const vatAmount = subtotal * (invoice.vat_rate || 0) / 100;
    const totalAmount = subtotal + vatAmount;

    setInvoice(prev => ({
      ...prev,
      bdt_charges: newCharges,
      total_amount: totalAmount,
      vat_amount: vatAmount
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(invoice);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print">
        <button
          onClick={onCancel}
          className="flex items-center gap-2 text-sm font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to list
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadPDF}
            disabled={isGeneratingPDF}
            className="flex items-center gap-2 px-4 py-2 border border-[#E5E7EB] bg-white text-[#4B5563] rounded-lg text-sm font-medium hover:bg-[#F9FAFB] transition-colors disabled:opacity-50"
          >
            {isGeneratingPDF ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Download PDF
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 border border-[#E5E7EB] bg-white text-[#4B5563] rounded-lg text-sm font-medium hover:bg-[#F9FAFB] transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 px-4 py-2 bg-[#111827] text-white rounded-lg text-sm font-medium hover:bg-[#1F2937] transition-colors shadow-sm"
          >
            <Save className="w-4 h-4" />
            Save Invoice
          </button>
        </div>
      </div>

      <div 
        ref={invoiceRef}
        className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm print:shadow-none print:border-none print-container"
      >
        <form onSubmit={handleSubmit} className="p-8 space-y-12 print:p-12">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between gap-8">
            <div className="space-y-4 flex-1">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#111827] rounded-xl flex items-center justify-center">
                  <Package className="text-white w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">INVOICE</h1>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-[#9CA3AF] uppercase font-semibold">Number</span>
                    <input
                      type="text"
                      name="invoice_number"
                      value={invoice.invoice_number}
                      onChange={handleInvoiceChange}
                      className="text-sm font-bold border-b border-transparent hover:border-[#E5E7EB] focus:border-[#111827] focus:outline-none transition-all w-24"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#9CA3AF] uppercase font-semibold">Date</span>
                <input
                  type="date"
                  name="date"
                  value={invoice.date}
                  onChange={handleInvoiceChange}
                  className="text-sm border border-[#E5E7EB] rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#111827]/10"
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#9CA3AF] uppercase font-semibold">Status</span>
                <select
                  name="status"
                  value={invoice.status}
                  onChange={handleInvoiceChange}
                  className="text-xs font-bold uppercase tracking-wider border border-[#E5E7EB] rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#111827]/10"
                >
                  <option value="pending">Pending</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          {/* Address Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest border-b border-[#E5E7EB] pb-1">Sender Details</h3>
              <div className="space-y-1">
                <input
                  type="text"
                  name="sender_name"
                  placeholder="Company / Name"
                  value={invoice.sender_name}
                  onChange={handleInvoiceChange}
                  className="w-full text-sm font-medium placeholder:text-[#D1D5DB] focus:outline-none"
                />
                <textarea
                  name="sender_address"
                  placeholder="Address"
                  value={invoice.sender_address}
                  onChange={handleInvoiceChange}
                  rows={3}
                  className="w-full text-sm placeholder:text-[#D1D5DB] focus:outline-none resize-none"
                />
                <input
                  type="text"
                  name="sender_contact"
                  placeholder="Contact Info"
                  value={invoice.sender_contact}
                  onChange={handleInvoiceChange}
                  className="w-full text-sm placeholder:text-[#D1D5DB] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest border-b border-[#E5E7EB] pb-1">Receiver Details</h3>
              <div className="space-y-1">
                <input
                  type="text"
                  name="receiver_name"
                  placeholder="Company / Name"
                  value={invoice.receiver_name}
                  onChange={handleInvoiceChange}
                  className="w-full text-sm font-medium placeholder:text-[#D1D5DB] focus:outline-none"
                />
                <textarea
                  name="receiver_address"
                  placeholder="Address"
                  value={invoice.receiver_address}
                  onChange={handleInvoiceChange}
                  rows={3}
                  className="w-full text-sm placeholder:text-[#D1D5DB] focus:outline-none resize-none"
                />
                <input
                  type="text"
                  name="receiver_contact"
                  placeholder="Contact Info"
                  value={invoice.receiver_contact}
                  onChange={handleInvoiceChange}
                  className="w-full text-sm placeholder:text-[#D1D5DB] focus:outline-none"
                />
                <div className="pt-4 space-y-3 border-t border-[#E5E7EB]">
                </div>
              </div>
            </div>
          </div>

          {/* Logistics Table Section */}
          <div className="space-y-4 mt-12">
            <div className="flex justify-between items-center">
              <div className="text-sm font-bold">To,</div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider">FILE REF:</span>
                <input
                  type="text"
                  name="file_ref"
                  value={invoice.file_ref || ''}
                  onChange={handleInvoiceChange}
                  className="text-sm font-bold border-b border-[#E5E7EB] focus:border-[#111827] focus:outline-none w-48 bg-transparent"
                  placeholder="REF #"
                />
              </div>
            </div>

            <div className="bg-transparent p-4 rounded-xl border border-[#E5E7EB] grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Vessel Name</label>
                <input
                  type="text"
                  name="vessel_name"
                  value={invoice.vessel_name || ''}
                  onChange={handleInvoiceChange}
                  className="w-full text-sm bg-transparent focus:outline-none font-medium uppercase"
                  placeholder="Vessel Name"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Voy. No</label>
                <input
                  type="text"
                  name="voy_no"
                  value={invoice.voy_no || ''}
                  onChange={handleInvoiceChange}
                  className="w-full text-sm bg-transparent focus:outline-none font-medium uppercase"
                  placeholder="Voy. No"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Reg. No</label>
                <input
                  type="text"
                  name="reg_no"
                  value={invoice.reg_no || ''}
                  onChange={handleInvoiceChange}
                  className="w-full text-sm bg-transparent focus:outline-none font-medium uppercase"
                  placeholder="Reg. No"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Type</label>
                <input
                  type="text"
                  name="container_type"
                  value={invoice.container_type || ''}
                  onChange={handleInvoiceChange}
                  className="w-full text-sm bg-transparent focus:outline-none font-medium uppercase"
                  placeholder="Type"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Security Charge</label>
                <input
                  type="number"
                  name="security_charge"
                  value={invoice.security_charge || ''}
                  onChange={handleInvoiceChange}
                  className="w-full text-sm bg-transparent focus:outline-none font-medium"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>

          {/* Shipping & Reference Numbers */}
          <div className="bg-transparent p-4 rounded-xl border border-[#E5E7EB] grid grid-cols-1 md:grid-cols-1 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Airway Bill (AWB)</label>
              <input
                type="text"
                name="awb_number"
                value={invoice.awb_number || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
                placeholder="AWB #"
              />
            </div>
          </div>

          {/* Shipping Details */}
          <div className="bg-transparent p-4 rounded-xl border border-[#E5E7EB] grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Origin</label>
              <input
                type="text"
                name="origin"
                value={invoice.origin}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Destination</label>
              <select
                name="destination"
                value={invoice.destination}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              >
                <option value="">Select Destination</option>
                <option value="Chittagong Sea Port, Dhaka">Chittagong Sea Port, Dhaka</option>
                <option value="ICD Kamalapur, Dhaka">ICD Kamalapur, Dhaka</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Shipping Method</label>
              <select
                name="shipping_method"
                value={invoice.shipping_method}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium capitalize"
              >
                <option value="air">Air</option>
                <option value="sea">Sea</option>
                <option value="road">Road</option>
                <option value="land">Land</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Valid Up To</label>
              <input
                type="date"
                name="valid_up_to"
                value={invoice.valid_up_to || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              />
            </div>
          </div>

          {/* Cargo Details */}
          <div className="bg-transparent p-4 rounded-xl border border-[#E5E7EB] grid grid-cols-2 md:grid-cols-6 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Gross Weight (kg)</label>
              <input
                type="number"
                name="gross_weight"
                value={invoice.gross_weight || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Net Weight (kg)</label>
              <input
                type="number"
                name="net_weight"
                value={invoice.net_weight || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Dimensions</label>
              <input
                type="text"
                name="dimensions"
                value={invoice.dimensions || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
                placeholder="L x W x H"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">CBM (m³)</label>
              <input
                type="number"
                name="volume"
                value={invoice.volume || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Units Count</label>
              <input
                type="number"
                name="units_count"
                value={invoice.units_count || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Packaging</label>
              <select
                name="packaging_type"
                value={invoice.packaging_type || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              >
                <option value="">Select Packaging</option>
                <option value="Package">Package</option>
                <option value="Roll">Roll</option>
                <option value="Carton">Carton</option>
                <option value="Pallets">Pallets</option>
                <option value="Sheet">Sheet</option>
              </select>
            </div>
          </div>

          {/* International Compliance */}
          <div className="bg-transparent p-4 rounded-xl border border-[#E5E7EB] grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Incoterms</label>
              <select
                name="incoterms"
                value={invoice.incoterms || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              >
                <option value="">Select Incoterm</option>
                <option value="EXW">EXW - Ex Works</option>
                <option value="FCA">FCA - Free Carrier</option>
                <option value="FOB">FOB - Free On Board</option>
                <option value="CIF">CIF - Cost, Insurance and Freight</option>
                <option value="CFR">CFR - Cost and Freight</option>
                <option value="DDP">DDP - Delivered Duty Paid</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Freight Terms</label>
              <select
                name="freight_terms"
                value={invoice.freight_terms || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              >
                <option value="">Select Freight Terms</option>
                <option value="Freight Prepaid">Freight Prepaid</option>
                <option value="Freight Collect">Freight Collect</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">HS Code (Main)</label>
              <input
                type="text"
                name="hs_code"
                value={invoice.hs_code || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Country of Origin</label>
              <input
                type="text"
                name="country_of_origin"
                value={invoice.country_of_origin || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              />
            </div>
          </div>




          {/* BDT Charges Table Section */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest border-b border-[#E5E7EB] pb-2">BDT Charges</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest border-b border-[#E5E7EB]">
                    <th className="pb-4 font-bold w-10">Sl.</th>
                    <th className="pb-4 font-bold">Charges</th>
                    <th className="pb-4 font-bold w-20 text-center">Units</th>
                    <th className="pb-4 font-bold w-24 text-right">Amt (USD)</th>
                    <th className="pb-4 font-bold w-24 text-right">Ex. Rate</th>
                    <th className="pb-4 font-bold w-32 text-right">Amt (BDT)</th>
                    <th className="pb-4 font-bold w-10 no-print"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {invoice.bdt_charges?.map((charge, index) => (
                    <tr key={charge.id} className="group">
                      <td className="py-3 text-xs text-[#6B7280]">{index + 1}.</td>
                      <td className="py-3">
                        <input
                          type="text"
                          value={charge.name}
                          onChange={(e) => handleBDTChargeChange(index, 'name', e.target.value)}
                          className="w-full text-xs font-medium text-[#111827] focus:outline-none bg-transparent border-b border-transparent hover:border-[#E5E7EB] focus:border-[#111827]"
                          placeholder="Charge Name"
                        />
                      </td>
                      <td className="py-3 text-center">
                        <input
                          type="number"
                          value={charge.units || ''}
                          onChange={(e) => handleBDTChargeChange(index, 'units', parseFloat(e.target.value) || 0)}
                          className="w-16 text-xs text-center focus:outline-none bg-transparent border-b border-transparent hover:border-[#E5E7EB] focus:border-[#111827]"
                          placeholder="0"
                        />
                      </td>
                      <td className="py-3 text-right">
                        <input
                          type="number"
                          value={charge.amount_usd || ''}
                          onChange={(e) => handleBDTChargeChange(index, 'amount_usd', parseFloat(e.target.value) || 0)}
                          className="w-20 text-xs text-right focus:outline-none bg-transparent border-b border-transparent hover:border-[#E5E7EB] focus:border-[#111827]"
                          placeholder="0.00"
                        />
                      </td>
                      <td className="py-3 text-right">
                        <input
                          type="number"
                          value={charge.exchange_rate || ''}
                          onChange={(e) => handleBDTChargeChange(index, 'exchange_rate', parseFloat(e.target.value) || 0)}
                          className="w-20 text-xs text-right focus:outline-none bg-transparent border-b border-transparent hover:border-[#E5E7EB] focus:border-[#111827]"
                          placeholder="0.00"
                        />
                      </td>
                      <td className="py-3 text-right">
                        <span className="text-xs font-bold text-[#111827]">
                          {charge.amount_bdt.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                      </td>
                      <td className="py-3 text-right no-print">
                        <button
                          type="button"
                          onClick={() => handleRemoveBDTCharge(index)}
                          className="p-1 text-[#9CA3AF] hover:text-[#EF4444] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={handleAddBDTCharge}
              className="flex items-center gap-2 text-xs font-bold text-[#111827] hover:text-[#4B5563] transition-colors no-print"
            >
              <Plus className="w-4 h-4" />
              Add More
            </button>
          </div>

          {/* Footer Section */}
          <div className="flex flex-col md:flex-row justify-between gap-12 pt-8 border-t border-[#E5E7EB]">
            <div className="flex-1 space-y-4">
              <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">Notes</h3>
              <textarea
                name="notes"
                value={invoice.notes}
                onChange={handleInvoiceChange}
                placeholder="Additional instructions or notes..."
                rows={4}
                className="w-full text-sm bg-transparent p-4 rounded-xl border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#111827]/10 resize-none"
              />
            </div>

            <div className="w-full md:w-64 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#6B7280]">Subtotal</span>
                <span className="font-medium">{(invoice.bdt_charges || []).reduce((sum, c) => sum + (c.amount_bdt || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} BDT</span>
              </div>
              <div className="flex justify-between items-center text-sm gap-4">
                <span className="text-[#6B7280]">Tax (%)</span>
                <input
                  type="number"
                  value={invoice.vat_rate}
                  onChange={handleVatChange}
                  className="w-16 text-right text-sm font-medium focus:outline-none bg-transparent border-b border-[#E5E7EB]"
                />
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#6B7280]">Tax Amount</span>
                <span className="font-medium">{(invoice.vat_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} BDT</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-[#E5E7EB]">
                <span className="text-lg font-bold">Total ({invoice.currency})</span>
                <span className="text-lg font-bold">{invoice.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} BDT</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
