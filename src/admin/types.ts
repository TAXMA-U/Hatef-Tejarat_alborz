import type { ProductDetail, ContentBlock, ProductVariant } from '@/data/contentBlocks';

export type Locale = 'en' | 'fa' | 'ar';

export type LocalizedText = Record<Locale, string>;

export type AdminRoleId =
  | 'owner'
  | 'super_admin'
  | 'product_manager'
  | 'support_manager'
  | 'verification_manager'
  | 'content_manager'
  | 'analyst';

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'approve'
  | 'export'
  | 'manage_permissions';

export type PermissionModule =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'labels'
  | 'companies'
  | 'requests'
  | 'tickets'
  | 'users'
  | 'verification'
  | 'admins'
  | 'roles'
  | 'activity_logs'
  | 'website'
  | 'media'
  | 'settings';

export type PermissionMatrix = Record<PermissionModule, PermissionAction[]>;

export type AdminRole = {
  id: AdminRoleId;
  name: string;
  description: string;
  permissions: PermissionMatrix;
  system?: boolean;
};

export type AdminAccountStatus = 'active' | 'suspended' | 'invited';

export type AdminAccount = {
  id: string;
  fullName: string;
  email: string;
  roleId: AdminRoleId;
  status: AdminAccountStatus;
  lastLogin: string | null;
  createdAt: string;
};

export type AdminSession = {
  adminId: string;
  fullName: string;
  email: string;
  roleId: AdminRoleId;
};

export type ProductStatus = 'draft' | 'published' | 'archived';

export type AdminProduct = ProductDetail & {
  status: ProductStatus;
  updatedAt: string;
  companyId?: string;
  labelIds: string[];
  featured: boolean;
  madeToOrder: boolean;
  availability: 'in_stock' | 'out_of_stock' | 'made_to_order';
  seo?: {
    metaTitle?: LocalizedText;
    metaDescription?: LocalizedText;
    keywords?: string;
    canonicalUrl?: string;
  };
};

export type CategoryRecord = {
  id: string;
  name: LocalizedText;
  slug: string;
  parentId?: string;
  level: number;
  sortOrder: number;
  status: 'active' | 'planned_empty';
  description?: LocalizedText;
  image?: string;
  visibility: 'visible' | 'hidden';
  seo?: {
    metaTitle?: LocalizedText;
    metaDescription?: LocalizedText;
  };
  children?: CategoryRecord[];
};

export type ProductLabel = {
  id: string;
  name: string;
  slug: string;
  color: string;
  description?: string;
  status: 'active' | 'archived';
};

export type Company = {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  country: string;
  address?: string;
  website?: string;
  email?: string;
  phone?: string;
  contactPerson?: string;
  status: 'active' | 'inactive';
};

export type RequestStatus =
  | 'new'
  | 'pending'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'completed';

export type QuoteRequest = {
  id: string;
  userId: string;
  productId: string;
  variantName?: string;
  companyId?: string;
  principalBuyerUserId?: string;
  verificationSubmissionId?: string;
  invitationId?: string;
  submittedAt: string;
  destinationCountry: string;
  destinationPort?: string;
  shippingMethod?: string;
  packagingRequirements?: string;
  desiredTimeframe?: string;
  quantity: number;
  unit: string;
  additionalRequirements?: string;
  userMessage?: string;
  locale?: Locale;
  attachments?: { name: string; url: string }[];
  status: RequestStatus;
  assignedAdminId?: string;
  internalNotes: { id: string; adminId: string; text: string; createdAt: string }[];
  statusHistory: { id: string; status: RequestStatus; adminId: string; createdAt: string; note?: string }[];
};

export type TicketStatus = 'open' | 'in_progress' | 'waiting_user' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';

export type TicketMessage = {
  id: string;
  authorType: 'user' | 'admin' | 'internal';
  authorId: string;
  body: string;
  createdAt: string;
  attachments?: { name: string; url: string }[];
};

