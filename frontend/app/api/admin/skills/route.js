import { adminCreate } from "@/lib/adminCrud";
import { SkillSchema } from "@/lib/validators";
export const POST = (req) => adminCreate(req, "skills", SkillSchema);
