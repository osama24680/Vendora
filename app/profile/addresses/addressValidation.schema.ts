import * as zod from "zod";

export const addressValidationSchema = zod.object({
  name: zod
    .string()
    .trim()
    .min(2, "Give it a short name, e.g. Home or Work")
    .max(30, "Keep the name under 30 characters"),
  city: zod.string().trim().min(2, "Choose your governorate"),
  details: zod
    .string()
    .trim()
    .min(10, "Add the street, building and apartment so we can find you"),
  phone: zod
    .string()
    .trim()
    .regex(
      /^01[0125][0-9]{8}$/,
      "Enter an Egyptian mobile number, e.g. 01012345678",
    ),
});
