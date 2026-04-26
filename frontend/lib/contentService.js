import { getDb } from "./mongo";
import { ensureSeed } from "./ensureSeed";
import { uuid, nowISO } from "./utils";

const stripMongoFields = { projection: { _id: 0 } };

export async function listContent(coll) {
  await ensureSeed();
  const db = await getDb();
  const docs = await db.collection(coll).find({}, stripMongoFields).sort({ order: 1 }).toArray();
  return docs;
}

export async function createContent(coll, data) {
  await ensureSeed();
  const db = await getDb();
  const now = nowISO();
  const doc = { ...data, id: uuid(), created_at: now, updated_at: now };
  await db.collection(coll).insertOne(doc);
  const { _id, ...rest } = doc;
  return rest;
}

export async function updateContent(coll, id, data) {
  const db = await getDb();
  const update = { ...data, updated_at: nowISO() };
  const res = await db.collection(coll).updateOne({ id }, { $set: update });
  if (!res.matchedCount) return null;
  const doc = await db.collection(coll).findOne({ id }, stripMongoFields);
  return doc;
}

export async function deleteContent(coll, id) {
  const db = await getDb();
  const res = await db.collection(coll).deleteOne({ id });
  return res.deletedCount > 0;
}

export async function getSingleton(name) {
  await ensureSeed();
  const db = await getDb();
  const doc = await db.collection("singletons").findOne({ _id: name });
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return rest;
}

export async function setSingleton(name, data) {
  const db = await getDb();
  const update = { ...data, updated_at: nowISO() };
  await db.collection("singletons").updateOne(
    { _id: name }, { $set: update }, { upsert: true }
  );
  return update;
}

export const getSeoSingleton = () => getSingleton("seo");
export const getShowreelSingleton = () => getSingleton("showreel");
