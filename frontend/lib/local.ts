import Dexie, { type Table } from "dexie";
import { useSyncExternalStore } from "react";
import { type Run, parseRun } from "@/store";
import { type Id, registry } from "@/algorithms";
export type Saved = {
  key: string;
  name: string;
  time: number;
  revisions: Run[];
};
let table: Table<Saved, string>;
function db() {
  if (!table) {
    const d = new Dexie("gradience");
    d.version(1).stores({ experiments: "key,time" });
    table = d.table("experiments");
  }
  return table;
}
export const all = () => db().orderBy("time").reverse().toArray();
export const remove = (key: string) => db().delete(key);
export const save = (
  run: Run,
  name = registry[run.config.id][0] as string,
  old?: Saved,
) =>
  db().put({
    key: old?.key || crypto.randomUUID(),
    name,
    time: Date.now(),
    revisions: [...(old?.revisions || []), parseRun({ ...run, version: 1 })],
  });
export const rename = (key: string, name: string) => db().update(key, { name });
export function download(
  name: string,
  content: string | Blob,
  type = "text/plain",
) {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(
    typeof content === "string" ? new Blob([content], { type }) : content,
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function restore(run: Run, key = "") {
  sessionStorage.setItem("resume", JSON.stringify({ ...run, version: 1, key }));
  location.assign(new URL("/learn/" + run.config.id, location.origin));
}
const subscribe = (fn: () => void) => {
  window.addEventListener("storage", fn);
  return () => window.removeEventListener("storage", fn);
};
export const read = (key: string) =>
  localStorage.getItem("gradience:" + key) || "";
export function write(key: string, val: string) {
  localStorage.setItem("gradience:" + key, val);
  window.dispatchEvent(new Event("storage"));
}
export const useLocal = (key: string) =>
  useSyncExternalStore(
    subscribe,
    () => read(key),
    () => "",
  );
export const list = (value: string) => value.split(",").filter(Boolean) as Id[];
export function mark(key: string, id: string, toggle = false) {
  const old = read(key).split(",").filter(Boolean);
  write(
    key,
    [
      ...(toggle && old.includes(id) ? [] : [id]),
      ...old.filter((v) => v !== id),
    ].join(","),
  );
}
export const num = (n: number, d = 3) =>
  Number.isFinite(n)
    ? Math.abs(n) >= 1e5
      ? n.toExponential(2)
      : n.toFixed(d)
    : "—";
