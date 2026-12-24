/* Loads the site's TypeScript content files straight into a test. */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ts = createRequire(import.meta.url)("typescript");
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const cache = new Map();

function read(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const mod = { exports: {} };
  cache.set(file, mod);
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const need = (name) => read(resolve(dirname(file), name) + ".ts");
  new Function("module", "exports", "require", outputText)(mod, mod.exports, need);
  return mod.exports;
}

/** load("lib/route.ts") → that file's exports */
export const load = (path) => read(resolve(ROOT, path));
