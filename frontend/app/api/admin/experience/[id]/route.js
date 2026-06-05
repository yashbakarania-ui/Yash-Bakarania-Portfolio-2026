import { adminUpdate, adminDelete } from "@/lib/adminCrud";
import { ExperienceSchema } from "@/lib/validators";
export const PUT = (req, ctx) => adminUpdate(req, ctx, "experience", ExperienceSchema);
export const DELETE = (req, ctx) => adminDelete(req, ctx, "experience");
