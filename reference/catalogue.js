// The repository catalogue and source files are the only source of truth.
export async function loadCatalogue(base, fetchImpl = fetch) {
  const root = new URL(base);
  if (!root.pathname.endsWith('/')) throw new Error('Invalid reference root');
  async function read(path, json = false) {
    const url = new URL(path, root);
    if (!url.href.startsWith(root.href)) throw new Error('Invalid reference path');
    const response = await fetchImpl(url);
    if (!response.ok) throw new Error('Could not load ' + path);
    return json ? response.json() : response.text();
  }
  const catalogue = await read('catalogue.json', true);
  const entries = catalogue.entries;
  if (!Array.isArray(entries) || !entries.length) throw new Error('The reference catalogue is empty');
  const tasks = [];
  const ids = new Set(), paths = new Set();
  for (const e of entries) {
    if (typeof e.id !== 'string' || ids.has(e.id) || typeof e.title !== 'string' || typeof e.topic !== 'string' || !['problem','template','note'].includes(e.kind) || !Array.isArray(e.blocks) || !e.blocks.length) throw new Error('Invalid reference entry');
    ids.add(e.id);
    for (const block of e.blocks) {
      if (typeof block.path !== 'string' || !/^[a-z0-9-]+\/[0-9]+\.(cpp|txt)$/.test(block.path) || paths.has(block.path)) throw new Error('Invalid reference source file');
      paths.add(block.path);
      tasks.push(async () => { block.code = await read(block.path); });
    }
  }
  // Bounded parallelism avoids opening 91 concurrent requests.
  let next = 0;
  await Promise.all(Array.from({length:Math.min(8,tasks.length)},async()=>{while(next<tasks.length) await tasks[next++]();}));
  return entries;
}
