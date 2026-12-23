export type Language = 'en' | 'sw';

export type RoutePath =
  | '/'
  | '/about'
  | '/software'
  | '/downloads'
  | '/services'
  | '/portfolio'
  | '/pricing'
  | '/contact'
  | '/support'
  | '/track'
  | '/insights'
  | '/admin'
  | '/customer/login'
  | '/customer/register'
  | '/customer/dashboard'
  | '/customer/orders'
  | '/customer/licenses'
  | '/customer/downloads'
  | '/customer/support'
  | `/software/${string}`
  | `/insights/${string}`;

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
  coverImageUrl?: string;
  platform?: string;
  fileSizeLabel?: string;
  releaseNotesEn?: string;
  releaseNotesSw?: string;
  downloadUrl?: string;
  downloadAccess?: 'free_trial' | 'licensed';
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
  icon: 'code' | 'headset' | 'shield' | 'server' | 'palette';
  tools?: string[];
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: 'Software' | 'Websites' | 'Networking' | 'Security' | 'Graphics & Motion';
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

export type OrderStatus =
  | 'Pending'
  | 'Awaiting Payment'
  | 'Payment Submitted'
  | 'Under Verification'
  | 'Verified'
  | 'Rejected'
  | 'Delivered'
  | 'Cancelled';

export interface OrderTimelineEntry {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerId?: string;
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
  rejectionReason?: string;
  verifiedAt?: string;
  timeline?: OrderTimelineEntry[];
}

export type LicenseStatus = 'Active' | 'Expired' | 'Revoked';

export interface LicenseRecord {
  id: string;
  licenseKey: string; // Format: MRDATA-XX-XXXX-XXXX-XXXX
  orderId?: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  businessName: string;
  productId: string;
  productName: string;
  licenseType: 'Single Branch' | 'Multi-Branch' | 'Lifetime' | 'Enterprise';
  status: LicenseStatus;
  usedDevices: number;
  maxDevices: number;
  issuedAt: string;
  supportExpiryDate: string; // ISO date string
  notes?: string;
}

export type ReleaseFileType = 'Installer' | 'User Manual' | 'Release Notes' | 'Update Patch';

export interface SoftwareRelease {
  id: string;
  productId: string;
  productName: string;
  version: string;
  fileType: ReleaseFileType;
  fileLabel: string;
  fileSizeLabel: string;
  downloadUrl: string; // Placeholder URL — swap with Laravel signed URL later
  releaseNotesEn: string;
  releaseNotesSw: string;
  releaseDate: string;
  minSupportedVersion: string;
  status: 'Active' | 'Archived';
}

export type ArticleCategory =
  | 'Linux'
  | 'Cybersecurity'
  | 'Networking'
  | 'Software Dev'
  | 'IT Infrastructure';

export interface InsightArticle {
  id: string;
  slug: string;
  category: ArticleCategory;
  titleEn: string;
  titleSw: string;
  excerptEn: string;
  excerptSw: string;
  bodyEn: string[];
  bodySw: string[];
  author: string;
  readTimeMin: number;
  publishedAt: string;
  status: 'Published' | 'Draft';
  relatedRoute?: RoutePath;
  relatedLabelEn?: string;
  relatedLabelSw?: string;
}

export interface CustomerAccount {
  id: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  // Demo only — never store raw passwords in production; use Laravel Sanctum backend auth
  passwordHash: string;
  createdAt: string;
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
  customerId?: string;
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
  maintenanceMode: boolean;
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
  licenses: LicenseRecord[];
  releases: SoftwareRelease[];
  articles: InsightArticle[];
  customers: CustomerAccount[];
  settings: SiteSettings;
}
