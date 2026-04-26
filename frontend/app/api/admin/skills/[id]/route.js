import { adminUpdate, adminDelete } from "@/lib/adminCrud";
import { SkillSchema } from "@/lib/validators";
export const PUT = (req, ctx) => adminUpdate(req, ctx, "skills", SkillSchema);
export const DELETE = (req, ctx) => adminDelete(req, ctx, "skills");
