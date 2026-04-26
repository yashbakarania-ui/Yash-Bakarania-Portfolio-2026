import { adminCreate } from "@/lib/adminCrud";
import { WorkSchema } from "@/lib/validators";
export const POST = (req) => adminCreate(req, "works", WorkSchema);
