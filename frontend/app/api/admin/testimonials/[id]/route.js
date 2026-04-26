import { adminUpdate, adminDelete } from "@/lib/adminCrud";
import { TestimonialSchema } from "@/lib/validators";
export const PUT = (req, ctx) => adminUpdate(req, ctx, "testimonials", TestimonialSchema);
export const DELETE = (req, ctx) => adminDelete(req, ctx, "testimonials");
