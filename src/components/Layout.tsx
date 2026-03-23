import React from 'react';
import { LayoutDashboard, FileText, PlusCircle, Package } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'dashboard' | 'invoices';
  onTabChange: (tab: 'dashboard' | 'invoices') => void;
}

export default function Layout({ children, activeTab, onTabChange }: LayoutProps) {
  return (
    <div className="flex h-screen bg-[#F9FAFB] text-[#111827] font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#E5E7EB] bg-white flex flex-col no-print">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-[#111827] rounded-lg flex items-center justify-center">
            <Package className="text-white w-5 h-5" />
          </div>
          <h1 className="font-semibold text-lg tracking-tight">ShipInvoice</h1>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          <button
            onClick={() => onTabChange('dashboard')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              activeTab === 'dashboard' 
                ? "bg-[#F3F4F6] text-[#111827]" 
                : "text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#111827]"
            )}
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </button>
          <button
            onClick={() => onTabChange('invoices')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              activeTab === 'invoices' 
                ? "bg-[#F3F4F6] text-[#111827]" 
                : "text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#111827]"
            )}
          >
            <FileText className="w-4 h-4" />
            Invoices
          </button>
        </nav>

        <div className="p-4 border-t border-[#E5E7EB]">
          <button
            onClick={() => onTabChange('invoices')}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#111827] text-white rounded-lg text-sm font-medium hover:bg-[#1F2937] transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            New Invoice
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
