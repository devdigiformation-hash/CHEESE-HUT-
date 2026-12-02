import type { BusinessSettingsDTO, OrderStatus } from "./types";

export const BRAND_CONFIG = {
  name: "Cheese Hut",
  subtitle: "Pizza • Burgers • Shawarma",
  heroHeadline: "Freshly Made. Happily Shared.",
  currency: "PKR",
  defaultWhatsAppLocal: "03215099156",
  defaultWhatsAppIntl: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923215099156",
  developer: {
    creditText: "Made by DigiFormation",
    name: "DigiFormation",
    url: "https://www.digiformation.co.uk",
    disclaimer:
      "DigiFormation is the website creator and technology partner — not Cheese Hut's parent company or official franchisor.",
  },
} as const;

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettingsDTO = {
  restaurantName: "Cheese Hut",
  tagline: "Taste the Happiness — Good Food, Good Mood",
  whatsappNumber: "923215099156",
  whatsappVerified: false,
  phoneNumber: "Pending owner verification",
  phoneVerified: false,
  email: "Pending owner verification",
  emailVerified: false,
  address: "Branch address pending owner confirmation",
  city: "Pakistan",
  addressVerified: false,
  openingHours: "Hours pending owner confirmation",
  hoursVerified: false,
  deliveryEnabled: true,
  pickupEnabled: true,
  codEnabled: true,
  onlinePaymentEnabled: false,
  demoModeBanner: true,
  taxRatePercent: 0,
  noticeText:
    "Preview catalog with illustrative PKR demo pricing and temporary DigiFormation contact (03215099156). Owner verification required before commercial launch.",
};

export function normalizePakistanPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s\-().]/g, "");
  if (/^03\d{9}$/.test(cleaned)) return cleaned;
  if (/^\+923\d{9}$/.test(cleaned)) return "0" + cleaned.slice(3);
  if (/^923\d{9}$/.test(cleaned)) return "0" + cleaned.slice(2);
  if (/^3\d{9}$/.test(cleaned)) return "0" + cleaned;
  return null;
}

export function formatWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("03") && digits.length === 11) {
    return "92" + digits.slice(1);
  }
  if (digits.startsWith("92")) return digits;
  return BRAND_CONFIG.defaultWhatsAppIntl;
}

export function buildWhatsAppUrl(numberOrRaw: string, message: string): string {
  const digits = formatWhatsAppDigits(numberOrRaw);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString("en-PK")}`;
}

export const VALID_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  placed: ["confirmed", "canceled"],
  confirmed: ["preparing", "canceled"],
  preparing: ["ready", "canceled"],
  ready: ["out_for_delivery", "completed", "canceled"],
  out_for_delivery: ["completed", "canceled"],
  completed: [],
  canceled: [],
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  placed: "Order Placed",
  confirmed: "Confirmed",
  preparing: "Preparing in Kitchen",
  ready: "Ready for Pickup / Dispatch",
  out_for_delivery: "Out for Delivery",
  completed: "Completed",
  canceled: "Canceled",
};

export function isStaffRole(role: string): boolean {
  return ["owner", "manager", "kitchen", "cashier", "delivery"].includes(role);
}
