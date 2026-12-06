import type {
  AdminAccount,
  AdminNotification,
  AnalyticsEvents,
  AuditLog,
  Company,
  Invitation,
  LandingPageContent,
  Locale,
  LoginActivity,
  MediaAsset,
  ProductLabel,
  ProductRequestEvent,
  QuoteRequest,
  SecuritySettings,
  GeneralSettings,
  SupportTicket,
  SystemHealthCheck,
  TicketTopic,
  TrafficSourceCategory,
  UserRecord,
  VerificationRecord,
  VisitEvent,
  CategoryRecord,
} from '../types';
import { products } from '@/data/products';
import { categories } from '@/data/categories';
import type { AdminProduct } from '../types';

function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const now = new Date('2026-12-06T12:00:00Z').getTime();
const daysAgo = (d: number): string => new Date(now - d * 86400000).toISOString();
const hoursAgo = (h: number): string => new Date(now - h * 3600000).toISOString();

export const adminAccounts: AdminAccount[] = [
  { id: 'adm-owner', fullName: 'Reza Alborz', email: 'owner@hatef.example', roleId: 'owner', status: 'active', lastLogin: hoursAgo(2), createdAt: daysAgo(420) },
  { id: 'adm-super', fullName: 'Sara Ahmadi', email: 'sara@hatef.example', roleId: 'super_admin', status: 'active', lastLogin: hoursAgo(5), createdAt: daysAgo(300) },
  { id: 'adm-product', fullName: 'Mohammad Karimi', email: 'm.karimi@hatef.example', roleId: 'product_manager', status: 'active', lastLogin: hoursAgo(26), createdAt: daysAgo(210) },
  { id: 'adm-support', fullName: 'Neda Hosseini', email: 'neda@hatef.example', roleId: 'support_manager', status: 'active', lastLogin: hoursAgo(8), createdAt: daysAgo(180) },
  { id: 'adm-verify', fullName: 'Kourosh Moradi', email: 'kourosh@hatef.example', roleId: 'verification_manager', status: 'suspended', lastLogin: daysAgo(12), createdAt: daysAgo(150) },
  { id: 'adm-content', fullName: 'Lena Farhadi', email: 'lena@hatef.example', roleId: 'content_manager', status: 'invited', lastLogin: null, createdAt: daysAgo(3) },
];

export const companies: Company[] = [
  { id: 'com-iralco', name: 'Iran Aluminium Company (IRALCO)', slug: 'iralco', country: 'Iran', website: 'https://iralco.example', email: 'sales@iralco.example', phone: '+98 21 0000000', contactPerson: 'Mr. Rezaei', status: 'active', description: 'Primary aluminium producer.' },
  { id: 'com-mobarakeh', name: 'Mobarakeh Steel Company', slug: 'mobarakeh-steel', country: 'Iran', website: 'https://mobarakeh.example', email: 'info@mobarakeh.example', status: 'active', description: 'Flat and long steel products.' },
  { id: 'com-sepehr', name: 'Sepehr Steel Trading', slug: 'sepehr-steel', country: 'UAE', website: 'https://sepehr.example', email: 'trade@sepehr.example', status: 'inactive', description: 'Regional trading partner.' },
];

export const productLabels: ProductLabel[] = [
  { id: 'lbl-iso', name: 'ISO 9001', slug: 'iso-9001', color: '#1C5FA8', description: 'Certified quality management.', status: 'active' },
  { id: 'lbl-export', name: 'Export Grade', slug: 'export-grade', color: '#20C45A', description: 'Suitable for export markets.', status: 'active' },
  { id: 'lbl-stock', name: 'In Stock', slug: 'in-stock', color: '#45658F', description: 'Ready stock available.', status: 'active' },
  { id: 'lbl-custom', name: 'Custom Made', slug: 'custom-made', color: '#D97A3F', description: 'Made to order.', status: 'active' },
];

