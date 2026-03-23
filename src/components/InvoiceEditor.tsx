import React, { useState, useEffect } from 'react';
import { Invoice, InvoiceItem, ShippingMethod, InvoiceStatus, VendorBill } from '../types';
import { ArrowLeft, Plus, Trash2, Save, Printer, Package } from 'lucide-react';

interface InvoiceEditorProps {
  invoice?: Invoice;
  onSave: (invoice: Invoice) => void;
  onCancel: () => void;
}

const initialItem: InvoiceItem = {
  description: '',
  quantity: 1,
  unit_price: 0,
  total: 0,
};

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
  items: [{ ...initialItem }],
  currency: 'USD',
  exchange_rate: 1,
  vat_rate: 0,
  vat_amount: 0,
  is_quote: false,
  is_commercial_invoice: false,
  gross_weight: 0,
  net_weight: 0,
  dimensions: '',
  volume: 0,
  units_count: 0,
  packaging_type: '',
};

export default function InvoiceEditor({ invoice: existingInvoice, onSave, onCancel }: InvoiceEditorProps) {
  const [invoice, setInvoice] = useState<Invoice>(existingInvoice || initialInvoice);

  const handlePrint = () => {
    // Small delay to ensure any pending UI updates are rendered
    setTimeout(() => {
      window.print();
    }, 100);
  };

  useEffect(() => {
    if (existingInvoice) {
      setInvoice(existingInvoice);
    }
  }, [existingInvoice]);

  const handleInvoiceChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setInvoice(prev => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...(invoice.items || [])];
    const item = { ...newItems[index], [field]: value };
    
    if (field === 'quantity' || field === 'unit_price') {
      item.total = (item.quantity || 0) * (item.unit_price || 0);
    }
    
    newItems[index] = item;
    
    const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
    const vatAmount = subtotal * (invoice.vat_rate || 0) / 100;
    const totalAmount = subtotal + vatAmount;

    setInvoice(prev => ({ 
      ...prev, 
      items: newItems, 
      total_amount: totalAmount,
      vat_amount: vatAmount
    }));
  };

  const handleVatChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rate = parseFloat(e.target.value) || 0;
    const subtotal = (invoice.items || []).reduce((sum, item) => sum + item.total, 0);
    const vatAmount = subtotal * rate / 100;
    const totalAmount = subtotal + vatAmount;

    setInvoice(prev => ({
      ...prev,
      vat_rate: rate,
      vat_amount: vatAmount,
      total_amount: totalAmount
    }));
  };

  const convertToInvoice = () => {
    setInvoice(prev => ({
      ...prev,
      status: 'pending',
      is_quote: false,
      invoice_number: prev.invoice_number.replace('QT-', 'INV-')
    }));
  };

  const addItem = () => {
    setInvoice(prev => ({
      ...prev,
      items: [...(prev.items || []), { ...initialItem }]
    }));
  };

  const removeItem = (index: number) => {
    const newItems = (invoice.items || []).filter((_, i) => i !== index);
    const totalAmount = newItems.reduce((sum, item) => sum + item.total, 0);
    setInvoice(prev => ({ ...prev, items: newItems, total_amount: totalAmount }));
  };

  const handleVendorBillChange = (index: number, field: keyof VendorBill, value: any) => {
    const newBills = [...(invoice.vendor_bills || [])];
    newBills[index] = { ...newBills[index], [field]: value };
    setInvoice(prev => ({ ...prev, vendor_bills: newBills }));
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
          {invoice.status === 'quote' && (
            <button
              onClick={convertToInvoice}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors shadow-sm"
            >
              Convert to Invoice
            </button>
          )}
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 border border-[#E5E7EB] bg-white text-[#4B5563] rounded-lg text-sm font-medium hover:bg-[#F9FAFB] transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print / PDF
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

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm print:shadow-none print:border-none print-container">
        <form onSubmit={handleSubmit} className="p-8 space-y-12 print:p-12">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between gap-8">
            <div className="space-y-4 flex-1">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#111827] rounded-xl flex items-center justify-center">
                  <Package className="text-white w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">{invoice.is_commercial_invoice ? 'COMMERCIAL INVOICE' : 'INVOICE'}</h1>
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
                  <option value="quote">Quote</option>
                </select>
              </div>
              <div className="flex items-center gap-4 mt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={invoice.is_commercial_invoice}
                    onChange={(e) => setInvoice(prev => ({ ...prev, is_commercial_invoice: e.target.checked }))}
                    className="rounded border-[#E5E7EB] text-[#111827] focus:ring-[#111827]/10"
                  />
                  <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Commercial Invoice</span>
                </label>
              </div>
            </div>
          </div>

          {/* Address Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest border-b border-[#F3F4F6] pb-2">Sender Details</h3>
              <div className="space-y-3">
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

            <div className="space-y-4">
              <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest border-b border-[#F3F4F6] pb-2">Receiver Details</h3>
              <div className="space-y-3">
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
              </div>
            </div>
          </div>

          {/* Logistics Reference Numbers */}
          <div className="bg-[#F9FAFB] p-6 rounded-xl border border-[#E5E7EB] grid grid-cols-1 md:grid-cols-3 gap-6 print:bg-white">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Bill of Lading (BOL)</label>
              <input
                type="text"
                name="bol_number"
                value={invoice.bol_number || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
                placeholder="BOL #"
              />
            </div>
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
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">PRO Number</label>
              <input
                type="text"
                name="pro_number"
                value={invoice.pro_number || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
                placeholder="PRO #"
              />
            </div>
          </div>

          {/* Shipping Details */}
          <div className="bg-[#F9FAFB] p-6 rounded-xl border border-[#E5E7EB] grid grid-cols-2 md:grid-cols-5 gap-6 print:bg-white">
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
              <input
                type="text"
                name="destination"
                value={invoice.destination}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              />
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
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Pick-up Date</label>
              <input
                type="date"
                name="pickup_date"
                value={invoice.pickup_date || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Delivery Date</label>
              <input
                type="date"
                name="delivery_date"
                value={invoice.delivery_date || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              />
            </div>
          </div>

          {/* Cargo Details */}
          <div className="bg-[#F9FAFB] p-6 rounded-xl border border-[#E5E7EB] grid grid-cols-2 md:grid-cols-6 gap-6 print:bg-white">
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
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Volume (m³)</label>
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
              <input
                type="text"
                name="packaging_type"
                value={invoice.packaging_type || ''}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
                placeholder="Pallets, Crates..."
              />
            </div>
          </div>

          {/* International Compliance */}
          <div className="bg-[#F9FAFB] p-6 rounded-xl border border-[#E5E7EB] grid grid-cols-2 md:grid-cols-4 gap-6 print:bg-white">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Incoterms 2020</label>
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
                <option value="DDP">DDP - Delivered Duty Paid</option>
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
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Currency</label>
              <select
                name="currency"
                value={invoice.currency || 'USD'}
                onChange={handleInvoiceChange}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
              >
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
                <option value="CNY">CNY - Chinese Yuan</option>
                <option value="JPY">JPY - Japanese Yen</option>
                <option value="CAD">CAD - Canadian Dollar</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Exchange Rate (1 USD = ?)</label>
              <input
                type="number"
                step="0.0001"
                name="exchange_rate"
                value={invoice.exchange_rate || 1}
                onChange={(e) => setInvoice(prev => ({ ...prev, exchange_rate: parseFloat(e.target.value) || 1 }))}
                className="w-full text-sm bg-transparent focus:outline-none font-medium"
                placeholder="1.0000"
              />
            </div>
          </div>

          {/* Workflow Automation & POD */}
          <div className="bg-[#F9FAFB] p-6 rounded-xl border border-[#E5E7EB] space-y-6 print:bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Proof of Delivery (POD) URL</label>
                <input
                  type="text"
                  name="pod_url"
                  value={invoice.pod_url || ''}
                  onChange={handleInvoiceChange}
                  className="w-full text-sm bg-transparent focus:outline-none font-medium"
                  placeholder="https://..."
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={invoice.is_quote}
                    onChange={(e) => setInvoice(prev => ({ ...prev, is_quote: e.target.checked }))}
                    className="rounded border-[#E5E7EB] text-[#111827] focus:ring-[#111827]/10"
                  />
                  <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">Is Quote</span>
                </label>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest border-b border-[#E5E7EB] pb-2">Third-Party Cost Capture (Vendor Bills)</h3>
              <div className="space-y-3">
                {(invoice.vendor_bills || []).map((bill, index) => (
                  <div key={bill.id} className="flex items-center gap-4 bg-white p-3 rounded-lg border border-[#E5E7EB] print:border-none print:p-0">
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <label className="text-[8px] font-bold text-[#9CA3AF] uppercase tracking-wider">Vendor</label>
                        <input
                          type="text"
                          value={bill.vendor_name}
                          onChange={(e) => handleVendorBillChange(index, 'vendor_name', e.target.value)}
                          className="w-full text-xs font-medium bg-transparent focus:outline-none border-b border-transparent hover:border-[#E5E7EB] focus:border-[#111827]"
                          placeholder="Vendor Name"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] font-bold text-[#9CA3AF] uppercase tracking-wider">Bill #</label>
                        <input
                          type="text"
                          value={bill.bill_number}
                          onChange={(e) => handleVendorBillChange(index, 'bill_number', e.target.value)}
                          className="w-full text-xs font-medium bg-transparent focus:outline-none border-b border-transparent hover:border-[#E5E7EB] focus:border-[#111827]"
                          placeholder="Bill #"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] font-bold text-[#9CA3AF] uppercase tracking-wider">Date</label>
                        <input
                          type="date"
                          value={bill.date}
                          onChange={(e) => handleVendorBillChange(index, 'date', e.target.value)}
                          className="w-full text-xs font-medium bg-transparent focus:outline-none border-b border-transparent hover:border-[#E5E7EB] focus:border-[#111827]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] font-bold text-[#9CA3AF] uppercase tracking-wider">Amount</label>
                        <input
                          type="number"
                          value={bill.amount}
                          onChange={(e) => handleVendorBillChange(index, 'amount', parseFloat(e.target.value) || 0)}
                          className="w-full text-xs font-medium bg-transparent focus:outline-none border-b border-transparent hover:border-[#E5E7EB] focus:border-[#111827]"
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newBills = (invoice.vendor_bills || []).filter((_, i) => i !== index);
                        setInvoice(prev => ({ ...prev, vendor_bills: newBills }));
                      }}
                      className="p-1 text-[#D1D5DB] hover:text-red-500 transition-colors print:hidden"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const newBill: VendorBill = {
                      id: Math.random().toString(36).substr(2, 9),
                      vendor_name: '',
                      bill_number: '',
                      date: new Date().toISOString().split('T')[0],
                      amount: 0
                    };
                    setInvoice(prev => ({ ...prev, vendor_bills: [...(prev.vendor_bills || []), newBill] }));
                  }}
                  className="text-[10px] font-bold text-[#6B7280] hover:text-[#111827] uppercase tracking-wider flex items-center gap-1 print:hidden"
                >
                  <Plus className="w-3 h-3" /> Add Vendor Bill
                </button>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest border-b border-[#E5E7EB]">
                  <th className="pb-4 font-bold">Category</th>
                  <th className="pb-4 font-bold">Description</th>
                  <th className="pb-4 font-bold w-24 text-center">Qty</th>
                  <th className="pb-4 font-bold w-32 text-right">Unit Price</th>
                  <th className="pb-4 font-bold w-32 text-right">Total</th>
                  <th className="pb-4 w-10 print:hidden"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {invoice.items?.map((item, index) => (
                  <tr key={index} className="group">
                    <td className="py-4 w-32">
                      <select
                        value={item.category || 'freight'}
                        onChange={(e) => handleItemChange(index, 'category', e.target.value)}
                        className="w-full text-xs bg-transparent focus:outline-none font-medium"
                      >
                        <option value="freight">Freight</option>
                        <option value="surcharge">Surcharge</option>
                        <option value="accessorial">Accessorial</option>
                        <option value="other">Other</option>
                      </select>
                    </td>
                    <td className="py-4">
                      <div className="flex flex-col gap-1">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                          placeholder="Item description..."
                          className="w-full text-sm focus:outline-none"
                        />
                        <input
                          type="text"
                          value={item.hs_code || ''}
                          onChange={(e) => handleItemChange(index, 'hs_code', e.target.value)}
                          placeholder="HS Code"
                          className="w-full text-[10px] text-[#9CA3AF] focus:outline-none bg-transparent"
                        />
                      </div>
                    </td>
                    <td className="py-4 text-center">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                        className="w-16 text-sm text-center focus:outline-none bg-transparent"
                      />
                    </td>
                    <td className="py-4 text-right">
                      <input
                        type="number"
                        value={item.unit_price}
                        onChange={(e) => handleItemChange(index, 'unit_price', parseFloat(e.target.value) || 0)}
                        className="w-24 text-sm text-right focus:outline-none bg-transparent"
                      />
                    </td>
                    <td className="py-4 text-right">
                      <span className="text-sm font-medium">
                        ${item.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="py-4 text-right print:hidden">
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="p-1 text-[#D1D5DB] hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button
              type="button"
              onClick={addItem}
              className="flex items-center gap-2 text-xs font-bold text-[#6B7280] hover:text-[#111827] transition-colors uppercase tracking-wider print:hidden"
            >
              <Plus className="w-4 h-4" />
              Add Item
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
                className="w-full text-sm bg-[#F9FAFB] p-4 rounded-xl border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#111827]/10 resize-none print:bg-white"
              />
            </div>

            <div className="w-full md:w-64 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#6B7280]">Subtotal</span>
                <span className="font-medium">${((invoice.items || []).reduce((sum, item) => sum + item.total, 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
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
                <span className="font-medium">${(invoice.vat_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              {(invoice.vendor_bills || []).length > 0 && (
                <div className="flex justify-between items-center text-sm text-emerald-600 font-medium">
                  <span>Vendor Costs</span>
                  <span>${(invoice.vendor_bills || []).reduce((sum, bill) => sum + bill.amount, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-3 border-t border-[#E5E7EB]">
                <span className="text-lg font-bold">Total ({invoice.currency})</span>
                <span className="text-lg font-bold">${invoice.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              {invoice.currency !== 'USD' && (
                <div className="flex justify-between items-center pt-1 text-xs text-[#6B7280]">
                  <span>Total (USD)</span>
                  <span>${(invoice.total_amount / (invoice.exchange_rate || 1)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
