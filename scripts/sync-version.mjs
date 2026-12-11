import { readFile, writeFile } from 'node:fs/promises';

const version = process.argv[2];

if (!version || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
  throw new Error(`Invalid release version: ${version ?? '<missing>'}`);
}

const packageFiles = [
  'package.json',
  'apps/api/package.json',
  'apps/web/package.json',
  'packages/contracts/package.json',
  'packages/config/package.json',
];

for (const file of packageFiles) {
  const raw = await readFile(file, 'utf8');
  const data = JSON.parse(raw);
  data.version = version;
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  console.log(`Updated ${file} to ${version}`);
}