export const adminProducts: AdminProduct[] = products.map((p, i) => ({
  ...p,
  status: i % 5 === 4 ? 'draft' : i % 7 === 6 ? 'archived' : 'published',
  updatedAt: daysAgo(i % 20),
  companyId: p.materialFamily === 'Aluminum' ? 'com-iralco' : p.materialFamily === 'Iron & Steel' ? 'com-mobarakeh' : undefined,
  labelIds: [i % 2 === 0 ? 'lbl-iso' : 'lbl-export', 'lbl-stock'].filter(Boolean),
  featured: i < 4,
  madeToOrder: !p.inStock,
  availability: p.inStock ? 'in_stock' : 'made_to_order',
}));

export const users: UserRecord[] = [
  { id: 'usr-001', fullName: 'Ali Rahimi', email: 'ali.rahimi@example.com', phone: '+98 912 0000001', country: 'Iran', companyName: 'Rahimi Construction', businessRole: 'broker', preferredLanguage: 'fa', registeredAt: daysAgo(2), lastLogin: hoursAgo(3), verificationStatus: 'pending', accountStatus: 'active', internalNotes: [] },
  { id: 'usr-002', fullName: 'Fatemeh Zare', email: 'f.zare@example.com', phone: '+98 912 0000002', country: 'Iran', businessRole: 'principal_buyer', preferredLanguage: 'fa', registeredAt: daysAgo(10), lastLogin: daysAgo(1), verificationStatus: 'verified', accountStatus: 'active', internalNotes: [{ id: 'n1', adminId: 'adm-super', text: 'Verified business customer.', createdAt: daysAgo(8) }] },
  { id: 'usr-003', fullName: 'Omar Nasser', email: 'omar.nasser@example.ae', phone: '+971 50 0000003', country: 'UAE', companyName: 'Nasser Trading LLC', businessRole: 'principal_buyer', preferredLanguage: 'ar', registeredAt: daysAgo(20), lastLogin: daysAgo(4), verificationStatus: 'rejected', accountStatus: 'active', internalNotes: [] },
  { id: 'usr-004', fullName: 'Mehdi Kazemi', email: 'm.kazemi@example.com', phone: '+98 912 0000004', country: 'Iran', registeredAt: daysAgo(35), lastLogin: null, verificationStatus: 'not_submitted', accountStatus: 'suspended', internalNotes: [] },
  { id: 'usr-005', fullName: 'Yusuf Al-Balushi', email: 'yusuf@example.om', phone: '+968 90 000005', country: 'Oman', companyName: 'Al-Balushi Metals', businessRole: 'broker', preferredLanguage: 'en', registeredAt: daysAgo(50), lastLogin: daysAgo(6), verificationStatus: 'requested_info', accountStatus: 'active', internalNotes: [] },
  { id: 'usr-006', fullName: 'Hassan Qureshi', email: 'h.qureshi@example.pk', phone: '+92 300 0000006', country: 'Pakistan', businessRole: 'principal_buyer', preferredLanguage: 'en', registeredAt: daysAgo(65), lastLogin: daysAgo(9), verificationStatus: 'verified', accountStatus: 'blocked', internalNotes: [] },
];

export const verifications: VerificationRecord[] = [
  {
    id: 'ver-001', userId: 'usr-001', type: 'business', submittedAt: daysAgo(1), status: 'pending',
    fields: { companyLegalName: 'Rahimi Construction', registrationNumber: 'RC-99213', website: 'https://rahimi.example', businessAddress: 'Tehran, Iran', contactName: 'Ali Rahimi', contactRole: 'Owner' },
    documents: [{ id: 'doc-1', label: 'Registration Certificate', fileName: 'rc.pdf', mockRef: 'mock://docs/rc-001' }],
  },
  {
    id: 'ver-002', userId: 'usr-003', type: 'business', submittedAt: daysAgo(15), status: 'rejected',
    fields: { companyLegalName: 'Nasser Trading LLC', registrationNumber: 'NT-4421', businessAddress: 'Dubai, UAE', contactName: 'Omar Nasser' },
    documents: [{ id: 'doc-2', label: 'Business License', fileName: 'license.pdf', mockRef: 'mock://docs/lic-003' }],
    reviewedBy: 'adm-verify', reviewedAt: daysAgo(12), rejectionReason: 'Invalid Document', decisionNote: 'License image unreadable.',
  },
  {
    id: 'ver-003', userId: 'usr-005', type: 'individual', submittedAt: daysAgo(5), status: 'requested_info',
    fields: { fullName: 'Yusuf Al-Balushi', nationality: 'Omani', residence: 'Muscat, Oman', phone: '+968 90 000005', documentType: 'Passport', documentNumber: 'P-88213' },
    documents: [{ id: 'doc-3', label: 'Passport', fileName: 'passport.jpg', mockRef: 'mock://docs/pass-005' }],
    reviewedBy: 'adm-verify', reviewedAt: daysAgo(4), decisionNote: 'Please provide a clearer image.',
  },
];

