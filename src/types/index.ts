// Common types
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// User types
export interface User extends BaseEntity {
  metadata: any;
  email: string;
  customerId?: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  addressLine1?: string;
  addressLine2?: string;
  zipCode?: string;
  emailVerified: boolean;
  profileImage?: string;
  roles: UserRole[];
  isActive: boolean;
  lastLoginAt?: string;
  kycStatus?: string;
}

export enum UserRole {
  GUEST = 'GUEST',
  CUSTOMER = 'CUSTOMER',
  STAFF = 'STAFF',
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
}

export enum KYCStatus {
  NOT_STARTED = 'NOT_STARTED',
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

// Authentication types
export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  addressLine1?: string;
  addressLine2?: string;
  zipCode?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// Product types
export enum MetalType {
  GOLD = 'GOLD',
  SILVER = 'SILVER',
  PLATINUM = 'PLATINUM',
  PALLADIUM = 'PALLADIUM',
  COPPER = 'COPPER',
  OTHER = 'OTHER',
}

export interface Product extends BaseEntity {
  name: string;
  description?: string;
  shortDescription?: string;
  sku: string;
  price: number;
  weight?: number;
  purity?: string;
  metalType: MetalType;
  categoryId: string;
  category: Category;
  /** Product image URLs (max 5). First image is used as primary/thumbnail. */
  images: string[];
  isActive: boolean;
  isFeatured: boolean;
  metaTitle?: string;
  metaDescription?: string;
  inventory?: Inventory;
  specifications?: Record<string, any>;
}

export interface Category extends BaseEntity {
  name: string;
  description?: string;
  slug: string;
  parentId?: string;
  parent?: Category;
  children?: Category[];
  isActive: boolean;
  sortOrder: number;
  products?: Product[];
}

export interface Inventory extends BaseEntity {
  productId: string;
  quantity: number;
  reservedQuantity: number;
  lowStockThreshold: number;
  lastRestocked?: string;
}

// Cart types
export interface CartItem extends BaseEntity {
  cartId: string;
  productId: string;
  product: Product;
  quantity: number;
}

export interface Cart extends BaseEntity {
  userId: string;
  items: CartItem[];
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  estimatedTax: number;
  estimatedShipping: number;
  estimatedTotal: number;
}

// Order types
export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export interface Order extends BaseEntity {
  userId: string;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: number;
  subtotalAmount: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount: number;
  shippingAddressId: string;
  billingAddressId: string;
  shippingAddress: Address;
  billingAddress: Address;
  notes?: string;
  orderItems: OrderItem[];
  paymentTransactions: PaymentTransaction[];
}

export interface OrderItem extends BaseEntity {
  orderId: string;
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

// Address types
export enum AddressType {
  SHIPPING = 'SHIPPING',
  BILLING = 'BILLING',
  BOTH = 'BOTH',
}

export interface Address extends BaseEntity {
  userId: string;
  type: AddressType;
  firstName: string;
  lastName: string;
  company?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phoneNumber?: string;
  isDefault: boolean;
}

// Payment types
export enum PaymentGateway {
  STRIPE = 'STRIPE',
  PAYPAL = 'PAYPAL',
  SQUARE = 'SQUARE',
  WORLDPAY = 'WORLDPAY',
  MANUAL = 'MANUAL',
}

export enum PaymentMethod {
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  PAYPAL = 'PAYPAL',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CRYPTOCURRENCY = 'CRYPTOCURRENCY',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export interface PaymentTransaction extends BaseEntity {
  orderId: string;
  paymentMethod: PaymentMethod;
  amount: number;
  currency: string;
  status: PaymentStatus;
  transactionId?: string;
  gatewayTransactionId?: string;
  gatewayResponse?: any;
  failureReason?: string;
  processedAt?: string;
}

// Pricing types
export interface PriceData {
  metalType: MetalType;
  currentPrice: number;
  currency: string;
  unit: string;
  lastUpdated: string;
  source: string;
  priceChange24h?: number;
  priceChangePercent24h?: number;
  high24h?: number;
  low24h?: number;
}

export interface PriceAlert extends BaseEntity {
  userId: string;
  metalType: MetalType;
  targetPrice: number;
  condition: 'above' | 'below';
  isActive: boolean;
  isTriggered: boolean;
  triggeredAt?: string;
}

export interface PriceCalculatorRequest {
  metalType: MetalType;
  weight: number;
  purity?: string;
  unit?: 'oz' | 'gram' | 'kg';
}

export interface PriceCalculatorResponse {
  metalType: MetalType;
  weight: number;
  purity: string;
  unit: string;
  spotPrice: number;
  totalValue: number;
  premium: number;
  finalPrice: number;
  currency: string;
}

// Content types
export enum ContentType {
  BLOG = 'BLOG',
  NEWS = 'NEWS',
  EDUCATIONAL = 'EDUCATIONAL',
  PAGE = 'PAGE',
}

export enum ContentStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export interface Content extends BaseEntity {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  type: ContentType;
  status: ContentStatus;
  authorId: string;
  featuredImage?: string;
  metaTitle?: string;
  metaDescription?: string;
  publishedAt?: string;
}

// Refining types
export enum RefiningQuoteStatus {
  PENDING = 'PENDING',
  REVIEWED = 'REVIEWED',
  QUOTED = 'QUOTED',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  IN_PROCESS = 'IN_PROCESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface RefiningQuote extends BaseEntity {
  quoteNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  metalType: MetalType;
  estimatedWeight: number;
  weightUnit: string;
  purity?: string;
  description: string;
  images: string[];
  preferredContactMethod: string;
  urgency: string;
  status: RefiningQuoteStatus;
  estimatedValue?: number;
  finalValue?: number;
  processingFee?: number;
  notes?: string;
  expiresAt?: string;
  processedBy?: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  code?: string;
  errors?: Array<{
    field: string;
    message: string;
    value?: any;
  }>;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Form types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'select' | 'textarea' | 'checkbox' | 'radio' | 'date' | 'file';
  placeholder?: string;
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
  validation?: any;
}

// UI types
export interface MenuItem {
  label: string;
  href: string;
  icon?: string;
  children?: MenuItem[];
  roles?: UserRole[];
}

export interface Breadcrumb {
  label: string;
  href?: string;
}

export interface TableColumn<T = any> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (value: any, item: T) => React.ReactNode;
}

// Notification types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

// Search types
export interface SearchFilters {
  query?: string;
  category?: string;
  metalType?: MetalType;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// Analytics types
export interface AnalyticsData {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  conversionRate: number;
  topProducts: Product[];
  recentOrders: Order[];
  priceChanges: PriceData[];
}