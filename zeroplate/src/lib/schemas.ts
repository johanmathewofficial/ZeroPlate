import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

export const donorSignupSchema = z.object({
  fullName: z.string().min(2, { message: "Full name is required" }),
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  donorType: z.enum(["Individual", "Restaurant", "Catering Service", "NGO", "Other"], {
    required_error: "Please select a donor type",
  }),
  contactNumber: z.string().regex(/^\+91\d{10}$/, { message: "Must be a valid Indian mobile number starting with +91" }),
  address: z.string().min(5, { message: "Full address is required" }),
  location: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  foodSafetyAssurance: z.literal(true, {
    errorMap: () => ({ message: "You must confirm food safety" }),
  }),
  fssai: z.string().optional(),
  dailyAvailable: z.boolean().default(false),
});

export const consumerSignupSchema = z.object({
  fullName: z.string().min(2, { message: "Full name is required" }),
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  mobileNumber: z.string().regex(/^\+91\d{10}$/, { message: "Must be a valid Indian mobile number starting with +91" }),
  location: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  address: z.string().min(5, { message: "Full address is required" }),
});

export const addDonationSchema = z.object({
  foodItems: z.string().min(2, { message: "Please specify at least one food item (e.g. Biriyani, Rice)" }),
  isVeg: z.boolean(),
  isHalal: z.enum(["Yes", "No", "Not Sure"]),
  quantity: z.number().min(1, { message: "Quantity must be at least 1" }),
  quantityUnit: z.enum(["kg", "servings", "packets"]),
  preferredFor: z.array(z.string()).min(1, { message: "Select at least one preferred recipient" }),
  pickupAddress: z.string().min(5, { message: "Address is required" }),
  availableUntil: z.string().min(1, { message: "Availability time is required" }),
  notes: z.string().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type DonorSignupFormData = z.infer<typeof donorSignupSchema>;
export type ConsumerSignupFormData = z.infer<typeof consumerSignupSchema>;
export type AddDonationFormData = z.infer<typeof addDonationSchema>;
