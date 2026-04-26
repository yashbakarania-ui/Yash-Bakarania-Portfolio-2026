import { adminUpdate, adminDelete } from "@/lib/adminCrud";
import { JourneySchema } from "@/lib/validators";
export const PUT = (req, ctx) => adminUpdate(req, ctx, "journey", JourneySchema);
export const DELETE = (req, ctx) => adminDelete(req, ctx, "journey");
