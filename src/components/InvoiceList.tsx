import React, { useState } from 'react';
import { Invoice } from '../types';
import { format } from 'date-fns';
import { Search, Filter, MoreVertical, Trash2, Edit2, Eye, Plus } from 'lucide-react';
import { StatusBadge } from './Dashboard';

interface InvoiceListProps {
  invoices: Invoice[];
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onView: (id: number) => void;
  onNew: () => void;
}

export default function InvoiceList({ invoices, onEdit, onDelete, onView, onNew }: InvoiceListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = 
      invoice.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.sender_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.receiver_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#111827]">Invoices</h2>
          <p className="text-[#6B7280] text-sm mt-1">Manage and track your shipping invoices.</p>
        </div>
        <button
          onClick={onNew}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-[#111827] text-white rounded-lg text-sm font-medium hover:bg-[#1F2937] transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Create Invoice
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
          <input
            type="text"
            placeholder="Search by number, sender or receiver..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#111827]/10 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#6B7280]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#111827]/10 transition-all"
          >
            <option value="all">All Status</option>
            <option value="quote">Quote</option>
            <option value="pending">Pending</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#F9FAFB] text-[#6B7280] text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Invoice</th>
                <th className="px-6 py-4 font-medium">Sender / Receiver</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-[#F9FAFB] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-[#111827]">#{invoice.invoice_number}</span>
                      <div className="flex gap-2 mt-0.5">
                        <span className="text-[10px] text-[#9CA3AF] uppercase tracking-wider">{invoice.shipping_method}</span>
                        {invoice.bol_number && <span className="text-[10px] text-[#111827] font-medium uppercase tracking-wider">BOL: {invoice.bol_number}</span>}
                        {invoice.awb_number && <span className="text-[10px] text-[#111827] font-medium uppercase tracking-wider">AWB: {invoice.awb_number}</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm text-[#4B5563]">{invoice.sender_name}</span>
                      <span className="text-xs text-[#9CA3AF]">to {invoice.receiver_name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-[#6B7280]">
                      {invoice.date ? format(new Date(invoice.date), 'MMM d, yyyy') : '-'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-[#111827]">
                        {invoice.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {invoice.currency || 'USD'}
                      </span>
                      {invoice.currency && invoice.currency !== 'USD' && invoice.exchange_rate && (
                        <span className="text-[10px] text-[#9CA3AF]">
                          ≈ ${(invoice.total_amount / invoice.exchange_rate).toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={invoice.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => invoice.id && onView(invoice.id)}
                        className="p-1.5 hover:bg-[#E5E7EB] rounded-md transition-colors text-[#6B7280] hover:text-[#111827]"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => invoice.id && onEdit(invoice.id)}
                        className="p-1.5 hover:bg-[#E5E7EB] rounded-md transition-colors text-[#6B7280] hover:text-[#111827]"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => invoice.id && onDelete(invoice.id)}
                        className="p-1.5 hover:bg-red-50 rounded-md transition-colors text-[#6B7280] hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#6B7280] text-sm">
                    No invoices found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