export type TicketTopic = {
  id: string;
  name: string;
  description?: string;
  sensitivity: TicketPriority;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SupportTicket = {
  id: string;
  subject: string;
  userId: string;
  productId?: string;
  topicId?: string;
  sensitivitySnapshot?: TicketPriority;
  priority: TicketPriority;
  assignedAdminId?: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
};

export type InvitationStatus = 'pending' | 'accepted' | 'expired' | 'revoked';

export type Invitation = {
  id: string;
  token: string;
  requestId: string;
  brokerUserId: string;
  principalBuyerUserId?: string;
  buyerEmail?: string;
  verificationSubmissionId?: string;
  status: InvitationStatus;
  createdAt: string;
  expiresAt?: string;
  acceptedAt?: string;
  revokedAt?: string;
};

export type VerificationStatus =
  | 'not_submitted'
  | 'pending'
  | 'verified'
  | 'rejected'
  | 'requested_info';

export type BusinessRole = 'broker' | 'principal_buyer';

export type AccountStatus = 'active' | 'suspended' | 'blocked';

export type UserRecord = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  companyName?: string;
  businessRole?: BusinessRole;
  preferredLanguage?: Locale;
  registeredAt: string;
  lastLogin: string | null;
  verificationStatus: VerificationStatus;
  accountStatus: AccountStatus;
  internalNotes: { id: string; adminId: string; text: string; createdAt: string }[];
};

export type VerificationType = 'individual' | 'business';

export type VerificationDocument = {
  id: string;
  label: string;
  fileName: string;
  mockRef: string;
};

export type VerificationRecord = {
  id: string;
  userId: string;
  type: VerificationType;
  submittedAt: string;
  status: VerificationStatus;
  fields: Record<string, string>;
  documents: VerificationDocument[];
  reviewedBy?: string;
  reviewedAt?: string;
  decisionNote?: string;
  rejectionReason?: string;
};

export type AuditLog = {
  id: string;
  adminId: string;
  action: string;
  module: PermissionModule;
  targetType: string;
  targetId: string;
  targetLabel: string;
  ip: string;
  createdAt: string;
  result: 'success' | 'failure';
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
};

export type NotificationType =
  | 'new_registration'
  | 'verification_submitted'
  | 'quote_request'
  | 'ticket_created'
  | 'assignment'
  | 'admin_alert';

export type AdminNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  linkTo?: string;
};

export type MediaAsset = {
  id: string;
  name: string;
  type: 'image' | 'document' | 'drawing';
  mimeType: string;
  size: number;
  dimensions?: string;
  url: string;
  uploadedAt: string;
  usage: string[];
};

export type LandingPageContent = {
  hero: {
    title: LocalizedText;
    description: LocalizedText;
    image: string;
    ctaLabel: LocalizedText;
    ctaLink: string;
  };
  sections: {
    id: string;
    name: string;
    visible: boolean;
  }[];
  featuredCategoryIds: string[];
  featuredProductIds: string[];
  draft: boolean;
};

export type GeneralSettings = {
  websiteName: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  socialLinks: { label: string; url: string }[];
  defaultLanguage: Locale;
  enabledLanguages: Locale[];
  timeZone: string;
  dateFormat: string;
  defaultMetaTitle: string;
  defaultMetaDescription: string;
};

export type SecuritySettings = {
  sessionTimeoutMinutes: number;
  passwordMinLength: number;
  passwordRequireSymbol: boolean;
  passwordRequireNumber: boolean;
  twoFactorEnabled: boolean;
};

export type LoginActivity = {
  id: string;
  adminId: string;
  ip: string;
  at: string;
  result: 'success' | 'failure';
};

export type SystemHealthCheck = {
  id: string;
  label: string;
  status: 'connected' | 'unavailable' | 'demo';
  detail: string;
};

export type AnalyticsPoint = {
  label: string;
  value: number;
};

export type DashboardRange = 'today' | '7d' | '30d' | '90d' | 'custom';

export type TrafficSourceCategory =
  | 'google_organic'
  | 'instagram'
  | 'facebook'
  | 'linkedin'
  | 'direct'
  | 'referral'
  | 'other_search'
  | 'unknown';

export type VisitEvent = {
  id: string;
  timestamp: string;
  source: TrafficSourceCategory;
  landingPage: string;
  locale: Locale;
  campaign?: string;
};

export type ProductRequestEvent = {
  id: string;
  requestId: string;
  productId: string;
  categoryId?: string;
  timestamp: string;
  locale: Locale;
  source: TrafficSourceCategory;
};

export type AnalyticsEvents = {
  visits: VisitEvent[];
  requests: ProductRequestEvent[];
};

export type { ProductDetail, ContentBlock, ProductVariant };