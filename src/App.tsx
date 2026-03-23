/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import InvoiceList from './components/InvoiceList';
import InvoiceEditor from './components/InvoiceEditor';
import { api } from './services/api';
import { Invoice } from './types';
import { motion, AnimatePresence } from 'motion/react';

type View = 'dashboard' | 'invoices' | 'editor';

export default function App() {
  console.log('App component rendering...');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'invoices'>( 'dashboard');
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    console.log('App: fetchInvoices called');
    try {
      const data = await api.fetchInvoices();
      console.log('App: fetchInvoices success', data);
      setInvoices(data);
    } catch (error) {
      console.error('App: fetchInvoices error:', error);
      showNotification(`Failed to fetch invoices: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab: 'dashboard' | 'invoices') => {
    setActiveTab(tab);
    setCurrentView(tab);
    setSelectedInvoice(undefined);
  };

  const handleEditInvoice = async (id: number) => {
    try {
      const invoice = await api.getInvoice(id);
      setSelectedInvoice(invoice);
      setCurrentView('editor');
    } catch (error) {
      console.error('Error fetching invoice details:', error);
      showNotification('Failed to load invoice details', 'error');
    }
  };

  const handleViewInvoice = async (id: number) => {
    // For now, view and edit use the same editor component
    handleEditInvoice(id);
  };

  const handleDeleteInvoice = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await api.deleteInvoice(id);
        showNotification('Invoice deleted successfully');
        fetchInvoices();
      } catch (error) {
        console.error('Error deleting invoice:', error);
        showNotification('Failed to delete invoice', 'error');
      }
    }
  };

  const handleSaveInvoice = async (invoice: Invoice) => {
    try {
      if (invoice.id) {
        await api.updateInvoice(invoice.id, invoice);
        showNotification('Invoice updated successfully');
      } else {
        await api.createInvoice(invoice);
        showNotification('Invoice created successfully');
      }
      fetchInvoices();
      setCurrentView('invoices');
      setActiveTab('invoices');
    } catch (error) {
      console.error('Error saving invoice:', error);
      showNotification('Failed to save invoice', 'error');
    }
  };

  const handleNewInvoice = () => {
    setSelectedInvoice(undefined);
    setCurrentView('editor');
  };

  return (
    <Layout activeTab={activeTab} onTabChange={handleTabChange}>
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 px-4 py-2 rounded-lg shadow-lg text-sm font-medium ${
              notification.type === 'success' ? 'bg-[#111827] text-white' : 'bg-red-600 text-white'
            }`}
          >
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-center h-64"
          >
            <div className="w-6 h-6 border-2 border-[#111827] border-t-transparent rounded-full animate-spin" />
          </motion.div>
        ) : (
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {currentView === 'dashboard' && (
              <Dashboard 
                invoices={invoices} 
                onViewInvoice={handleViewInvoice} 
              />
            )}
            {currentView === 'invoices' && (
              <InvoiceList 
                invoices={invoices}
                onEdit={handleEditInvoice}
                onDelete={handleDeleteInvoice}
                onView={handleViewInvoice}
                onNew={handleNewInvoice}
              />
            )}
            {currentView === 'editor' && (
              <InvoiceEditor 
                invoice={selectedInvoice}
                onSave={handleSaveInvoice}
                onCancel={() => {
                  setCurrentView(activeTab);
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

