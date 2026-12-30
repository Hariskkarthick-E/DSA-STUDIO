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
  for (const path of ["index.html", "reference/index.html", "reference/app.js", "reference/debugger.js", "reference/backup.js", "reference/notebook.js", "reference/personal.js", "reference/practice.js", "reference/interview.js", "reference/catalogue.js", "reference/runner-ui.js", "reference/cases.js", "reference/history.js", "reference/trace.js", "reference/dp.js", "reference/recursion.js", "reference/structure-trace.js", "reference/structure-view.js", "reference/visualizer.js", "reference/activity.js", "reference/analytics.js", "reference/judge.js", "reference/problem-cases.js", "reference/workspace.js", "reference/style.css", "reference/fonts/LICENSES.txt", "reference/fonts/nunito-latin.woff2", "reference/fonts/jetbrains-mono-latin.woff2"]) {
    const to = resolve(staging, path); await mkdir(dirname(to), {recursive: true}); await writeFile(to,await trustedRead(resolve(root,path)));
  }
  const {build}=await import('esbuild');
  const result=await build({entryPoints:[resolve(root,'reference/editor.js')],bundle:true,
    format:'esm',platform:'browser',target:'es2022',minify:true,metafile:true,
    outfile:resolve(staging,'reference/editor.bundle.js')});
  const packages=new Set(Object.keys(result.metafile.inputs).map(p=>p.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1]).filter(Boolean));
  const licenses=[];
  for(const name of packages){
    const dir=resolve(root,'node_modules',name);
    const names=await (await import('node:fs/promises')).readdir(dir);
    const file=names.find(n=>/^license(\.|$)/i.test(n));
    if(!file) throw new Error('Missing license for '+name);
    licenses.push(name+'\n'+await readFile(resolve(dir,file),'utf8'));
  }
  await writeFile(resolve(staging,'reference/editor-licenses.txt'),licenses.join('\n'));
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
