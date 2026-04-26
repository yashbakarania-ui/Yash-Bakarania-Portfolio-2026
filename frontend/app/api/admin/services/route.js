import { adminCreate } from "@/lib/adminCrud";
import { ServiceSchema } from "@/lib/validators";
export const POST = (req) => adminCreate(req, "services", ServiceSchema);