export const quoteRequests: QuoteRequest[] = [
  {
    id: 'req-1001', userId: 'usr-001', productId: 'hta-copper-busbar', companyId: 'com-iralco', submittedAt: daysAgo(1),
    destinationCountry: 'Oman', destinationPort: 'Sohar', shippingMethod: 'Sea', packagingRequirements: 'Export crates',
    desiredTimeframe: 'Within 30 days', quantity: 5, unit: 'tons', additionalRequirements: 'Mill certificate required',
    userMessage: 'Please share best price and lead time.', status: 'new', internalNotes: [],
    statusHistory: [{ id: 'h1', status: 'new', adminId: 'system', createdAt: daysAgo(1) }],
  },
  {
    id: 'req-1002', userId: 'usr-002', productId: 'hta-aluminum-sheet-5052', submittedAt: daysAgo(3),
    destinationCountry: 'India', destinationPort: 'Mundra', shippingMethod: 'Sea', quantity: 12, unit: 'tons',
    desiredTimeframe: 'Within 45 days', status: 'under_review', assignedAdminId: 'adm-support', internalNotes: [],
    statusHistory: [{ id: 'h2', status: 'new', adminId: 'system', createdAt: daysAgo(3) }, { id: 'h3', status: 'under_review', adminId: 'adm-support', createdAt: daysAgo(2) }],
  },
  {
    id: 'req-1003', userId: 'usr-005', productId: 'hta-stainless-steel-seamless-pipe', submittedAt: daysAgo(6),
    destinationCountry: 'Qatar', quantity: 3, unit: 'tons', status: 'approved', assignedAdminId: 'adm-support',
    internalNotes: [{ id: 'tn1', adminId: 'adm-support', text: 'Stock confirmed.', createdAt: daysAgo(5) }],
    statusHistory: [{ id: 'h4', status: 'new', adminId: 'system', createdAt: daysAgo(6) }, { id: 'h5', status: 'approved', adminId: 'adm-support', createdAt: daysAgo(5) }],
  },
  {
    id: 'req-1004', userId: 'usr-003', productId: 'hta-iron-wire', submittedAt: daysAgo(9),
    destinationCountry: 'Pakistan', quantity: 8, unit: 'tons', status: 'rejected', assignedAdminId: 'adm-support',
    internalNotes: [], statusHistory: [{ id: 'h6', status: 'new', adminId: 'system', createdAt: daysAgo(9) }, { id: 'h7', status: 'rejected', adminId: 'adm-support', createdAt: daysAgo(8), note: 'Product Unavailable' }],
  },
];

