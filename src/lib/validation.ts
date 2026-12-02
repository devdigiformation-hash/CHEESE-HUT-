import { z } from "zod";
import { normalizePakistanPhone } from "./config";

export const pkPhoneSchema = z
  .string()
  .trim()
  .refine((val) => normalizePakistanPhone(val) !== null, {
    message: "Enter a valid Pakistani mobile number (e.g. 03215099156 or +923215099156)",
  })
  .transform((val) => normalizePakistanPhone(val)!);

export const checkoutItemInputSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
  modifierIds: z.array(z.string()).max(15).default([]),
  quantity: z.number().int().min(1).max(50),
  spiceLevel: z.enum(["none", "mild", "medium", "hot"]).optional(),
  notes: z.string().max(240).optional(),
});

export const checkoutPayloadSchema = z
  .object({
    idempotencyKey: z.string().min(8).max(120),
    customerName: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    customerPhone: pkPhoneSchema,
    customerEmail: z.string().trim().email().optional().or(z.literal("")),
    orderType: z.enum(["delivery", "pickup"]),
    deliveryZoneId: z.string().optional(),
    deliveryAddress: z.string().trim().max(300).optional(),
    paymentMethod: z.enum(["cod", "cop"]),
    promoCode: z.string().trim().max(32).optional(),
    notes: z.string().trim().max(300).optional(),
    items: z.array(checkoutItemInputSchema).min(1, "Cart cannot be empty").max(40),
  })
  .superRefine((data, ctx) => {
    if (data.orderType === "delivery") {
      if (!data.deliveryZoneId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["deliveryZoneId"],
          message: "Select a delivery zone",
        });
      }
      if (!data.deliveryAddress || data.deliveryAddress.trim().length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["deliveryAddress"],
          message: "Enter complete delivery street address (at least 8 characters)",
        });
      }
    }
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Valid email required"),
  phone: pkPhoneSchema,
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const inquirySchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: pkPhoneSchema,
  email: z.string().trim().email().optional().or(z.literal("")),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

export const trackOrderSchema = z.object({
  orderNumber: z.string().trim().min(4).max(40),
  phone: pkPhoneSchema,
});

export const productUpsertSchema = z.object({
  id: z.string().optional(),
  categoryId: z.string().min(1),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  name: z.string().trim().min(2).max(100),
  shortDesc: z.string().trim().min(4).max(200),
  longDesc: z.string().trim().min(4).max(1500),
  ingredientsText: z.string().trim().max(500).default(""),
  allergensText: z.string().trim().max(300).default(""),
  dietaryTags: z.string().trim().max(150).default(""),
  imageUrl: z.string().trim().min(1),
  basePricePkr: z.number().int().min(0).max(500000),
  spiceLevel: z.enum(["none", "mild", "medium", "hot"]).default("mild"),
  prepTimeMin: z.number().int().min(1).max(120).nullable().optional(),
  isDemo: z.boolean().default(true),
  isVerified: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  active: z.boolean().default(true),
  available: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(10),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
    "placed",
    "confirmed",
    "preparing",
    "ready",
    "out_for_delivery",
    "completed",
    "canceled",
  ]),
  note: z.string().trim().max(240).optional(),
});
