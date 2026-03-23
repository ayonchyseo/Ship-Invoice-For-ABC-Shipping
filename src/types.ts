export type ShippingMethod = 'air' | 'sea' | 'land' | 'road';
export type InvoiceStatus = 'pending' | 'shipped' | 'delivered' | 'cancelled' | 'quote';
export type ItemCategory = 'freight' | 'surcharge' | 'accessorial' | 'other';

export interface InvoiceItem {
  id?: number;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
  category?: ItemCategory;
  hs_code?: string;
}

export interface Invoice {
  id?: number;
  invoice_number: string;
  date: string;
  sender_name: string;
  sender_address: string;
  sender_contact: string;
  receiver_name: string;
  receiver_address: string;
  receiver_contact: string;
  origin: string;
  destination: string;
  weight: number;
  shipping_method: ShippingMethod;
  tracking_number: string;
  notes: string;
  status: InvoiceStatus;
  total_amount: number;
  items?: InvoiceItem[];
  created_at?: string;

  // Logistics Reference Numbers
  bol_number?: string;
  awb_number?: string;
  pro_number?: string;

  // Cargo Details
  gross_weight?: number;
  net_weight?: number;
  dimensions?: string;
  volume?: number;
  units_count?: number;
  packaging_type?: string;

  // Movement Specifics
  pickup_date?: string;
  delivery_date?: string;

  // International Compliance
  incoterms?: string;
  hs_code?: string;
  country_of_origin?: string;
  currency?: string;
  exchange_rate?: number;
  is_commercial_invoice?: boolean;
  vat_rate?: number;
  vat_amount?: number;

  // Workflow Automation
  is_quote?: boolean;
  pod_url?: string;
  vendor_bills?: VendorBill[];
}

export interface VendorBill {
  id: string;
  vendor_name: string;
  amount: number;
  bill_number: string;
  date: string;
}

export interface DashboardStats {
  totalInvoices: number;
  pendingShipments: number;
  deliveredShipments: number;
}
