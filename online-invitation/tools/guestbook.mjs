import { promises as fs } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

function clean(value, limit) {
  if (typeof value !== "string" || !value.trim()) fail(400, "Vui lòng nhập tên và lời chúc.");
  const text = value.trim().replace(/\r\n?/g, "\n");
  if (text.length > limit) fail(400, "Tên tối đa 80 ký tự, lời chúc tối đa 1.000 ký tự.");
  return text;
}

function makeComment(body, existing, allowDate) {
  const name = clean(body?.name, 80).replace(/\s+/g, " ");
  const message = clean(body?.message, 1000);
  const date = allowDate && body.createdAt ? new Date(body.createdAt)
    : existing ? new Date(existing.createdAt) : new Date();
  if (!Number.isFinite(date.getTime())) fail(400, "Thời gian không hợp lệ.");
  return {
    id: existing?.id || randomUUID(),
    name, message, createdAt: date.toISOString(),
    version: (existing?.version || 0) + 1
  };
}

// A single writer serves the local editor and, optionally, a separate guest-only port.
// Serialize the entire read/modify/write so two simultaneous messages cannot overwrite each other.
export async function openGuestbook(file, initial = []) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  let comments;
  const persist = async (next) => {
    const temp = file + "." + randomUUID() + ".tmp";
    await fs.writeFile(temp, JSON.stringify(next, null, 2) + "\n", "utf8");
    await fs.rename(temp, file);
    comments = next;
  };
  try {
    comments = JSON.parse(await fs.readFile(file, "utf8"));
    if (!Array.isArray(comments)) throw new Error("Sổ lời chúc không hợp lệ.");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await persist(initial.map(item => makeComment(item, null, true)));
  }

  let pending = Promise.resolve();
  async function change(method, id, body, admin) {
    const index = comments.findIndex(item => item.id === id);
    const existing = comments[index];
    if (method === "POST") {
      const item = makeComment(body, null, admin);
      await persist([item, ...comments]);
      return item;
    }
    if (!admin || !id || !["PATCH", "DELETE"].includes(method)) fail(405, "Thao tác không được hỗ trợ.");
    if (!existing) fail(404, "Lời chúc này đã được xóa.");
    if (body?.version !== existing.version) fail(409, "Lời chúc vừa được sửa. Hãy tải lại danh sách.");
    const next = comments.slice();
    if (method === "DELETE") {
      next.splice(index, 1);
      await persist(next);
      return null;
    }
    next[index] = makeComment(body, existing, true);
    await persist(next);
    return next[index];
  }
  return {
    list: () => comments,
    update(...args) {
      const result = pending.then(() => change(...args));
      pending = result.catch(() => {});
      return result;
    }
  };
}
