import { writeFileSync } from 'node:fs';
import { buildCatalog } from './catalog';
writeFileSync(new URL('../../docs/game-catalog.md', import.meta.url), buildCatalog());
console.log('docs/game-catalog.md updated');
