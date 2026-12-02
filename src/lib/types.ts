export type UserRole =
  | "customer"
  | "owner"
  | "manager"
  | "kitchen"
  | "cashier"
  | "delivery";

export type OrderType = "delivery" | "pickup";

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "completed"
  | "canceled";

export type SpiceLevel = "none" | "mild" | "medium" | "hot";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
}

export interface CategoryDTO {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  active: boolean;
}

export interface ProductVariantDTO {
  id: string;
  productId: string;
  name: string;
  groupLabel: string;
  priceDeltaPkr: number;
  isDefault: boolean;
  active: boolean;
  sortOrder: number;
}

export interface ModifierDTO {
  id: string;
  groupId: string;
  name: string;
  pricePkr: number;
  active: boolean;
  sortOrder: number;
}

export interface ModifierGroupDTO {
  id: string;
  name: string;
  appliesTo: string;
  minSelect: number;
  maxSelect: number;
  active: boolean;
  modifiers: ModifierDTO[];
}

export interface ProductDTO {
  id: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  slug: string;
  name: string;
  shortDesc: string;
  longDesc: string;
  ingredientsText: string;
  allergensText: string;
  dietaryTags: string;
  imageUrl: string;
  gallery: string[];
  basePricePkr: number;
  spiceLevel: SpiceLevel;
  prepTimeMin: number | null;
  isDemo: boolean;
  isVerified: boolean;
  isFeatured: boolean;
  active: boolean;
  available: boolean;
  sortOrder: number;
  variants: ProductVariantDTO[];
}

export interface DeliveryZoneDTO {
  id: string;
  name: string;
  city: string;
  feePkr: number;
  minOrderPkr: number;
  estMinutes: number;
  isDemo: boolean;
  active: boolean;
}

export interface PromotionDTO {
  id: string;
  code: string;
  description: string;
  discountType: "percent" | "flat_pkr";
  discountValue: number;
  minSubtotalPkr: number;
  maxUses: number;
  usedCount: number;
  startsAt: string | null;
  endsAt: string | null;
  isDemo: boolean;
  active: boolean;
}

export interface CartModifierSelection {
  id: string;
  name: string;
  pricePkr: number;
}

export interface CartItem {
  key: string;
  productId: string;
  productSlug: string;
  productName: string;
  imageUrl: string;
  variantId?: string;
  variantName?: string;
  crustLabel?: string;
  spiceLevel?: SpiceLevel;
  modifiers: CartModifierSelection[];
  unitPricePkr: number;
  quantity: number;
  notes?: string;
}

export interface BusinessSettingsDTO {
  restaurantName: string;
  tagline: string;
  whatsappNumber: string;
  whatsappVerified: boolean;
  phoneNumber: string;
  phoneVerified: boolean;
  email: string;
  emailVerified: boolean;
  address: string;
  city: string;
  addressVerified: boolean;
  openingHours: string;
  hoursVerified: boolean;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  codEnabled: boolean;
  onlinePaymentEnabled: boolean;
  demoModeBanner: boolean;
  taxRatePercent: number;
  noticeText: string;
}

export interface OrderItemDTO {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  variantName: string | null;
  modifiers: CartModifierSelection[];
  unitPricePkr: number;
  quantity: number;
  lineTotalPkr: number;
  notes: string | null;
}

export interface OrderStatusEventDTO {
  id: string;
  status: OrderStatus;
  note: string | null;
  actorId: string | null;
  createdAt: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  orderType: OrderType;
  deliveryZoneId: string | null;
  deliveryZoneName: string | null;
  deliveryAddress: string | null;
  notes: string | null;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  promoCode: string | null;
  subtotalPkr: number;
  deliveryFeePkr: number;
  discountPkr: number;
  taxPkr: number;
  totalPkr: number;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  items: OrderItemDTO[];
  statusEvents: OrderStatusEventDTO[];
}

export interface InventoryItemDTO {
  id: string;
  sku: string;
  name: string;
  unit: string;
  quantityOnHand: number;
  lowStockLevel: number;
  notes: string | null;
  updatedAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface InquiryDTO {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface AuditLogDTO {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  detailsJson: string;
  createdAt: string;
}

export interface DatabaseModeInfo {
  driver: "postgres" | "sqlite" | "demo-readonly";
  canPersistWrites: boolean;
  isDemoMode: boolean;
  reason: string;
}
