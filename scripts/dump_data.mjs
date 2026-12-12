import fs from 'fs';
import { PRESS_NEWS, REGIONAL_COURT_NEWS, SAMPLE_DOCUMENTS, LEGISLATIVE_ACTS, SUPREME_COURT_NODE, SUPPORTING_INSTITUTIONS, TREE_ROOTS, OFFICIAL_ANNOUNCEMENTS } from '../src/data/sudTjData.ts';
import { HEROES } from '../src/data/heroes.ts';

const data = { PRESS_NEWS, REGIONAL_COURT_NEWS, SAMPLE_DOCUMENTS, LEGISLATIVE_ACTS, SUPREME_COURT_NODE, SUPPORTING_INSTITUTIONS, TREE_ROOTS, OFFICIAL_ANNOUNCEMENTS, HEROES };
fs.writeFileSync(new URL('./dump_data.json', import.meta.url), JSON.stringify(data, null, 2));
console.log('wrote dump_data.json');
