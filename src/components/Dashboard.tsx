import React from 'react';
import { Invoice } from '../types';
import { format } from 'date-fns';
import { ArrowUpRight, Clock, CheckCircle2, XCircle } from 'lucide-react';

interface DashboardProps {
  invoices: Invoice[];
  onViewInvoice: (id: number) => void;
}

export default function Dashboard({ invoices, onViewInvoice }: DashboardProps) {
  const stats = {
    total: invoices.length,
    pending: invoices.filter(i => i.status === 'pending' || i.status === 'shipped').length,
    delivered: invoices.filter(i => i.status === 'delivered').length,
    quotes: invoices.filter(i => i.status === 'quote').length,
  };

  const recentInvoices = invoices.slice(0, 5);

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-semibold text-[#111827]">Overview</h2>
        <p className="text-[#6B7280] text-sm mt-1">Welcome back. Here's what's happening today.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#6B7280]">Total Invoices</span>
            <FileTextIcon className="text-[#111827]" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-semibold text-[#111827]">{stats.total}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#6B7280]">Active Quotes</span>
            <Clock className="w-5 h-5 text-[#6B7280]" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-semibold text-[#111827]">{stats.quotes}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#6B7280]">Pending Shipments</span>
            <Clock className="w-5 h-5 text-[#F59E0B]" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-semibold text-[#111827]">{stats.pending}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#6B7280]">Delivered</span>
            <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-semibold text-[#111827]">{stats.delivered}</span>
          </div>
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[#E5E7EB] flex items-center justify-between">
          <h3 className="font-semibold text-[#111827]">Recent Invoices</h3>
          <button className="text-sm font-medium text-[#6B7280] hover:text-[#111827]">View all</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#F9FAFB] text-[#6B7280] text-xs uppercase tracking-wider">
                <th className="px-6 py-3 font-medium">Invoice</th>
                <th className="px-6 py-3 font-medium">Receiver</th>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Amount</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {recentInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-[#F9FAFB] transition-colors group">
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-[#111827]">#{invoice.invoice_number}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-[#4B5563]">{invoice.receiver_name}</span>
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
                    <button 
                      onClick={() => invoice.id && onViewInvoice(invoice.id)}
                      className="p-1 hover:bg-[#E5E7EB] rounded transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <ArrowUpRight className="w-4 h-4 text-[#6B7280]" />
                    </button>
                  </td>
                </tr>
              ))}
              {recentInvoices.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#6B7280] text-sm">
                    No invoices found. Create your first one to get started.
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

function FileTextIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles = {
    quote: "bg-[#F3F4F6] text-[#374151]",
    pending: "bg-[#FEF3C7] text-[#92400E]",
    shipped: "bg-[#DBEAFE] text-[#1E40AF]",
    delivered: "bg-[#D1FAE5] text-[#065F46]",
    cancelled: "bg-[#FEE2E2] text-[#991B1B]",
  };

  return (
    <span className={`px-2 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider ${styles[status as keyof typeof styles] || styles.pending}`}>
      {status}
    </span>
  );
}
