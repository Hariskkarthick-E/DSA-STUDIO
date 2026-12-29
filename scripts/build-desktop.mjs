// Stage only the public frontend and its verified, local reference assets.
import {readFile, mkdir, rm, writeFile, realpath} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {resolve, dirname, relative, isAbsolute} from "node:path";
import {createHash} from "node:crypto";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist"), staging = resolve(root, "dist-staging");
const realRoot = await realpath(root);
async function trustedRead(path) {
  const actual = await realpath(path);
  const rel = relative(realRoot,actual);
  if (rel.startsWith("..") || isAbsolute(rel)) throw new Error("Asset outside repository: " + path);
  return readFile(actual);
}
const catalogueRoot = resolve(root, "content/reference");
const manifest = JSON.parse((await trustedRead(resolve(catalogueRoot, "catalogue.json"))).toString("utf8"));
if (!Array.isArray(manifest.entries) || manifest.entries.length === 0) throw new Error("Empty catalogue");
const files = ["catalogue.json"];
const seen = new Set();
for (const entry of manifest.entries) {
  if (!Array.isArray(entry.blocks) || !entry.blocks.length) throw new Error("Entry has no source");
  for (const block of entry.blocks) {
    if (!/^[a-z0-9-]+\/[0-9]+\.(cpp|txt)$/.test(block.path) || seen.has(block.path)) throw new Error("Invalid catalogue path");
    const source = resolve(catalogueRoot, block.path);
    const rel = relative(catalogueRoot, source);
    if (rel.startsWith("..") || isAbsolute(rel)) throw new Error("Source outside catalogue");
    const hash = createHash("sha256").update(await trustedRead(source)).digest("hex");
    if (hash !== block.sha256) throw new Error("Reference integrity check failed: " + block.path);
    seen.add(block.path); files.push(block.path);
  }
}
await rm(staging, {recursive: true, force: true});
await mkdir(staging, {recursive: true});
try {
  // Explicit allowlist: never package the entire repository, local data or .git.
  for (const path of ["index.html", "reference/index.html", "reference/app.js", "reference/catalogue.js", "reference/runner-ui.js", "reference/style.css", "reference/fonts/LICENSES.txt", "reference/fonts/nunito-latin.woff2", "reference/fonts/jetbrains-mono-latin.woff2"]) {
    const to = resolve(staging, path); await mkdir(dirname(to), {recursive: true}); await writeFile(to,await trustedRead(resolve(root,path)));
  }
  for (const path of files) {
    const to = resolve(staging, "content/reference", path); await mkdir(dirname(to), {recursive: true}); await writeFile(to,await trustedRead(resolve(catalogueRoot,path)));
  }
  await writeFile(resolve(staging, "build-info.json"), JSON.stringify({entries:manifest.entries.length,blocks:seen.size},null,2)+"\n");
  // Do not touch the prior valid output until every input has been copied.
  await rm(dist,{recursive:true,force:true});
  const {rename}=await import("node:fs/promises"); await rename(staging,dist);
  console.log("Desktop assets staged: "+manifest.entries.length+" entries, "+seen.size+" verified reference blocks.");
} catch(error) {
  await rm(staging,{recursive:true,force:true}); throw error;
}
