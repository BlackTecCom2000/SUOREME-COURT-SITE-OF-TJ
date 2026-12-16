import { REGIONAL_CLUSTERS } from '../data/sudTjData';

/**
 * Vacancy rows keep the compact region ids used by the seed and the CMS
 * (`dushanbe`, `sugd`, ...). Map them onto the judicial clusters so a vacancy
 * badge reads the same name as the court map.
 */
const REGION_TO_CLUSTER: Record<string, string> = {
  dushanbe: 'dushanbe_rrp',
  dushanbe_rrp: 'dushanbe_rrp',
  sughd: 'sugd',
  sugd: 'sugd',
  khatlon: 'khatlon',
  gbao: 'gbao',
};

export const vacancyRegionLabel = (
  region: string | null | undefined,
  language: string,
  short = false
): string => {
  if (!region) return '';
  const clusterId = REGION_TO_CLUSTER[region] || region;
  const cluster = REGIONAL_CLUSTERS.find((item) => item.id === clusterId);
  if (!cluster) return region;
  if (language === 'en') {
    return (short ? cluster.shortNameEn : cluster.nameEn) || (short ? cluster.nameEn : cluster.shortNameEn) || cluster.nameRu;
  }
  if (language === 'tj') {
    return (short ? cluster.shortNameTj : cluster.nameTj) || cluster.nameTj || cluster.shortNameTj;
  }
  return (short ? cluster.shortNameRu : cluster.nameRu) || cluster.nameRu || cluster.shortNameRu;
};

export type VacancyBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

/**
 * Vacancy bodies are plain text edited in the CMS. A small, predictable
 * convention turns them into readable structure without storing HTML:
 *   `## Section`   -> section heading
 *   `- item`       -> bullet list item
 *   any other line -> paragraph
 * Bodies without markers keep rendering as ordinary paragraphs.
 */
export const parseVacancyBody = (raw: string): VacancyBlock[] => {
  const blocks: VacancyBlock[] = [];
  let list: string[] | null = null;
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      list = null;
      continue;
    }
    if (line.startsWith('## ')) {
      list = null;
      blocks.push({ type: 'heading', text: line.slice(3).trim() });
      continue;
    }
    if (/^[-•]\s+/.test(line)) {
      const item = line.replace(/^[-•]\s+/, '').trim();
      if (!item) continue;
      if (!list) {
        list = [];
        blocks.push({ type: 'list', items: list });
      }
      list.push(item);
      continue;
    }
    list = null;
    blocks.push({ type: 'paragraph', text: line });
  }
  return blocks;
};
