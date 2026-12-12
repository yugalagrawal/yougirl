import { z } from "zod";

export const CheckoutSchema = z.object({
  customerPhone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  customerName: z.string().min(2, "Please enter your name"),
  pincode: z.string().regex(/^\d{6}$/, "Enter a 6-digit pincode"),
  addressLine1: z.string().min(5, "Add your house no. and street"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "Choose a state"),
  // Optional extras, hidden behind "+ add" links to keep the form short
  customerEmail: z.union([z.literal(""), z.string().email("Enter a valid email")]).optional(),
  addressLine2: z.string().optional(),
  notes: z.string().optional(),
});

export type CheckoutInput = z.infer<typeof CheckoutSchema>;

export const INDIA_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat",
  "Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh",
  "Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab",
  "Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh",
  "Uttarakhand","West Bengal","Delhi","Jammu & Kashmir","Ladakh",
  "Chandigarh","Puducherry",
];

// First digits of an Indian pincode map to a postal circle. Good enough to pre-fill the state;
// the field stays editable for the few border cases.
export function stateFromPincode(pin: string): string | null {
  if (!/^\d{6}$/.test(pin)) return null;
  const two = Number(pin.slice(0, 2));
  if (pin.startsWith("403")) return "Goa";
  if (pin.startsWith("744")) return null; // Andaman & Nicobar
  if (two === 11) return "Delhi";
  if (two === 12 || two === 13) return "Haryana";
  if (two >= 14 && two <= 16) return "Punjab";
  if (two === 17) return "Himachal Pradesh";
  if (two === 18 || two === 19) return "Jammu & Kashmir";
  if (two >= 20 && two <= 28) return "Uttar Pradesh";
  if (two >= 30 && two <= 34) return "Rajasthan";
  if (two >= 36 && two <= 39) return "Gujarat";
  if (two >= 40 && two <= 44) return "Maharashtra";
  if (two >= 45 && two <= 48) return "Madhya Pradesh";
  if (two === 49) return "Chhattisgarh";
  if (two === 50) return "Telangana";
  if (two >= 51 && two <= 53) return "Andhra Pradesh";
  if (two >= 56 && two <= 59) return "Karnataka";
  if (two >= 60 && two <= 64) return "Tamil Nadu";
  if (two >= 67 && two <= 69) return "Kerala";
  if (two >= 70 && two <= 74) return "West Bengal";
  if (two >= 75 && two <= 77) return "Odisha";
  if (two === 78) return "Assam";
  if (two >= 80 && two <= 82) return "Bihar";
  if (two >= 83 && two <= 85) return "Jharkhand";
  return null;
}