export const supportTickets: SupportTicket[] = [
  {
    id: 'tkt-2001', subject: 'Question about copper busbar dimensions', userId: 'usr-001', productId: 'hta-copper-busbar',
    topicId: 'top-product', sensitivitySnapshot: 'high', priority: 'high', assignedAdminId: 'adm-support', status: 'open', createdAt: hoursAgo(6), updatedAt: hoursAgo(1),
    messages: [
      { id: 'm1', authorType: 'user', authorId: 'usr-001', body: 'Can you supply 100x10mm busbar?', createdAt: hoursAgo(6) },
      { id: 'm2', authorType: 'admin', authorId: 'adm-support', body: 'Yes, that size is available. Confirming lead time.', createdAt: hoursAgo(1) },
    ],
  },
  {
    id: 'tkt-2002', subject: 'Invoice copy request', userId: 'usr-002', topicId: 'top-billing', sensitivitySnapshot: 'normal', priority: 'normal', status: 'in_progress',
    assignedAdminId: 'adm-support', createdAt: daysAgo(2), updatedAt: hoursAgo(10),
    messages: [
      { id: 'm3', authorType: 'user', authorId: 'usr-002', body: 'Please resend the invoice.', createdAt: daysAgo(2) },
      { id: 'm4', authorType: 'internal', authorId: 'adm-support', body: 'Checking billing system.', createdAt: hoursAgo(10) },
    ],
  },
  {
    id: 'tkt-2003', subject: 'Shipping delay update', userId: 'usr-005', productId: 'hta-aluminum-coil', topicId: 'top-shipping', sensitivitySnapshot: 'urgent', priority: 'urgent',
    status: 'waiting_user', createdAt: daysAgo(4), updatedAt: daysAgo(1),
    messages: [{ id: 'm5', authorType: 'admin', authorId: 'adm-support', body: 'Need your confirmation on port.', createdAt: daysAgo(1) }],
  },
];

export const ticketTopics: TicketTopic[] = [
  { id: 'top-product', name: 'Product Information', description: 'Questions about specifications or availability.', sensitivity: 'high', isActive: true, createdAt: daysAgo(120), updatedAt: daysAgo(30) },
  { id: 'top-billing', name: 'Billing & Invoices', description: 'Invoices, payments, and proforma requests.', sensitivity: 'normal', isActive: true, createdAt: daysAgo(120), updatedAt: daysAgo(20) },
  { id: 'top-shipping', name: 'Shipping & Delivery', description: 'Lead times, ports, and shipment tracking.', sensitivity: 'urgent', isActive: true, createdAt: daysAgo(110), updatedAt: daysAgo(15) },
  { id: 'top-account', name: 'Account & Verification', description: 'Account access and identity verification help.', sensitivity: 'normal', isActive: true, createdAt: daysAgo(100), updatedAt: daysAgo(10) },
  { id: 'top-legacy', name: 'Legacy Topic (Retired)', description: 'Archived topic kept for historical tickets.', sensitivity: 'low', isActive: false, createdAt: daysAgo(200), updatedAt: daysAgo(60) },
];

export const invitations: Invitation[] = [
  { id: 'inv-3001', token: 'mock-inv-9f2a7c1b4e', requestId: 'req-1001', brokerUserId: 'usr-001', buyerEmail: 'buyer@example.com', status: 'pending', createdAt: hoursAgo(4), expiresAt: new Date(now + 7 * 86400000).toISOString() },
];

export const analyticsEvents: AnalyticsEvents = (() => {
  const rand = seeded(97);
  const sources: TrafficSourceCategory[] = ['google_organic', 'instagram', 'facebook', 'linkedin', 'direct', 'referral', 'other_search', 'unknown'];
  const locales: Locale[] = ['en', 'fa', 'ar'];
  const visits: VisitEvent[] = Array.from({ length: 240 }, (_, i) => {
    const daysBack = Math.floor(rand() * 90);
    const ts = new Date(now - daysBack * 86400000 - Math.floor(rand() * 86400000)).toISOString();
    const sourceRoll = rand();
    const source: TrafficSourceCategory = sourceRoll < 0.34 ? 'google_organic' : sourceRoll < 0.5 ? 'direct' : sourceRoll < 0.62 ? 'instagram' : sourceRoll < 0.72 ? 'referral' : sourceRoll < 0.8 ? 'facebook' : sourceRoll < 0.86 ? 'linkedin' : sourceRoll < 0.92 ? 'other_search' : 'unknown';
    return {
      id: `vis-${i}`,
      timestamp: ts,
      source: sources.includes(source) ? source : 'unknown',
      landingPage: i % 3 === 0 ? '/products' : i % 3 === 1 ? '/' : '/products/hta-copper-busbar',
      locale: locales[Math.floor(rand() * locales.length)],
      campaign: i % 5 === 0 ? 'spring-2026' : undefined,
    };
  });
  const requestEvents: ProductRequestEvent[] = quoteRequests.map((r, i) => ({
    id: `rev-${i}`,
    requestId: r.id,
    productId: r.productId,
    categoryId: undefined,
    timestamp: r.submittedAt,
    locale: (r.locale ?? locales[i % locales.length]) as Locale,
    source: sources[i % sources.length],
  }));
  return { visits, requests: requestEvents };
})();

