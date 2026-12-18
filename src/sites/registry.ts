import { CourtSiteConfig } from './types';
import { dushanbeConfig } from './dushanbe';
import { sinoConfig } from './sino';
import { ajomiConfig } from './ajomi';
import { ashtConfig } from './asht';
import { ayniConfig } from './ayni';
import { baljuvonConfig } from './baljuvon';
import { bgafurovConfig } from './bgafurov';
import { bokhtarConfig } from './bokhtar';
import { bustonConfig } from './buston';
import { dangharaConfig } from './danghara';
import { darvozConfig } from './darvoz';
import { devashtichConfig } from './devashtich';
import { dustiConfig } from './dusti';
import { farkhorConfig } from './farkhor';
import { fayzobodConfig } from './fayzobod';
import { firdavsiConfig } from './firdavsi';
import { gulistonConfig } from './guliston';
import { hamadoniConfig } from './hamadoni';
import { hisorConfig } from './hisor';
import { isfaraConfig } from './isfara';
import { ishkoshimConfig } from './ishkoshim';
import { isomoniConfig } from './isomoni';
import { istaravshanConfig } from './istaravshan';
import { istiqlolConfig } from './istiqlol';
import { jayhunConfig } from './jayhun';
import { jbalkhiConfig } from './jbalkhi';
import { jrasulovConfig } from './jrasulov';
import { khorugConfig } from './khorug';
import { khovalingConfig } from './khovaling';
import { khujandConfig } from './khujand';
import { khurosonConfig } from './khuroson';
import { kmastchohConfig } from './kmastchoh';
import { konibodomConfig } from './konibodom';
import { kulobConfig } from './kulob';
import { kushoniyonConfig } from './kushoniyon';
import { lakhshConfig } from './lakhsh';
import { levakantConfig } from './levakant';
import { mastchohConfig } from './mastchoh';
import { muminobodConfig } from './muminobod';
import { murgobConfig } from './murgob';
import { nkhusravConfig } from './nkhusrav';
import { norakConfig } from './norak';
import { nurobodConfig } from './nurobod';
import { panjConfig } from './panj';
import { panjakentConfig } from './panjakent';
import { qubodiyonConfig } from './qubodiyon';
import { rashtConfig } from './rasht';
import { rogunConfig } from './rogun';
import { roshtkalaConfig } from './roshtkala';
import { rudakiConfig } from './rudaki';
import { rushonConfig } from './rushon';
import { sangvorConfig } from './sangvor';
import { shahrinavConfig } from './shahrinav';
import { shahristonConfig } from './shahriston';
import { shahritusConfig } from './shahritus';
import { shohinConfig } from './shohin';
import { shohmansurConfig } from './shohmansur';
import { shugnonConfig } from './shugnon';
import { spitamenConfig } from './spitamen';
import { temurmalikConfig } from './temurmalik';
import { tojikobodConfig } from './tojikobod';
import { tursunzodaConfig } from './tursunzoda';
import { vahdatConfig } from './vahdat';
import { vakhshConfig } from './vakhsh';
import { vanjConfig } from './vanj';
import { varzobConfig } from './varzob';
import { voseConfig } from './vose';
import { yovonConfig } from './yovon';
import { zafarobodConfig } from './zafarobod';

