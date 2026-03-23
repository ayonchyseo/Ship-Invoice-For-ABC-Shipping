import { Invoice } from '../types';

const API_BASE = '/api';

export const api = {
  fetchInvoices: async (): Promise<Invoice[]> => {
    const url = `${API_BASE}/invoices`;
    console.log(`[API] Fetching invoices from: ${url}`);
    try {
      const res = await fetch(url);
      const contentType = res.headers.get('content-type');
      console.log(`[API] Response status: ${res.status}, Content-Type: ${contentType}`);
      
      if (!res.ok) {
        const text = await res.text();
        console.error(`[API] Error response body: ${text.substring(0, 200)}`);
        throw new Error(`Failed to fetch invoices: ${res.status}`);
      }
      
      const data = await res.json();
      console.log(`[API] Successfully fetched ${data.length} invoices`);
      return data;
    } catch (err) {
      console.error('[API] Fetch error:', err);
      throw err;
    }
  },

  getInvoice: async (id: number): Promise<Invoice> => {
    const res = await fetch(`${API_BASE}/invoices/${id}`);
    if (!res.ok) throw new Error('Failed to fetch invoice');
    return res.json();
  },

  createInvoice: async (invoice: Invoice): Promise<{ id: number }> => {
    const res = await fetch(`${API_BASE}/invoices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invoice),
    });
    if (!res.ok) throw new Error('Failed to create invoice');
    return res.json();
  },

  updateInvoice: async (id: number, invoice: Invoice): Promise<void> => {
    const res = await fetch(`${API_BASE}/invoices/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invoice),
    });
    if (!res.ok) throw new Error('Failed to update invoice');
  },

  deleteInvoice: async (id: number): Promise<void> => {
    const res = await fetch(`${API_BASE}/invoices/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete invoice');
  },
};
