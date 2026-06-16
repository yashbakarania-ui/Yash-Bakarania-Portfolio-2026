import { getDb } from "./mongo";
import { hashPassword } from "./auth";
import { uuid, nowISO } from "./utils";
import {
  SEED_WORKS, SEED_SHOWREEL, SEED_TESTIMONIALS,
  SEED_SERVICES, SEED_SKILLS, SEED_JOURNEY, SEED_SEO, SEED_EXPERIENCE, SEED_SOCIALS
} from "./seed";

let seedPromise = null;

async function _seedOnce() {
  const db = await getDb();

  // Admin
  if ((await db.collection("admins").countDocuments({})) === 0) {
    await db.collection("admins").insertOne({
      username: process.env.ADMIN_DEFAULT_USERNAME || "Admin",
      password_hash: hashPassword(process.env.ADMIN_DEFAULT_PASSWORD || "ChangeMe123!"),
      created_at: nowISO()
    });
  }
  await db.collection("admins").createIndex({ username: 1 }, { unique: true });

  const seedColl = async (name, items) => {
    if ((await db.collection(name).countDocuments({})) === 0 && items.length) {
      const now = nowISO();
      const docs = items.map((i) => ({ ...i, id: uuid(), created_at: now, updated_at: now }));
      await db.collection(name).insertMany(docs);
    }
  };

  await seedColl("works", SEED_WORKS);
  await seedColl("testimonials", SEED_TESTIMONIALS);
  await seedColl("services", SEED_SERVICES);
  await seedColl("skills", SEED_SKILLS);
  await seedColl("journey", SEED_JOURNEY);
  await seedColl("experience", SEED_EXPERIENCE);

  const seedSingleton = async (name, data) => {
    const existing = await db.collection("singletons").findOne({ _id: name });
    if (!existing) {
      await db.collection("singletons").insertOne({ _id: name, ...data, updated_at: nowISO() });
    }
  };
  await seedSingleton("showreel", SEED_SHOWREEL);
  await seedSingleton("seo", SEED_SEO);
  await seedSingleton("socials", { items: SEED_SOCIALS });

  await db.collection("inquiries").createIndex({ created_at: -1 });
  await db.collection("inquiries").createIndex({ email: 1 });
}

export function ensureSeed() {
  if (!seedPromise) {
    seedPromise = _seedOnce().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