export const auditLogs: AuditLog[] = [
  { id: 'log-1', adminId: 'adm-product', action: 'update', module: 'products', targetType: 'product', targetId: 'hta-copper-busbar', targetLabel: 'Copper Busbar', ip: '10.0.0.12', createdAt: hoursAgo(3), result: 'success', before: { status: 'draft' }, after: { status: 'published' } },
  { id: 'log-2', adminId: 'adm-support', action: 'approve', module: 'requests', targetType: 'request', targetId: 'req-1003', targetLabel: 'Request req-1003', ip: '10.0.0.20', createdAt: daysAgo(5), result: 'success', before: { status: 'under_review' }, after: { status: 'approved' } },
  { id: 'log-3', adminId: 'adm-verify', action: 'reject', module: 'verification', targetType: 'verification', targetId: 'ver-002', targetLabel: 'Verification ver-002', ip: '10.0.0.30', createdAt: daysAgo(12), result: 'success' },
  { id: 'log-4', adminId: 'adm-super', action: 'create', module: 'admins', targetType: 'admin', targetId: 'adm-content', targetLabel: 'Lena Farhadi', ip: '10.0.0.5', createdAt: daysAgo(3), result: 'success' },
  { id: 'log-5', adminId: 'adm-product', action: 'delete', module: 'labels', targetType: 'label', targetId: 'lbl-old', targetLabel: 'Old Label', ip: '10.0.0.12', createdAt: daysAgo(7), result: 'failure' },
];

export const notifications: AdminNotification[] = [
  { id: 'ntf-1', type: 'new_registration', title: 'New user registration', body: 'Ali Rahimi registered.', createdAt: hoursAgo(2), read: false, linkTo: '/admin/users/usr-001' },
  { id: 'ntf-2', type: 'verification_submitted', title: 'Verification submitted', body: 'Rahimi Construction submitted documents.', createdAt: hoursAgo(20), read: false, linkTo: '/admin/verifications/ver-001' },
  { id: 'ntf-3', type: 'quote_request', title: 'New quote request', body: 'Request req-1001 received.', createdAt: daysAgo(1), read: false, linkTo: '/admin/requests/req-1001' },
  { id: 'ntf-4', type: 'ticket_created', title: 'New support ticket', body: 'Ticket tkt-2001 opened.', createdAt: hoursAgo(6), read: true, linkTo: '/admin/tickets/tkt-2001' },
  { id: 'ntf-5', type: 'assignment', title: 'Request assigned', body: 'req-1002 assigned to you.', createdAt: daysAgo(2), read: true, linkTo: '/admin/requests/req-1002' },
];

export const mediaAssets: MediaAsset[] = [
  { id: 'med-1', name: 'copper-busbar.jpg', type: 'image', mimeType: 'image/jpeg', size: 245000, dimensions: '1600x1200', url: '/images/products/Copper_Busbar.jpg', uploadedAt: daysAgo(30), usage: ['Copper Busbar'] },
  { id: 'med-2', name: 'aluminum-5052.jpg', type: 'image', mimeType: 'image/jpeg', size: 198000, dimensions: '1400x1050', url: '/images/products/Aluminum_5052.jpg', uploadedAt: daysAgo(25), usage: ['Aluminum Sheet 5052'] },
  { id: 'med-3', name: 'busbar-drawing.pdf', type: 'drawing', mimeType: 'application/pdf', size: 512000, url: 'mock://docs/drawing-1', uploadedAt: daysAgo(20), usage: [] },
  { id: 'med-4', name: 'catalog-2026.pdf', type: 'document', mimeType: 'application/pdf', size: 1024000, url: 'mock://docs/catalog-2026', uploadedAt: daysAgo(15), usage: ['Landing Page'] },
];

