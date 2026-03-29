export type ShippingMethod = 'air' | 'sea' | 'land' | 'road';
export type InvoiceStatus = 'pending' | 'shipped' | 'delivered' | 'cancelled';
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

export interface BDTCharge {
  id: string;
  name: string;
  units: number;
  amount_usd: number;
  exchange_rate: number;
  amount_bdt: number;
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
  bdt_charges?: BDTCharge[];
  created_at?: string;

  // Logistics Reference Numbers
  awb_number?: string;
  file_ref?: string;
  vessel_name?: string;
  voy_no?: string;
  reg_no?: string;
  container_type?: string;
  security_charge?: number;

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
  valid_up_to?: string;

  // Shipping Details
  bl_no?: string;
  container_no?: string;
  package_info?: string;
  freight_terms?: string;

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
  pod_url?: string;
}

export interface DashboardStats {
  totalInvoices: number;
  pendingShipments: number;
  deliveredShipments: number;
}
