export type Language = 'en' | 'sw';

export type RoutePath =
  | '/'
  | '/about'
  | '/software'
  | '/services'
  | '/portfolio'
  | '/pricing'
  | '/contact'
  | '/support'
  | '/admin'
  | `/software/${string}`;

export type ProductStatus = 'Available' | 'In Development' | 'Concept';
export type ProjectStatus = 'Completed' | 'In Development' | 'Concept';
export type LicenseTierKey = 'single' | 'multi' | 'lifetime';

export interface LicenseTier {
  key: LicenseTierKey;
  labelEn: string;
  labelSw: string;
  priceTzs: number;
  annualSupportTzs: number;
  descriptionEn: string;
  descriptionSw: string;
}

export interface ProductFaq {
  qEn: string;
  qSw: string;
  aEn: string;
  aSw: string;
}

export interface SoftwareProduct {
  id: string;
  slug: string;
  name: string;
  nameSw: string;
  category: 'Pharmacy' | 'Education' | 'Business' | 'POS & Inventory';
  status: ProductStatus;
  version: string;
  connectivity: 'Offline-First + Cloud Sync' | 'Hybrid LAN / Cloud' | 'Web & Local Server';
  summaryEn: string;
  summarySw: string;
  descriptionEn: string;
  descriptionSw: string;
  highlightsEn: string[];
  highlightsSw: string[];
  featuresEn: string[];
  featuresSw: string[];
  requirementsEn: string[];
  requirementsSw: string[];
  tiers: LicenseTier[];
  faqs: ProductFaq[];
  previewVariant: 'pharmacy' | 'school' | 'business';
  featured: boolean;
}

export interface ServiceOffering {
  id: string;
  number: string;
  titleEn: string;
  titleSw: string;
  taglineEn: string;
  taglineSw: string;
  descriptionEn: string;
  descriptionSw: string;
  deliverablesEn: string[];
  deliverablesSw: string[];
  startingPriceTzs: number;
  icon: 'code' | 'headset' | 'shield' | 'server';
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: 'Software' | 'Websites' | 'Networking' | 'Security';
  status: ProjectStatus;
  summaryEn: string;
  summarySw: string;
  problemEn: string;
  problemSw: string;
  solutionEn: string;
  solutionSw: string;
  techStack: string[];
  capabilitiesEn: string[];
  capabilitiesSw: string[];
  year: string;
}

export interface CartItem {
  productId: string;
  productSlug: string;
  productName: string;
  tierKey: LicenseTierKey;
  tierLabel: string;
  unitPriceTzs: number;
  quantity: number;
  includeAnnualSupport: boolean;
  annualSupportTzs: number;
}

export type PaymentMethod = 'M-Pesa' | 'Tigo Pesa / Mixx by Yas' | 'Airtel Money' | 'Bank Transfer';
export type OrderStatus = 'Pending' | 'Verified' | 'Delivered';

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  businessName: string;
  email: string;
  phone: string;
  paymentMethod: PaymentMethod;
  transactionRef: string;
  items: CartItem[];
  totalTzs: number;
  status: OrderStatus;
  notes?: string;
}

export type QuoteStatus = 'New' | 'Reviewed' | 'Quoted' | 'Closed';

export interface QuoteRecord {
  id: string;
  createdAt: string;
  name: string;
  businessName: string;
  email: string;
  phone: string;
  service: string;
  budgetRange: string;
  description: string;
  preferredContact: 'WhatsApp' | 'Phone Call' | 'Email';
  status: QuoteStatus;
  internalNotes: string;
}

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';
export type TicketPriority = 'Normal' | 'Urgent' | 'Critical';

export interface SupportTicket {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  productOrService: string;
  priority: TicketPriority;
  subject: string;
  message: string;
  status: TicketStatus;
  resolutionNote?: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  location: string;
  businessHoursEn: string;
  businessHoursSw: string;
  mpesaPaybill: string;
  tigoPaybill: string;
  airtelPaybill: string;
  bankDetails: string;
}

export interface SupportFaq {
  id: string;
  categoryEn: string;
  categorySw: string;
  qEn: string;
  qSw: string;
  aEn: string;
  aSw: string;
}

export interface RetainerPlan {
  id: string;
  nameEn: string;
  nameSw: string;
  audienceEn: string;
  audienceSw: string;
  monthlyPriceTzs: number;
  annualPriceTzs: number;
  featuresEn: string[];
  featuresSw: string[];
  highlighted?: boolean;
}

export interface StoreState {
  products: SoftwareProduct[];
  projects: PortfolioProject[];
  services: ServiceOffering[];
  orders: OrderRecord[];
  quotes: QuoteRecord[];
  tickets: SupportTicket[];
  settings: SiteSettings;
}
