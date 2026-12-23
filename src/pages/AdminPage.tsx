import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  BookOpen,
  Download,
  Eye,
  EyeOff,
  FileDown,
  FileText,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Settings,
  ShoppingCart,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PIN } from '../services/store';
import type {
  ArticleCategory,
  InsightArticle,
  LicenseRecord,
  LicenseStatus,
  OrderRecord,
  OrderStatus,
  ProductStatus,
  QuoteStatus,
  ReleaseFileType,
  SiteSettings,
  SoftwareProduct,
  SoftwareRelease,
  TicketStatus,
} from '../types';
import { EASE_ENGINEERING, StatusLabel } from '../components/MotionPrimitives';
import {
  findDuplicateTransactionRef,
  formatDateShort,
  formatTZS,
  maxDevicesForLicenseType,
} from '../utils/commerce';
import { downloadCsv } from '../utils/csv';
import { InvoiceModal } from '../components/InvoiceModal';
import { AdminAnalyticsPanel } from '../components/AdminAnalyticsPanel';

type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'licenses'
  | 'releases'
  | 'articles'
  | 'quotes'
  | 'tickets'
  | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Awaiting Payment',
  'Payment Submitted',
  'Under Verification',
  'Verified',
  'Rejected',
  'Delivered',
  'Cancelled',
];

const EMPTY_PRODUCT_FORM = {
  id: '',
  slug: '',
  name: '',
  category: 'Business' as SoftwareProduct['category'],
  status: 'Available' as ProductStatus,
  version: 'Release 1.0',
  connectivity: 'Web & Local Server' as SoftwareProduct['connectivity'],
  summaryEn: '',
  descriptionEn: '',
  releaseNotesEn: '',
  releaseNotesSw: '',
  platform: 'Windows / Linux / Web',
  fileSizeLabel: '50 MB',
  coverImageUrl: '',
  downloadUrl: '',
  downloadAccess: 'licensed' as 'free_trial' | 'licensed',
  singlePrice: '750000',
  multiPrice: '1450000',
  lifetimePrice: '2500000',
  previewVariant: 'business' as SoftwareProduct['previewVariant'],
};

const EMPTY_MANUAL_LIC = {
  customerName: '',
  customerEmail: '',
  businessName: '',
  productId: 'prod-pharmacy',
  licenseType: 'Single Branch' as LicenseRecord['licenseType'],
  notes: '',
};

const EMPTY_RELEASE_FORM = {
  id: '',
  productId: 'prod-pharmacy',
  version: '',
  fileType: 'Installer' as ReleaseFileType,
  fileLabel: '',
  fileSizeLabel: '50 MB',
  downloadUrl: '#download-placeholder',
  releaseNotesEn: '',
  releaseNotesSw: '',
  releaseDate: new Date().toISOString().slice(0, 10),
  minSupportedVersion: '1.0.0',
  status: 'Active' as 'Active' | 'Archived',
};

const EMPTY_ARTICLE_FORM = {
  id: '',
  slug: '',
  category: 'Linux' as ArticleCategory,
  titleEn: '',
  titleSw: '',
  excerptEn: '',
  excerptSw: '',
  bodyEn: '',
  bodySw: '',
  author: 'MRDATA Engineering',
  readTimeMin: '4',
  status: 'Published' as 'Published' | 'Draft',
};

const INPUT_CLS =
  'h-9 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20';
const INPUT_LG_CLS =
  'h-10 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20';