export const loginActivity: LoginActivity[] = [
  { id: 'la-1', adminId: 'adm-owner', ip: '10.0.0.2', at: hoursAgo(2), result: 'success' },
  { id: 'la-2', adminId: 'adm-super', ip: '10.0.0.5', at: hoursAgo(5), result: 'success' },
  { id: 'la-3', adminId: 'adm-verify', ip: '203.0.113.9', at: daysAgo(11), result: 'failure' },
];

export const categoryRecords: CategoryRecord[] = categories.map((c) => ({
  id: c.id,
  name: { en: c.name, fa: c.name, ar: c.name },
  slug: c.slug,
  parentId: c.parentId,
  level: c.level,
  sortOrder: c.sortOrder,
  status: c.status,
  visibility: 'visible',
  children: c.children
    ? c.children.map((child) => ({
        id: child.id,
        name: { en: child.name, fa: child.name, ar: child.name },
        slug: child.slug,
        parentId: child.parentId,
        level: child.level,
        sortOrder: child.sortOrder,
        status: child.status,
        visibility: 'visible' as const,
        children: child.children
          ? child.children.map((gc) => ({
              id: gc.id,
              name: { en: gc.name, fa: gc.name, ar: gc.name },
              slug: gc.slug,
              parentId: gc.parentId,
              level: gc.level,
              sortOrder: gc.sortOrder,
              status: gc.status,
              visibility: 'visible' as const,
            }))
          : undefined,
      }))
    : undefined,
}));

export const landingPage: LandingPageContent = {
  hero: {
    title: { en: 'Precision Steel. Global Quality.', fa: 'فولاد دقیق. کیفیت جهانی.', ar: 'فولاذ دقيق. جودة عالمية.' },
    description: { en: 'Leading importer and distributor of alloy steel.', fa: 'واردکننده و توزیع‌کننده پیشرو فولاد آلیاژی.', ar: 'المستورد والموزع الرائد للفولاذ السبائكي.' },
    image: '/images/hero-factory.jpg',
    ctaLabel: { en: 'View All Products', fa: 'مشاهده محصولات', ar: 'عرض جميع المنتجات' },
    ctaLink: '/products',
  },
  sections: [
    { id: 'sec-hero', name: 'Hero', visible: true },
    { id: 'sec-stats', name: 'Statistics', visible: true },
    { id: 'sec-vault', name: 'Product Vault', visible: true },
    { id: 'sec-projects', name: 'Industrial Projects', visible: false },
  ],
  featuredCategoryIds: ['copper', 'aluminum', 'iron-steel'],
  featuredProductIds: ['hta-copper-busbar', 'hta-aluminum-sheet-5052', 'hta-stainless-steel-seamless-pipe'],
  draft: true,
};

export const generalSettings: GeneralSettings = {
  websiteName: 'Hatef Tejarat Alborz',
  contactEmail: 'info@hatef.example',
  contactPhone: '+98 21 0000000',
  address: 'Tehran, Iran',
  socialLinks: [
    { label: 'LinkedIn', url: 'https://linkedin.example' },
    { label: 'Instagram', url: 'https://instagram.example' },
  ],
  defaultLanguage: 'en',
  enabledLanguages: ['en', 'fa', 'ar'],
  timeZone: 'Asia/Tehran',
  dateFormat: 'YYYY-MM-DD',
  defaultMetaTitle: 'Hatef Tejarat Alborz',
  defaultMetaDescription: 'Industrial metals supplier.',
};

export const securitySettings: SecuritySettings = {
  sessionTimeoutMinutes: 30,
  passwordMinLength: 8,
  passwordRequireSymbol: true,
  passwordRequireNumber: true,
  twoFactorEnabled: false,
};

export const systemHealth: SystemHealthCheck[] = [
  { id: 'api', label: 'API Status', status: 'unavailable', detail: 'No backend connected.' },
  { id: 'db', label: 'Database', status: 'unavailable', detail: 'No database connected.' },
  { id: 'storage', label: 'Storage Usage', status: 'demo', detail: 'Mock usage: 1.2 GB of 10 GB.' },
  { id: 'jobs', label: 'Background Jobs', status: 'unavailable', detail: 'No job runner connected.' },
  { id: 'backup', label: 'Last Backup', status: 'unavailable', detail: 'No backup service connected.' },
];