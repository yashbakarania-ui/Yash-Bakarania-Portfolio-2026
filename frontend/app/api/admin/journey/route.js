import { adminCreate } from "@/lib/adminCrud";
import { JourneySchema } from "@/lib/validators";
export const POST = (req) => adminCreate(req, "journey", JourneySchema);
