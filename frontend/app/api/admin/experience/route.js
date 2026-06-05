import { adminCreate } from "@/lib/adminCrud";
import { ExperienceSchema } from "@/lib/validators";
export const POST = (req) => adminCreate(req, "experience", ExperienceSchema);
