import * as zod from "zod";

export const checkoutValidationSchema = zod.object({
  city: zod.string().trim().min(2, "Choose your governorate"),
  details: zod
    .string()
    .trim()
    .min(10, "Add the street, building and apartment so we can find you"),
  // Egyptian mobile: 010, 011, 012 or 015 + 8 digits
  phone: zod
    .string()
    .trim()
    .regex(
      /^01[0125][0-9]{8}$/,
      "Enter an Egyptian mobile number, e.g. 01012345678",
    ),
  payment: zod.enum(["cash", "online"]),
});
