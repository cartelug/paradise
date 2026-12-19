// Re-download the licensed Mixkit clips and music listed in footage.json into assets/footage/ and audio/source/.
// The files are large (about 2 GB) and are not committed. Run from website/marketing: node pardus-leave-ordinary/assets/fetch-footage.mjs
import { readFile, mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const list = JSON.parse(await readFile(join(here, 'footage.json'), 'utf8'));
const jobs = [...list.footage.map((c) => [c.file, join(here, 'footage', basename(c.file))]), ...list.music.map((m) => [m.file, join(here, '..', 'audio', 'source', basename(m.file))])];
for (const [url, path] of jobs) {
  try { await access(path); console.log('have', basename(path)); continue; } catch {}
  await mkdir(dirname(path), { recursive: true });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  await writeFile(path, Buffer.from(await res.arrayBuffer()));
  console.log('got ', basename(path));
}
