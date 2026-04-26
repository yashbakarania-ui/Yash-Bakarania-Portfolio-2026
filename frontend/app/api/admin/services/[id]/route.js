import { adminUpdate, adminDelete } from "@/lib/adminCrud";
import { ServiceSchema } from "@/lib/validators";
export const PUT = (req, ctx) => adminUpdate(req, ctx, "services", ServiceSchema);
export const DELETE = (req, ctx) => adminDelete(req, ctx, "services");
