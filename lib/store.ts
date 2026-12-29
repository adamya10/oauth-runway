// Saves finished live guides so they have a short link. On Vercel this uses a
// private Blob store. On your own machine it uses a .data folder.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, list, put } from "@vercel/blob";
import type { Guide } from "./guide.ts";

const ID = /^\d{8}-[a-f0-9]{12}$/;
const DIR = path.join(process.cwd(), ".data");
const mode = (): "blob" | "files" | "none" =>
  process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID ? "blob" : process.env.VERCEL ? "none" : "files";

const today = () => new Date().toISOString().slice(0, 10).replaceAll("-", "");

async function write(key: string, body: string) {
  if (mode() === "blob") {
    await put(key, body, { access: "private", contentType: "application/json", addRandomSuffix: false });
  } else {
    const file = path.join(DIR, key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body);
  }
}

export async function saveGuide(g: Guide): Promise<string | null> {
  if (mode() === "none") return null;
  const id = `${today()}-${randomBytes(6).toString("hex")}`;
  await write(`guides/${id}.json`, JSON.stringify(g));
  return id;
}

export async function loadGuide(id: string): Promise<Guide | null> {
  if (!ID.test(id)) return null;
  const key = `guides/${id}.json`;
  if (mode() === "blob") {
    const r = await get(key, { access: "private" });
    return r?.statusCode === 200 ? ((await new Response(r.stream).json()) as Guide) : null;
  }
  try {
    return JSON.parse(await readFile(path.join(DIR, key), "utf8")) as Guide;
  } catch {
    return null;
  }
}

// Every run costs money, so count runs per day and stop at a limit.
export async function startRun(limit: number): Promise<boolean> {
  if (mode() === "none") return true;
  const prefix = `runs/${today()}/`;
  const used =
    mode() === "blob"
      ? (await list({ prefix, limit: Math.min(limit + 1, 1000) })).blobs.length
      : (await readdir(path.join(DIR, prefix)).catch(() => [])).length;
  if (used >= limit) return false;
  await write(`${prefix}${randomBytes(6).toString("hex")}.json`, "{}");
  return true;
}
