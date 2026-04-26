import { adminUpdate, adminDelete } from "@/lib/adminCrud";
import { WorkSchema } from "@/lib/validators";
export const PUT = (req, ctx) => adminUpdate(req, ctx, "works", WorkSchema);
export const DELETE = (req, ctx) => adminDelete(req, ctx, "works");