// One site per district/city court: each court lives in its own folder
// (src/sites/<id>/config.ts) with its own identity and data scope.
// Regional courts ("вилоят"), garrison/military courts and the Supreme
// Court (the main portal) deliberately have no court-site folders.
export const COURT_SITES: Record<string, CourtSiteConfig> = {
  "ajomi": ajomiConfig,
  "asht": ashtConfig,
  "ayni": ayniConfig,
  "baljuvon": baljuvonConfig,
  "bgafurov": bgafurovConfig,
  "bokhtar": bokhtarConfig,
  "buston": bustonConfig,
  "danghara": dangharaConfig,
  "darvoz": darvozConfig,
  "devashtich": devashtichConfig,
  "dusti": dustiConfig,
  "farkhor": farkhorConfig,
  "fayzobod": fayzobodConfig,
  "firdavsi": firdavsiConfig,
  "guliston": gulistonConfig,
  "hamadoni": hamadoniConfig,
  "hisor": hisorConfig,
  "isfara": isfaraConfig,
  "ishkoshim": ishkoshimConfig,
  "isomoni": isomoniConfig,
  "istaravshan": istaravshanConfig,
  "istiqlol": istiqlolConfig,
  "jayhun": jayhunConfig,
  "jbalkhi": jbalkhiConfig,
  "jrasulov": jrasulovConfig,
  "khorug": khorugConfig,
  "khovaling": khovalingConfig,
  "khujand": khujandConfig,
  "khuroson": khurosonConfig,
  "kmastchoh": kmastchohConfig,
  "konibodom": konibodomConfig,
  "kulob": kulobConfig,
  "kushoniyon": kushoniyonConfig,
  "lakhsh": lakhshConfig,
  "levakant": levakantConfig,
  "mastchoh": mastchohConfig,
  "muminobod": muminobodConfig,
  "murgob": murgobConfig,
  "nkhusrav": nkhusravConfig,
  "norak": norakConfig,
  "nurobod": nurobodConfig,
  "panj": panjConfig,
  "panjakent": panjakentConfig,
  "qubodiyon": qubodiyonConfig,
  "rasht": rashtConfig,
  "rogun": rogunConfig,
  "roshtkala": roshtkalaConfig,
  "rudaki": rudakiConfig,
  "rushon": rushonConfig,
  "sangvor": sangvorConfig,
  "shahrinav": shahrinavConfig,
  "shahriston": shahristonConfig,
  "shahritus": shahritusConfig,
  "shohin": shohinConfig,
  "shohmansur": shohmansurConfig,
  "shugnon": shugnonConfig,
  "spitamen": spitamenConfig,
  "temurmalik": temurmalikConfig,
  "tojikobod": tojikobodConfig,
  "tursunzoda": tursunzodaConfig,
  "vahdat": vahdatConfig,
  "vakhsh": vakhshConfig,
  "vanj": vanjConfig,
  "varzob": varzobConfig,
  "vose": voseConfig,
  "yovon": yovonConfig,
  "zafarobod": zafarobodConfig,
  dushanbe: dushanbeConfig,
  sino: sinoConfig,
};

export const COURT_SITE_IDS: string[] = Object.keys(COURT_SITES);

export const hasCourtSite = (id: string): boolean => Boolean(COURT_SITES[id]);
export const getCourtSite = (id: string): CourtSiteConfig | null => COURT_SITES[id] || null;
// Resolve a working internal site id from a court domain/URL (e.g. 'dushanbe.sud.tj' -> 'dushanbe')
export const courtSiteIdFor = (domain?: string | null): string | null => {
  if (!domain) return null;
  const host = domain
    .replace(/^https?:\/\//i, '')
    .split('/')[0]
    .split('.')[0]
    .toLowerCase();
  return host && hasCourtSite(host) ? host : null;
};

// Static + CMS identifiers of courts that have a working internal site
const COURT_ID_TO_SITE: Record<string, string> = {
  'dushanbe-court': 'dushanbe',
  'sino-court': 'sino',
  '59': 'dushanbe',
  '62': 'sino',
};
for (const cfg of Object.values(COURT_SITES)) {
  COURT_ID_TO_SITE[`${cfg.id}-court`] = cfg.id;
}

// Court names differ slightly between the CMS and the public court tree
// (e.g. "Сомонӣ" vs "Сомони"), so match on a folded form of the name.
const nameKey = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/ӣ/g, 'и')
    .replace(/ӯ/g, 'у')
    .replace(/ҳ/g, 'х')
    .replace(/қ/g, 'к')
    .replace(/ғ/g, 'г');

const COURT_NAME_TO_SITE: Record<string, string> = {};
for (const cfg of Object.values(COURT_SITES)) {
  COURT_NAME_TO_SITE[nameKey(cfg.courtNameRu)] = cfg.id;
  COURT_NAME_TO_SITE[nameKey(cfg.name.ru)] = cfg.id;
}

export const courtSiteIdForCourt = (court?: {
  id?: string | number | null;
  nameRu?: string | null;
  domain?: string | null;
} | null): string | null => {
  if (!court) return null;
  if (court.id != null) {
    const byId = COURT_ID_TO_SITE[String(court.id)];
    if (byId) return byId;
  }
  if (court.nameRu) {
    const byName = COURT_NAME_TO_SITE[nameKey(court.nameRu)];
    if (byName) return byName;
  }
  return courtSiteIdFor(court.domain);
};
