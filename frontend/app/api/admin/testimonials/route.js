import { adminCreate } from "@/lib/adminCrud";
import { TestimonialSchema } from "@/lib/validators";
export const POST = (req) => adminCreate(req, "testimonials", TestimonialSchema);