export const AdminPage: React.FC = () => {
  const {
    store,
    isAdminAuthed,
    loginAdmin,
    logoutAdmin,
    upsertProduct,
    deleteProduct,
    updateOrderStatus,
    issueManualLicense,
    updateLicense,
    renewLicense,
    resetLicenseDevices,
    upsertRelease,
    deleteRelease,
    upsertArticle,
    deleteArticle,
    updateQuote,
    updateTicket,
    updateSettings,
    resetStoreData,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');

  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [showLoginPin, setShowLoginPin] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState(false);
  const [prodForm, setProdForm] = useState(EMPTY_PRODUCT_FORM);
  const [prodError, setProdError] = useState('');

  // Orders: invoice preview & reject modal
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Licenses tab
  const [licSearch, setLicSearch] = useState('');
  const [licStatusFilter, setLicStatusFilter] = useState<'All' | LicenseStatus>('All');
  const [licProductFilter, setLicProductFilter] = useState<string>('All');
  const [showManualLicForm, setShowManualLicForm] = useState(false);
  const [manualLicForm, setManualLicForm] = useState(EMPTY_MANUAL_LIC);

  // Releases tab
  const [editingRelease, setEditingRelease] = useState(false);
  const [relForm, setRelForm] = useState(EMPTY_RELEASE_FORM);

  // Articles tab
  const [editingArticle, setEditingArticle] = useState(false);
  const [artForm, setArtForm] = useState(EMPTY_ARTICLE_FORM);

  // Quote & ticket note drafts
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [ticketNoteDrafts, setTicketNoteDrafts] = useState<Record<string, string>>({});

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(store.settings);

  React.useEffect(() => {
    setSettingsDraft(store.settings);
  }, [store.settings]);

  const filteredLicenses = useMemo(() => {
    const q = licSearch.trim().toLowerCase();
    return store.licenses.filter((l) => {
      if (licStatusFilter !== 'All' && l.status !== licStatusFilter) return false;
      if (licProductFilter !== 'All' && l.productId !== licProductFilter) return false;
      if (!q) return true;
      return `${l.licenseKey} ${l.customerName} ${l.customerEmail} ${l.businessName} ${l.productName}`
        .toLowerCase()
        .includes(q);
    });
  }, [licProductFilter, licSearch, licStatusFilter, store.licenses]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = loginAdmin(loginEmail, loginPin);
    if (!ok) {
      setLoginError(`Invalid credentials. Use ${DEMO_ADMIN_EMAIL} and PIN ${DEMO_ADMIN_PIN}.`);
      return;
    }
    setLoginError('');
  };

  if (!isAdminAuthed) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-7 space-y-6 shadow-sm">
          <div className="space-y-2">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#0F172A] text-[#00D4FF]">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-[#0A2540]">Admin CMS Login</h1>
            <p className="text-xs text-[#64748B]">
              Protected demo console for managing software, orders, licenses, releases, articles, and live settings.
            </p>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs space-y-1">
            <p className="text-[#64748B]">Demo Credentials (localStorage session):</p>
            <p className="font-mono text-[#335C67]">
              Email: <span className="font-semibold text-[#0A2540]">{DEMO_ADMIN_EMAIL}</span>
            </p>
            <p className="font-mono text-[#335C67]">
              PIN: <span className="font-semibold text-[#0A2540]">{DEMO_ADMIN_PIN}</span>
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="adm-email">
                Email
              </label>
              <input
                id="adm-email"
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder={DEMO_ADMIN_EMAIL}
                className={INPUT_LG_CLS}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="adm-pin">
                Demo PIN
              </label>
              <div className="relative">
                <input
                  id="adm-pin"
                  type={showLoginPin ? 'text' : 'password'}
                  value={loginPin}
                  onChange={(e) => setLoginPin(e.target.value)}
                  placeholder="••••"
                  className={`${INPUT_LG_CLS} font-mono pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPin((prev) => !prev)}
                  aria-label={showLoginPin ? 'Hide PIN' : 'Show PIN'}
                  aria-pressed={showLoginPin}
                  className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-[#64748B] hover:text-[#0A2540] transition-colors"
                >
                  {showLoginPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {loginError && <p className="text-xs text-rose-600">{loginError}</p>}
            <button
              type="submit"
              className="h-10 w-full rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
            >
              Sign In to Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, count: store.orders.length },
    { id: 'licenses', label: 'Licenses', icon: KeyRound, count: store.licenses.length },
    { id: 'releases', label: 'Releases', icon: Download, count: store.releases.length },
    { id: 'articles', label: 'Articles', icon: BookOpen, count: store.articles.length },
    { id: 'products', label: 'Products', icon: Package, count: store.products.length },
    { id: 'quotes', label: 'Quotes', icon: FileText, count: store.quotes.length },
    { id: 'tickets', label: 'Tickets', icon: LifeBuoy, count: store.tickets.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const openNewProduct = () => {
    setProdForm(EMPTY_PRODUCT_FORM);
    setProdError('');
    setEditingProduct(true);
  };

  const openEditProduct = (p: SoftwareProduct) => {
    setProdForm({
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category,
      status: p.status,
      version: p.version,
      connectivity: p.connectivity,
      summaryEn: p.summaryEn,
      descriptionEn: p.descriptionEn,
      releaseNotesEn: p.releaseNotesEn ?? '',
      releaseNotesSw: p.releaseNotesSw ?? '',
      platform: p.platform ?? p.connectivity,
      fileSizeLabel: p.fileSizeLabel ?? '',
      coverImageUrl: p.coverImageUrl ?? '',
      downloadUrl: p.downloadUrl ?? '',
      downloadAccess: p.downloadAccess ?? 'licensed',
      singlePrice: String(p.tiers[0]?.priceTzs ?? 750000),
      multiPrice: String(p.tiers[1]?.priceTzs ?? 1450000),
      lifetimePrice: String(p.tiers[2]?.priceTzs ?? 2500000),
      previewVariant: p.previewVariant,
    });
    setProdError('');
    setEditingProduct(true);
  };

  const handleCoverImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProdError('Please select a valid image file (PNG, JPG, WebP, or SVG).');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setProdError('Image is larger than 1.5 MB. Compress it or paste an image URL instead.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProdForm((prev) => ({ ...prev, coverImageUrl: reader.result as string }));
        setProdError('');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim() || !prodForm.summaryEn.trim()) {
      setProdError('Product name and summary are required.');
      return;
    }
    const existing = store.products.find((p) => p.id === prodForm.id);
    const slug =
      prodForm.slug.trim() ||
      prodForm.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const single = Math.max(0, Number(prodForm.singlePrice) || 0);
    const multi = Math.max(0, Number(prodForm.multiPrice) || 0);
    const lifetime = Math.max(0, Number(prodForm.lifetimePrice) || 0);
    const descriptionClean = prodForm.descriptionEn.trim() || prodForm.summaryEn.trim();
    const releaseNotesEnClean = prodForm.releaseNotesEn.trim();
    const releaseNotesSwClean = prodForm.releaseNotesSw.trim() || releaseNotesEnClean;

    const record: SoftwareProduct = existing
      ? {
          ...existing,
          name: prodForm.name.trim(),
          slug,
          category: prodForm.category,
          status: prodForm.status,
          version: prodForm.version.trim() || existing.version,
          connectivity: prodForm.connectivity,
          summaryEn: prodForm.summaryEn.trim(),
          descriptionEn: descriptionClean,
          releaseNotesEn: releaseNotesEnClean,
          releaseNotesSw: releaseNotesSwClean,
          platform: prodForm.platform.trim() || prodForm.connectivity,
          fileSizeLabel: prodForm.fileSizeLabel.trim(),
          coverImageUrl: prodForm.coverImageUrl.trim(),
          downloadUrl: prodForm.downloadUrl.trim(),
          downloadAccess: prodForm.downloadAccess,
          previewVariant: prodForm.previewVariant,
          tiers: existing.tiers.map((t, idx) => ({
            ...t,
            priceTzs: idx === 0 ? single : idx === 1 ? multi : lifetime,
          })),
        }
      : {
          id: `prod-${Date.now()}`,
          slug,
          name: prodForm.name.trim(),
          nameSw: prodForm.name.trim(),
          category: prodForm.category,
          status: prodForm.status,
          version: prodForm.version.trim() || 'Release 1.0',
          connectivity: prodForm.connectivity,
          summaryEn: prodForm.summaryEn.trim(),
          summarySw: prodForm.summaryEn.trim(),
          descriptionEn: descriptionClean,
          descriptionSw: descriptionClean,
          releaseNotesEn: releaseNotesEnClean,
          releaseNotesSw: releaseNotesSwClean,
          platform: prodForm.platform.trim() || prodForm.connectivity,
          fileSizeLabel: prodForm.fileSizeLabel.trim(),
          coverImageUrl: prodForm.coverImageUrl.trim(),
          downloadUrl: prodForm.downloadUrl.trim(),
          downloadAccess: prodForm.downloadAccess,
          highlightsEn: ['Custom licensing in TZS', 'Local setup & training', 'Role-based access'],
          highlightsSw: ['Leseni za TZS', 'Ufungaji na mafunzo', 'Ruhusa za watumiaji'],
          featuresEn: ['Core operations dashboard', 'Reporting & export', 'Backup & audit logs'],
          featuresSw: ['Dashibodi kuu', 'Ripoti na uhamishaji', 'Backup na audit logs'],
          requirementsEn: ['Modern browser or local server'],
          requirementsSw: ['Kivinjari cha kisasa au seva ya ndani'],
          tiers: [
            {
              key: 'single',
              labelEn: 'Single Branch',
              labelSw: 'Tawi Moja',
              priceTzs: single,
              annualSupportTzs: Math.round(single * 0.25),
              descriptionEn: 'Single location deployment.',
              descriptionSw: 'Eneo moja la kazi.',
            },
            {
              key: 'multi',
              labelEn: 'Multi-Branch',
              labelSw: 'Matawi Mengi',
              priceTzs: multi,
              annualSupportTzs: Math.round(multi * 0.25),
              descriptionEn: 'Multi-branch reporting & sync.',
              descriptionSw: 'Ripoti za matawi mengi.',
            },
            {
              key: 'lifetime',
              labelEn: 'Enterprise / Lifetime',
              labelSw: 'Biashara / Maisha',
              priceTzs: lifetime,
              annualSupportTzs: Math.round(lifetime * 0.2),
              descriptionEn: 'Full enterprise license.',
              descriptionSw: 'Leseni kamili ya biashara.',
            },
          ],
          faqs: [],
          previewVariant: prodForm.previewVariant,
          featured: false,
        };

    upsertProduct(record);
    setEditingProduct(false);
    setProdError('');
  };

  const handleSaveManualLicense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualLicForm.customerName.trim() || !manualLicForm.customerEmail.includes('@')) {
      showToast('Enter valid customer name and email.');
      return;
    }
    const prod = store.products.find((p) => p.id === manualLicForm.productId);
    if (!prod) return;
    issueManualLicense({
      customerName: manualLicForm.customerName,
      customerEmail: manualLicForm.customerEmail,
      businessName: manualLicForm.businessName || manualLicForm.customerName,
      productId: prod.id,
      productName: prod.name,
      licenseType: manualLicForm.licenseType,
      maxDevices: maxDevicesForLicenseType(manualLicForm.licenseType),
      notes: manualLicForm.notes,
    });
    setManualLicForm(EMPTY_MANUAL_LIC);
    setShowManualLicForm(false);
  };

  const handleSaveRelease = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = store.products.find((p) => p.id === relForm.productId);
    if (!prod || !relForm.version.trim() || !relForm.fileLabel.trim()) {
      showToast('Product, version, and file label are required.');
      return;
    }
    const record: SoftwareRelease = {
      id: relForm.id || `rel-${Date.now()}`,
      productId: prod.id,
      productName: prod.name,
      version: relForm.version.trim(),
      fileType: relForm.fileType,
      fileLabel: relForm.fileLabel.trim(),
      fileSizeLabel: relForm.fileSizeLabel.trim() || '—',
      downloadUrl: relForm.downloadUrl.trim() || '#download-placeholder',
      releaseNotesEn: relForm.releaseNotesEn.trim(),
      releaseNotesSw: relForm.releaseNotesSw.trim() || relForm.releaseNotesEn.trim(),
      releaseDate: relForm.releaseDate,
      minSupportedVersion: relForm.minSupportedVersion.trim() || '1.0.0',
      status: relForm.status,
    };
    upsertRelease(record);
    setEditingRelease(false);
    setRelForm(EMPTY_RELEASE_FORM);
  };

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!artForm.titleEn.trim() || !artForm.excerptEn.trim()) {
      showToast('English title and excerpt are required.');
      return;
    }
    const slug =
      artForm.slug.trim() ||
      artForm.titleEn
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const record: InsightArticle = {
      id: artForm.id || `art-${Date.now()}`,
      slug,
      category: artForm.category,
      titleEn: artForm.titleEn.trim(),
      titleSw: artForm.titleSw.trim() || artForm.titleEn.trim(),
      excerptEn: artForm.excerptEn.trim(),
      excerptSw: artForm.excerptSw.trim() || artForm.excerptEn.trim(),
      bodyEn: artForm.bodyEn
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      bodySw: (artForm.bodySw || artForm.bodyEn)
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      author: artForm.author.trim() || 'MRDATA Engineering',
      readTimeMin: Math.max(1, Number(artForm.readTimeMin) || 3),
      publishedAt: new Date().toISOString().slice(0, 10),
      status: artForm.status,
      relatedRoute: '/services',
      relatedLabelEn: 'Explore IT Services',
      relatedLabelSw: 'Tazama Huduma za IT',
    };
    upsertArticle(record);
    setEditingArticle(false);
    setArtForm(EMPTY_ARTICLE_FORM);
  };

  // CSV Exporters
  const exportOrdersCsv = () =>
    downloadCsv(
      'mrdata-orders.csv',
      ['Order ID', 'Date', 'Customer', 'Business', 'Email', 'Phone', 'Payment Method', 'Reference', 'Total TZS', 'Status'],
      store.orders.map((o) => [
        o.id,
        o.createdAt,
        o.customerName,
        o.businessName,
        o.email,
        o.phone,
        o.paymentMethod,
        o.transactionRef,
        o.totalTzs,
        o.status,
      ])
    );

  const exportLicensesCsv = () =>
    downloadCsv(
      'mrdata-licenses.csv',
      ['License Key', 'Order ID', 'Customer', 'Business', 'Email', 'Product', 'Type', 'Status', 'Devices', 'Support Expiry'],
      store.licenses.map((l) => [
        l.licenseKey,
        l.orderId ?? '',
        l.customerName,
        l.businessName,
        l.customerEmail,
        l.productName,
        l.licenseType,
        l.status,
        `${l.usedDevices}/${l.maxDevices}`,
        l.supportExpiryDate,
      ])
    );

  const exportQuotesCsv = () =>
    downloadCsv(
      'mrdata-quotes.csv',
      ['Quote ID', 'Date', 'Name', 'Business', 'Email', 'Phone', 'Service', 'Budget', 'Status', 'Notes'],
      store.quotes.map((q) => [
        q.id,
        q.createdAt,
        q.name,
        q.businessName,
        q.email,
        q.phone,
        q.service,
        q.budgetRange,
        q.status,
        q.internalNotes,
      ])
    );

  const exportTicketsCsv = () =>
    downloadCsv(
      'mrdata-tickets.csv',
      ['Ticket ID', 'Date', 'Name', 'Email', 'Phone', 'Product/Service', 'Priority', 'Subject', 'Status', 'Resolution'],
      store.tickets.map((tk) => [
        tk.id,
        tk.createdAt,
        tk.name,
        tk.email,
        tk.phone,
        tk.productOrService,
        tk.priority,
        tk.subject,
        tk.status,
        tk.resolutionNote ?? '',
      ])
    );

  return (
    <div className="mx-auto max-w-[1380px] px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0A2540]">MRDATA Admin Console</h1>
          <p className="text-xs text-[#64748B] mt-1">
            Client-side CMS backed by localStorage service layer. Changes apply across the site immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={logoutAdmin}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-[#0A2540] hover:border-[#94A3B8] w-fit shadow-xs"
        >
          <LogOut className="w-3.5 h-3.5 text-[#335C67]" />
          Sign Out
        </button>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#E2E8F0]/60 p-1 w-fit">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                active ? 'text-[#0A2540]' : 'text-[#64748B] hover:text-[#0A2540]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="admin-active-tab"
                  transition={{ duration: 0.22, ease: EASE_ENGINEERING }}
                  className="absolute inset-0 rounded-md bg-white shadow-xs"
                />
              )}
              <Icon className="relative z-10 w-3.5 h-3.5" />
              <span className="relative z-10">{item.label}</span>
              {typeof item.count === 'number' && (
                <span className="relative z-10 font-mono text-[10px] font-semibold text-[#335C67] tabular-nums">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <AdminAnalyticsPanel
            orders={store.orders}
            licenses={store.licenses}
            quotes={store.quotes}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0A2540]">Recent Orders</h2>
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className="text-xs font-semibold text-[#0A2540] underline decoration-[#00D4FF] decoration-2 underline-offset-4"
                >
                  View all
                </button>
              </div>
              {store.orders.length === 0 ? (
                <p className="text-xs text-[#64748B]">No customer orders submitted yet.</p>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {store.orders.slice(0, 4).map((o) => (
                    <div key={o.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-mono font-semibold text-[#335C67]">{o.id}</p>
                        <p className="text-[#0A2540]">{o.businessName}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-semibold text-[#0A2540] tabular-nums">{formatTZS(o.totalTzs)}</p>
                        <StatusLabel status={o.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0A2540]">Recent Quotes & Tickets</h2>
                <button
                  type="button"
                  onClick={() => setTab('quotes')}
                  className="text-xs font-semibold text-[#0A2540] underline decoration-[#00D4FF] decoration-2 underline-offset-4"
                >
                  Review
                </button>
              </div>
              {store.quotes.length === 0 && store.tickets.length === 0 ? (
                <p className="text-xs text-[#64748B]">No inquiries or tickets yet.</p>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {store.quotes.slice(0, 3).map((q) => (
                    <div key={q.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-medium text-[#0A2540]">{q.businessName}</p>
                        <p className="text-[#64748B]">{q.service}</p>
                      </div>
                      <StatusLabel status={q.status} />
                    </div>
                  ))}
                  {store.tickets.slice(0, 2).map((tk) => (
                    <div key={tk.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-medium text-[#0A2540]">{tk.subject}</p>
                        <p className="font-mono text-[10px] text-[#64748B]">{tk.id}</p>
                      </div>
                      <StatusLabel status={tk.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0A2540]">Orders & Payment Verification</h2>
            <button
              type="button"
              onClick={exportOrdersCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0A2540] hover:border-[#00D4FF]"
            >
              <FileDown className="w-3.5 h-3.5 text-[#335C67]" />
              Export CSV
            </button>
          </div>
          {store.orders.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
              No orders recorded yet.
            </div>
          ) : (
            <div className="space-y-4">
              {store.orders.map((order) => {
                const duplicate = findDuplicateTransactionRef(
                  store.orders,
                  order.transactionRef,
                  order.id
                );
                const isRejecting = rejectingOrderId === order.id;

                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-3">
                      <div>
                        <p className="font-mono text-sm font-bold text-[#335C67]">{order.id}</p>
                        <p className="text-sm font-semibold text-[#0A2540] mt-0.5">
                          {order.customerName} · {order.businessName}
                        </p>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          {order.email} · {order.phone} · {formatDateShort(order.createdAt)}
                        </p>
                      </div>
                      <div className="text-right space-y-1.5">
                        <p className="font-mono text-base font-bold text-[#0A2540] tabular-nums">
                          {formatTZS(order.totalTzs)}
                        </p>
                        <select
                          aria-label={`Status for order ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="h-8 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs font-semibold text-[#0A2540]"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="text-[#64748B]">Payment Channel</p>
                        <p className="font-medium text-[#0A2540] mt-0.5">{order.paymentMethod}</p>
                      </div>
                      <div>
                        <p className="text-[#64748B]">Transaction Reference</p>
                        <div className="flex flex-wrap items-center gap-2 mt-0.5">
                          <span className="font-mono font-semibold text-[#0A2540]">
                            {order.transactionRef}
                          </span>
                          {duplicate && (
                            <span className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                              <AlertTriangle className="w-3 h-3" />
                              Duplicate ({duplicate.id})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {order.rejectionReason && (
                      <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                        <strong>Rejection Reason:</strong> {order.rejectionReason}
                      </div>
                    )}

                    {isRejecting && (
                      <div className="rounded-lg border border-rose-300 bg-rose-50 p-3 flex flex-col sm:flex-row gap-2">
                        <input
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Enter rejection reason (required)..."
                          className="h-9 flex-1 rounded-md border border-rose-300 bg-white px-3 text-xs text-[#0A2540]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!rejectReason.trim()) {
                              showToast('Please enter a rejection reason.');
                              return;
                            }
                            updateOrderStatus(order.id, 'Rejected', {
                              rejectionReason: rejectReason.trim(),
                            });
                            setRejectingOrderId(null);
                            setRejectReason('');
                          }}
                          className="h-9 rounded-md bg-rose-700 px-3 text-xs font-semibold text-white"
                        >
                          Confirm Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectingOrderId(null);
                            setRejectReason('');
                          }}
                          className="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#64748B]"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3">
                      <div className="text-xs text-[#64748B]">
                        {order.items
                          .map((i) => `${i.productName} (${i.tierLabel} ×${i.quantity})`)
                          .join(', ')}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(order)}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs font-semibold text-[#0A2540] hover:border-[#00D4FF]"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#335C67]" />
                          Invoice
                        </button>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, 'Verified')}
                          className="h-8 rounded-md border border-emerald-300 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                          Verify Payment
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectingOrderId(order.id);
                            setRejectReason(order.rejectionReason ?? '');
                          }}
                          className="h-8 rounded-md border border-rose-300 bg-rose-50 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, 'Delivered')}
                          className="h-8 rounded-md border border-sky-300 bg-sky-50 px-3 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                        >
                          Mark Delivered
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* LICENSES MANAGEMENT */}
      {tab === 'licenses' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0A2540]">Software Licensing Management</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={exportLicensesCsv}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0A2540] hover:border-[#00D4FF]"
              >
                <FileDown className="w-3.5 h-3.5 text-[#335C67]" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => setShowManualLicForm((v) => !v)}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#00D4FF] px-3.5 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
              >
                <Plus className="w-4 h-4" />
                Generate Manual License
              </button>
            </div>
          </div>

          {showManualLicForm && (
            <form
              onSubmit={handleSaveManualLicense}
              className="rounded-xl border border-[#00D4FF] bg-white p-5 space-y-4 shadow-sm"
            >
              <h3 className="text-sm font-bold text-[#0A2540]">Issue Manual Software License</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  value={manualLicForm.customerName}
                  onChange={(e) => setManualLicForm({ ...manualLicForm, customerName: e.target.value })}
                  placeholder="Customer Name *"
                  className={INPUT_CLS}
                />
                <input
                  type="email"
                  value={manualLicForm.customerEmail}
                  onChange={(e) => setManualLicForm({ ...manualLicForm, customerEmail: e.target.value })}
                  placeholder="Customer Email *"
                  className={INPUT_CLS}
                />
                <input
                  value={manualLicForm.businessName}
                  onChange={(e) => setManualLicForm({ ...manualLicForm, businessName: e.target.value })}
                  placeholder="Business Name"
                  className={INPUT_CLS}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={manualLicForm.productId}
                  onChange={(e) => setManualLicForm({ ...manualLicForm, productId: e.target.value })}
                  className={INPUT_CLS}
                >
                  {store.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <select
                  value={manualLicForm.licenseType}
                  onChange={(e) =>
                    setManualLicForm({
                      ...manualLicForm,
                      licenseType: e.target.value as LicenseRecord['licenseType'],
                    })
                  }
                  className={INPUT_CLS}
                >
                  <option value="Single Branch">Single Branch (2 devices)</option>
                  <option value="Multi-Branch">Multi-Branch (8 devices)</option>
                  <option value="Lifetime">Lifetime (25 devices)</option>
                  <option value="Enterprise">Enterprise (25 devices)</option>
                </select>
                <input
                  value={manualLicForm.notes}
                  onChange={(e) => setManualLicForm({ ...manualLicForm, notes: e.target.value })}
                  placeholder="Internal note (optional)"
                  className={INPUT_CLS}
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="h-9 rounded-md bg-[#0A2540] px-4 text-xs font-semibold text-[#F8FAFC]"
                >
                  Issue License Key
                </button>
                <button
                  type="button"
                  onClick={() => setShowManualLicForm(false)}
                  className="h-9 rounded-md border border-[#E2E8F0] px-4 text-xs font-medium text-[#64748B]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="search"
              value={licSearch}
              onChange={(e) => setLicSearch(e.target.value)}
              placeholder="Search key, customer, or email..."
              className={`${INPUT_CLS} sm:max-w-xs`}
            />
            <select
              value={licStatusFilter}
              onChange={(e) => setLicStatusFilter(e.target.value as 'All' | LicenseStatus)}
              className={`${INPUT_CLS} sm:w-40`}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Expired">Expired</option>
              <option value="Revoked">Revoked</option>
            </select>
            <select
              value={licProductFilter}
              onChange={(e) => setLicProductFilter(e.target.value)}
              className={`${INPUT_CLS} sm:w-56`}
            >
              <option value="All">All Products</option>
              {store.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
            <table className="w-full min-w-[900px] text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-left text-[#335C67]">
                  <th className="px-4 py-3 font-semibold">License Key</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Devices</th>
                  <th className="px-4 py-3 font-semibold">Support Expiry</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredLicenses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-[#64748B]">
                      No licenses match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredLicenses.map((lic) => (
                    <tr key={lic.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3 font-mono font-bold text-[#0A2540]">
                        {lic.licenseKey}
                        {lic.orderId && (
                          <div className="text-[10px] font-normal text-[#64748B]">{lic.orderId}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#0A2540]">{lic.businessName}</div>
                        <div className="text-[11px] text-[#64748B]">{lic.customerEmail}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#0A2540]">{lic.productName}</div>
                        <div className="text-[11px] text-[#64748B]">{lic.licenseType}</div>
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-[#0A2540]">
                        {lic.usedDevices}/{lic.maxDevices}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#335C67]">
                        {formatDateShort(lic.supportExpiryDate)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusLabel status={lic.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex flex-wrap justify-end items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => renewLicense(lic.id, 1)}
                            className="inline-flex h-7 items-center gap-1 rounded border border-emerald-300 bg-emerald-50 px-2 text-[10px] font-semibold text-emerald-800 hover:bg-emerald-100"
                          >
                            <RefreshCw className="w-3 h-3" />
                            +1 yr
                          </button>
                          <button
                            type="button"
                            onClick={() => resetLicenseDevices(lic.id)}
                            className="h-7 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 text-[10px] font-semibold text-[#0A2540] hover:border-[#00D4FF]"
                          >
                            Reset Devices
                          </button>
                          {lic.status === 'Active' ? (
                            <button
                              type="button"
                              onClick={() => updateLicense(lic.id, { status: 'Revoked' })}
                              className="h-7 rounded border border-rose-300 bg-rose-50 px-2 text-[10px] font-semibold text-rose-800 hover:bg-rose-100"
                            >
                              Revoke
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => updateLicense(lic.id, { status: 'Active' })}
                              className="h-7 rounded border border-sky-300 bg-sky-50 px-2 text-[10px] font-semibold text-sky-800 hover:bg-sky-100"
                            >
                              Activate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RELEASES / DOWNLOAD CENTER MANAGEMENT */}
      {tab === 'releases' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0A2540]">Download Center Releases</h2>
            <button
              type="button"
              onClick={() => {
                setRelForm(EMPTY_RELEASE_FORM);
                setEditingRelease(true);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#00D4FF] px-3.5 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
            >
              <Plus className="w-4 h-4" />
              Add Release
            </button>
          </div>

          {editingRelease && (
            <form
              onSubmit={handleSaveRelease}
              className="rounded-xl border border-[#00D4FF] bg-white p-5 space-y-4 shadow-sm"
            >
              <h3 className="text-sm font-bold text-[#0A2540]">
                {relForm.id ? 'Edit Release' : 'New Software Release'}
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={relForm.productId}
                  onChange={(e) => setRelForm({ ...relForm, productId: e.target.value })}
                  className={INPUT_CLS}
                >
                  {store.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <input
                  value={relForm.version}
                  onChange={(e) => setRelForm({ ...relForm, version: e.target.value })}
                  placeholder="Version (e.g. 2.5.0) *"
                  className={`${INPUT_CLS} font-mono`}
                />
                <select
                  value={relForm.fileType}
                  onChange={(e) =>
                    setRelForm({ ...relForm, fileType: e.target.value as ReleaseFileType })
                  }
                  className={INPUT_CLS}
                >
                  <option value="Installer">Installer</option>
                  <option value="User Manual">User Manual</option>
                  <option value="Release Notes">Release Notes</option>
                  <option value="Update Patch">Update Patch</option>
                </select>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <input
                  value={relForm.fileLabel}
                  onChange={(e) => setRelForm({ ...relForm, fileLabel: e.target.value })}
                  placeholder="File Name *"
                  className={`${INPUT_CLS} font-mono sm:col-span-2`}
                />
                <input
                  value={relForm.fileSizeLabel}
                  onChange={(e) => setRelForm({ ...relForm, fileSizeLabel: e.target.value })}
                  placeholder="Size (e.g. 64 MB)"
                  className={INPUT_CLS}
                />
                <input
                  type="date"
                  value={relForm.releaseDate}
                  onChange={(e) => setRelForm({ ...relForm, releaseDate: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  value={relForm.downloadUrl}
                  onChange={(e) => setRelForm({ ...relForm, downloadUrl: e.target.value })}
                  placeholder="Download URL placeholder"
                  className={`${INPUT_CLS} font-mono sm:col-span-2`}
                />
                <input
                  value={relForm.minSupportedVersion}
                  onChange={(e) => setRelForm({ ...relForm, minSupportedVersion: e.target.value })}
                  placeholder="Min Version (e.g. 2.0.0)"
                  className={`${INPUT_CLS} font-mono`}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <textarea
                  rows={2}
                  value={relForm.releaseNotesEn}
                  onChange={(e) => setRelForm({ ...relForm, releaseNotesEn: e.target.value })}
                  placeholder="Release Notes (EN) *"
                  className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0A2540]"
                />
                <textarea
                  rows={2}
                  value={relForm.releaseNotesSw}
                  onChange={(e) => setRelForm({ ...relForm, releaseNotesSw: e.target.value })}
                  placeholder="Maelezo ya Toleo (SW)"
                  className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0A2540]"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="h-9 rounded-md bg-[#0A2540] px-4 text-xs font-semibold text-[#F8FAFC]"
                >
                  Save Release
                </button>
                <button
                  type="button"
                  onClick={() => setEditingRelease(false)}
                  className="h-9 rounded-md border border-[#E2E8F0] px-4 text-xs font-medium text-[#64748B]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {store.releases.map((rel) => (
              <div
                key={rel.id}
                className="rounded-xl border border-[#E2E8F0] bg-white p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#0A2540]">{rel.productName}</span>
                    <span className="font-mono text-[#335C67]">v{rel.version}</span>
                    <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#335C67]">
                      {rel.fileType}
                    </span>
                    <StatusLabel status={rel.status} />
                  </div>
                  <p className="text-[#64748B]">{rel.releaseNotesEn}</p>
                  <p className="font-mono text-[11px] text-[#94A3B8]">
                    {rel.fileLabel} · {rel.fileSizeLabel} · Min v{rel.minSupportedVersion} · {rel.releaseDate}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      upsertRelease({
                        ...rel,
                        status: rel.status === 'Active' ? 'Archived' : 'Active',
                      })
                    }
                    className="h-8 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-[11px] font-semibold text-[#0A2540] hover:border-[#00D4FF]"
                  >
                    {rel.status === 'Active' ? 'Archive' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRelForm({
                        id: rel.id,
                        productId: rel.productId,
                        version: rel.version,
                        fileType: rel.fileType,
                        fileLabel: rel.fileLabel,
                        fileSizeLabel: rel.fileSizeLabel,
                        downloadUrl: rel.downloadUrl,
                        releaseNotesEn: rel.releaseNotesEn,
                        releaseNotesSw: rel.releaseNotesSw,
                        releaseDate: rel.releaseDate,
                        minSupportedVersion: rel.minSupportedVersion,
                        status: rel.status,
                      });
                      setEditingRelease(true);
                    }}
                    aria-label={`Edit release ${rel.version}`}
                    className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#335C67] hover:text-[#0A2540]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRelease(rel.id)}
                    aria-label={`Delete release ${rel.version}`}
                    className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#64748B] hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ARTICLES / KNOWLEDGE BASE CRUD */}
      {tab === 'articles' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0A2540]">Knowledge Base Articles</h2>
            <button
              type="button"
              onClick={() => {
                setArtForm(EMPTY_ARTICLE_FORM);
                setEditingArticle(true);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#00D4FF] px-3.5 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
            >
              <Plus className="w-4 h-4" />
              New Article
            </button>
          </div>

          {editingArticle && (
            <form
              onSubmit={handleSaveArticle}
              className="rounded-xl border border-[#00D4FF] bg-white p-5 space-y-4 shadow-sm"
            >
              <h3 className="text-sm font-bold text-[#0A2540]">
                {artForm.id ? 'Edit Article' : 'Create Knowledge Base Article'}
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={artForm.category}
                  onChange={(e) =>
                    setArtForm({ ...artForm, category: e.target.value as ArticleCategory })
                  }
                  className={INPUT_CLS}
                >
                  <option value="Linux">Linux</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                  <option value="Networking">Networking</option>
                  <option value="Software Dev">Software Dev</option>
                  <option value="IT Infrastructure">IT Infrastructure</option>
                </select>
                <input
                  value={artForm.slug}
                  onChange={(e) => setArtForm({ ...artForm, slug: e.target.value })}
                  placeholder="slug-auto-generated"
                  className={`${INPUT_CLS} font-mono`}
                />
                <select
                  value={artForm.status}
                  onChange={(e) =>
                    setArtForm({ ...artForm, status: e.target.value as 'Published' | 'Draft' })
                  }
                  className={INPUT_CLS}
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={artForm.titleEn}
                  onChange={(e) => setArtForm({ ...artForm, titleEn: e.target.value })}
                  placeholder="Title (EN) *"
                  className={INPUT_CLS}
                />
                <input
                  value={artForm.titleSw}
                  onChange={(e) => setArtForm({ ...artForm, titleSw: e.target.value })}
                  placeholder="Kichwa (SW)"
                  className={INPUT_CLS}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <textarea
                  rows={2}
                  value={artForm.excerptEn}
                  onChange={(e) => setArtForm({ ...artForm, excerptEn: e.target.value })}
                  placeholder="Short excerpt (EN) *"
                  className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0A2540]"
                />
                <textarea
                  rows={2}
                  value={artForm.excerptSw}
                  onChange={(e) => setArtForm({ ...artForm, excerptSw: e.target.value })}
                  placeholder="Muhtasari (SW)"
                  className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0A2540]"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <textarea
                  rows={4}
                  value={artForm.bodyEn}
                  onChange={(e) => setArtForm({ ...artForm, bodyEn: e.target.value })}
                  placeholder="Article body paragraphs (EN, one paragraph per line)"
                  className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0A2540]"
                />
                <textarea
                  rows={4}
                  value={artForm.bodySw}
                  onChange={(e) => setArtForm({ ...artForm, bodySw: e.target.value })}
                  placeholder="Aya za makala (SW, aya moja kwa mstari)"
                  className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0A2540]"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="h-9 rounded-md bg-[#0A2540] px-4 text-xs font-semibold text-[#F8FAFC]"
                >
                  Save Article
                </button>
                <button
                  type="button"
                  onClick={() => setEditingArticle(false)}
                  className="h-9 rounded-md border border-[#E2E8F0] px-4 text-xs font-medium text-[#64748B]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {store.articles.map((art) => (
              <div
                key={art.id}
                className="rounded-xl border border-[#E2E8F0] bg-white p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-[#335C67]">{art.category}</span>
                    <StatusLabel status={art.status} />
                  </div>
                  <p className="text-sm font-bold text-[#0A2540]">{art.titleEn}</p>
                  <p className="text-[#64748B]">{art.excerptEn}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      upsertArticle({
                        ...art,
                        status: art.status === 'Published' ? 'Draft' : 'Published',
                      })
                    }
                    className="h-8 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-[11px] font-semibold text-[#0A2540]"
                  >
                    {art.status === 'Published' ? 'Set Draft' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setArtForm({
                        id: art.id,
                        slug: art.slug,
                        category: art.category,
                        titleEn: art.titleEn,
                        titleSw: art.titleSw,
                        excerptEn: art.excerptEn,
                        excerptSw: art.excerptSw,
                        bodyEn: art.bodyEn.join('\n'),
                        bodySw: art.bodySw.join('\n'),
                        author: art.author,
                        readTimeMin: String(art.readTimeMin),
                        status: art.status,
                      });
                      setEditingArticle(true);
                    }}
                    aria-label={`Edit ${art.titleEn}`}
                    className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#335C67] hover:text-[#0A2540]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteArticle(art.id)}
                    aria-label={`Delete ${art.titleEn}`}
                    className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#64748B] hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PRODUCTS CRUD */}
      {tab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0A2540]">Software Products</h2>
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#00D4FF] px-3.5 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
            >
              <Plus className="w-4 h-4" />
              Add Software
            </button>
          </div>

          {editingProduct && (
            <form
              onSubmit={handleSaveProduct}
              className="rounded-xl border border-[#00D4FF] bg-white p-6 space-y-4 shadow-sm"
            >
              <h3 className="text-sm font-bold text-[#0A2540]">
                {prodForm.id ? 'Edit Software' : 'New Software Entry'}
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Name *</label>
                  <input
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Category</label>
                  <select
                    value={prodForm.category}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, category: e.target.value as SoftwareProduct['category'] })
                    }
                    className={INPUT_CLS}
                  >
                    <option value="Pharmacy">Pharmacy</option>
                    <option value="Education">Education</option>
                    <option value="Business">Business</option>
                    <option value="POS & Inventory">POS & Inventory</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Status</label>
                  <select
                    value={prodForm.status}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, status: e.target.value as ProductStatus })
                    }
                    className={INPUT_CLS}
                  >
                    <option value="Available">Available</option>
                    <option value="In Development">In Development</option>
                    <option value="Concept">Concept</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1">Summary (Card Preview) *</label>
                <textarea
                  rows={2}
                  value={prodForm.summaryEn}
                  onChange={(e) => setProdForm({ ...prodForm, summaryEn: e.target.value })}
                  className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0A2540] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1">Detailed Description</label>
                <textarea
                  rows={3}
                  value={prodForm.descriptionEn}
                  onChange={(e) => setProdForm({ ...prodForm, descriptionEn: e.target.value })}
                  placeholder="Full overview displayed on the product detail page..."
                  className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
                />
              </div>

              {/* Screenshot / Cover Image URL + local upload */}
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-[#0A2540]">
                    Screenshot / Cover Image (URL or Local Upload)
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0A2540] hover:border-[#00D4FF]">
                      <Upload className="w-3.5 h-3.5 text-[#335C67]" />
                      Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverImageUpload}
                        className="sr-only"
                      />
                    </label>
                    {prodForm.coverImageUrl && (
                      <button
                        type="button"
                        onClick={() => setProdForm({ ...prodForm, coverImageUrl: '' })}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-xs font-semibold text-rose-700 hover:border-rose-300"
                      >
                        <X className="w-3.5 h-3.5" />
                        Clear
                      </button>
                    )}
                  </div>
                </div>
                <input
                  value={prodForm.coverImageUrl}
                  onChange={(e) => setProdForm({ ...prodForm, coverImageUrl: e.target.value })}
                  placeholder="https://example.com/screenshot.png (or upload local image above)"
                  className={INPUT_CLS}
                />
                {prodForm.coverImageUrl && (
                  <div className="overflow-hidden rounded-md border border-[#E2E8F0] bg-[#0F172A] max-w-xs aspect-[16/9]">
                    <img
                      src={prodForm.coverImageUrl}
                      alt="Cover preview"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )}
                <p className="text-[11px] text-[#64748B]">
                  Uploaded images are stored as base64 in localStorage (max 1.5 MB). Leaves crisp UI mockup when empty.
                </p>
              </div>

              {/* Release & Download Settings */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Version</label>
                  <input
                    value={prodForm.version}
                    onChange={(e) => setProdForm({ ...prodForm, version: e.target.value })}
                    placeholder="e.g. Release 2.4"
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">File Size</label>
                  <input
                    value={prodForm.fileSizeLabel}
                    onChange={(e) => setProdForm({ ...prodForm, fileSizeLabel: e.target.value })}
                    placeholder="e.g. 64 MB"
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Platform</label>
                  <input
                    value={prodForm.platform}
                    onChange={(e) => setProdForm({ ...prodForm, platform: e.target.value })}
                    placeholder="Windows / Linux / Android / Web"
                    className={INPUT_CLS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Download Access Mode</label>
                  <select
                    value={prodForm.downloadAccess}
                    onChange={(e) =>
                      setProdForm({
                        ...prodForm,
                        downloadAccess: e.target.value as 'free_trial' | 'licensed',
                      })
                    }
                    className={INPUT_CLS}
                  >
                    <option value="free_trial">Free / Trial Download</option>
                    <option value="licensed">Licensed Download (Request Key / Buy)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Download Link (URL)</label>
                  <input
                    value={prodForm.downloadUrl}
                    onChange={(e) => setProdForm({ ...prodForm, downloadUrl: e.target.value })}
                    placeholder="https://downloads.mrdatatech.co.tz/..."
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Release Notes (EN)</label>
                  <textarea
                    rows={2}
                    value={prodForm.releaseNotesEn}
                    onChange={(e) => setProdForm({ ...prodForm, releaseNotesEn: e.target.value })}
                    placeholder="What changed in this release..."
                    className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Release Notes (SW)</label>
                  <textarea
                    rows={2}
                    value={prodForm.releaseNotesSw}
                    onChange={(e) => setProdForm({ ...prodForm, releaseNotesSw: e.target.value })}
                    placeholder="Mabadiliko katika toleo hili..."
                    className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Single Tier (TZS)</label>
                  <input
                    type="number"
                    value={prodForm.singlePrice}
                    onChange={(e) => setProdForm({ ...prodForm, singlePrice: e.target.value })}
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Multi-Branch Tier (TZS)</label>
                  <input
                    type="number"
                    value={prodForm.multiPrice}
                    onChange={(e) => setProdForm({ ...prodForm, multiPrice: e.target.value })}
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Lifetime Tier (TZS)</label>
                  <input
                    type="number"
                    value={prodForm.lifetimePrice}
                    onChange={(e) => setProdForm({ ...prodForm, lifetimePrice: e.target.value })}
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>
              </div>

              {prodError && <p className="text-xs text-rose-600">{prodError}</p>}

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="h-9 rounded-md bg-[#0A2540] px-4 text-xs font-semibold text-[#F8FAFC]"
                >
                  Save Software
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProduct(false)}
                  className="h-9 rounded-md border border-[#E2E8F0] px-4 text-xs font-semibold text-[#64748B] hover:text-[#0A2540]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
            <table className="w-full min-w-[780px] text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-left text-xs text-[#335C67]">
                  <th className="px-5 py-3 font-semibold">Product</th>
                  <th className="px-5 py-3 font-semibold">Version / Size</th>
                  <th className="px-5 py-3 font-semibold">Download Mode</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Base Price</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {store.products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0A2540]">{p.name}</p>
                      <p className="text-[11px] text-[#64748B]">{p.platform || p.connectivity}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#335C67]">
                      {p.version}
                      {p.fileSizeLabel ? ` · ${p.fileSizeLabel}` : ''}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <span
                        className={`font-semibold ${
                          (p.downloadAccess ?? 'licensed') === 'free_trial'
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {(p.downloadAccess ?? 'licensed') === 'free_trial' ? 'Free / Trial' : 'Licensed'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusLabel status={p.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-[#0A2540] tabular-nums">
                      {formatTZS(p.tiers[0]?.priceTzs ?? 0)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          aria-label={`Edit ${p.name}`}
                          className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#335C67] hover:text-[#0A2540] hover:border-[#94A3B8]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#64748B] hover:text-rose-600 hover:border-rose-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* QUOTES & INQUIRIES */}
      {tab === 'quotes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0A2540]">Quotes & Inquiries</h2>
            <button
              type="button"
              onClick={exportQuotesCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0A2540] hover:border-[#00D4FF]"
            >
              <FileDown className="w-3.5 h-3.5 text-[#335C67]" />
              Export CSV
            </button>
          </div>
          {store.quotes.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
              No quotation requests submitted yet.
            </div>
          ) : (
            <div className="space-y-4">
              {store.quotes.map((q) => {
                const draftNote = noteDrafts[q.id] ?? q.internalNotes;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-3">
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#335C67]">{q.id}</p>
                        <h3 className="text-sm font-bold text-[#0A2540] mt-0.5">
                          {q.name} · {q.businessName}
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          {q.service} · {q.budgetRange} · Prefer {q.preferredContact}
                        </p>
                      </div>
                      <select
                        aria-label={`Status for quote ${q.id}`}
                        value={q.status}
                        onChange={(e) => updateQuote(q.id, { status: e.target.value as QuoteStatus })}
                        className="h-8 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#0A2540]"
                      >
                        <option value="New">New</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Quoted">Quoted</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    <p className="text-sm text-[#335C67]">{q.description}</p>
                    <p className="text-xs text-[#64748B]">
                      {q.email} · {q.phone}
                    </p>

                    <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#E2E8F0]">
                      <input
                        value={draftNote}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Add internal note..."
                        aria-label={`Internal note for quote ${q.id}`}
                        className="h-9 flex-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs text-[#0A2540] focus:bg-white focus:border-[#00D4FF] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => updateQuote(q.id, { internalNotes: draftNote })}
                        className="h-9 rounded-md bg-[#0A2540] px-4 text-xs font-semibold text-[#F8FAFC]"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUPPORT TICKETS */}
      {tab === 'tickets' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0A2540]">Support Tickets</h2>
            <button
              type="button"
              onClick={exportTicketsCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0A2540] hover:border-[#00D4FF]"
            >
              <FileDown className="w-3.5 h-3.5 text-[#335C67]" />
              Export CSV
            </button>
          </div>
          {store.tickets.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
              No support tickets submitted yet.
            </div>
          ) : (
            <div className="space-y-4">
              {store.tickets.map((tk) => {
                const draft = ticketNoteDrafts[tk.id] ?? tk.resolutionNote ?? '';
                return (
                  <div
                    key={tk.id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#335C67]">{tk.id}</span>
                          <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                          <StatusLabel status={tk.priority} />
                        </div>
                        <h3 className="text-sm font-bold text-[#0A2540] mt-1">{tk.subject}</h3>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          {tk.name} · {tk.productOrService} · {tk.phone}
                        </p>
                      </div>
                      <select
                        aria-label={`Status for ticket ${tk.id}`}
                        value={tk.status}
                        onChange={(e) =>
                          updateTicket(tk.id, { status: e.target.value as TicketStatus })
                        }
                        className="h-8 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#0A2540]"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>

                    <p className="text-sm text-[#335C67]">{tk.message}</p>

                    <div className="flex flex-col sm:flex-row gap-2 border-t border-[#E2E8F0] pt-3">
                      <input
                        value={draft}
                        onChange={(e) =>
                          setTicketNoteDrafts((prev) => ({ ...prev, [tk.id]: e.target.value }))
                        }
                        placeholder="Resolution note..."
                        className="h-9 flex-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs text-[#0A2540] focus:bg-white focus:border-[#00D4FF] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateTicket(tk.id, { status: 'Resolved', resolutionNote: draft })
                        }
                        className="h-9 rounded-md border border-emerald-300 bg-emerald-50 px-4 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        Resolve Ticket
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SETTINGS */}
      {tab === 'settings' && (
        <div className="max-w-3xl space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0A2540]">Site & Contact Settings</h2>
            <button
              type="button"
              onClick={resetStoreData}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#64748B] hover:text-[#0A2540]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Defaults
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateSettings(settingsDraft);
            }}
            className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4 shadow-xs"
          >
            {/* Maintenance Mode Toggle */}
            <label className="flex items-center justify-between gap-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 cursor-pointer">
              <div>
                <p className="text-sm font-bold text-[#0A2540]">Maintenance Mode</p>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Displays a branded maintenance screen on public routes while keeping <span className="font-mono">/admin</span> and <span className="font-mono">/track</span> accessible.
                </p>
              </div>
              <input
                type="checkbox"
                checked={Boolean(settingsDraft.maintenanceMode)}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, maintenanceMode: e.target.checked })
                }
                className="h-5 w-5 rounded accent-[#0A2540] shrink-0"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="set-brand">
                  Brand Name
                </label>
                <input
                  id="set-brand"
                  value={settingsDraft.brandName}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, brandName: e.target.value })}
                  className={INPUT_LG_CLS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="set-tagline">
                  Tagline
                </label>
                <input
                  id="set-tagline"
                  value={settingsDraft.tagline}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline: e.target.value })}
                  className={`${INPUT_LG_CLS} font-mono text-xs`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="set-wa">
                  WhatsApp Number
                </label>
                <input
                  id="set-wa"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                  }
                  className={`${INPUT_LG_CLS} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="set-phone">
                  Phone Number
                </label>
                <input
                  id="set-phone"
                  value={settingsDraft.phone}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                  className={`${INPUT_LG_CLS} font-mono`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="set-email">
                  Contact Email
                </label>
                <input
                  id="set-email"
                  value={settingsDraft.email}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                  className={INPUT_LG_CLS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="set-location">
                  Office Location
                </label>
                <input
                  id="set-location"
                  value={settingsDraft.location}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, location: e.target.value })}
                  className={INPUT_LG_CLS}
                />
              </div>
            </div>

            <div className="border-t border-[#E2E8F0] pt-4 space-y-3">
              <p className="text-xs font-bold text-[#0A2540]">Checkout Payment Instructions</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">M-Pesa</label>
                  <input
                    value={settingsDraft.mpesaPaybill}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, mpesaPaybill: e.target.value })
                    }
                    className={`${INPUT_CLS} font-mono text-xs`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Mixx by Yas / Tigo Pesa</label>
                  <input
                    value={settingsDraft.tigoPaybill}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, tigoPaybill: e.target.value })
                    }
                    className={`${INPUT_CLS} font-mono text-xs`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Airtel Money</label>
                  <input
                    value={settingsDraft.airtelPaybill}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, airtelPaybill: e.target.value })
                    }
                    className={`${INPUT_CLS} font-mono text-xs`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Bank Transfer</label>
                  <input
                    value={settingsDraft.bankDetails}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, bankDetails: e.target.value })
                    }
                    className={`${INPUT_CLS} font-mono text-xs`}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="h-10 rounded-md bg-[#00D4FF] px-5 text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
            >
              Save Settings
            </button>
          </form>
        </div>
      )}

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
};
