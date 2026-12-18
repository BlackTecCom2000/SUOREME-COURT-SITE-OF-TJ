import { CourtSiteConfig } from '../types';

// One folder per court: this court's own site config (generated from the
// public court tree). Officials/contacts are filled in the admin (courts /
// leadership tables) and override these defaults at runtime where present.
export const hisorConfig: CourtSiteConfig = {
  "id": "hisor",
  "region": "dushanbe_rrp",
  "courtNameRu": "Суд города Гиссар",
  "name": {
    "tj": "Суди шаҳри Ҳисор",
    "ru": "Суд города Гиссар",
    "en": "Hisor City Court"
  },
  "shortName": {
    "tj": "Суди шаҳри Ҳисор",
    "ru": "Суд города Гиссар",
    "en": "Hisor City Court"
  },
  "cityLine": {
    "tj": "ш. Душанбе",
    "ru": "г. Душанбе",
    "en": "Dushanbe"
  },
  "about": {
    "tj": "Суди шаҳри Ҳисор парвандаҳои маданӣ, оилавӣ, ҷиноятӣ, ҳуқуқвайронкунии маъмурӣ ва меҳнатиро дар ҳудуди шаҳр баррасӣ менамояд.",
    "ru": "Суд города Гиссар рассматривает гражданские, семейные, уголовные дела, дела об административных правонарушениях и трудовые споры на территории города.",
    "en": "Hisor City Court hears civil, family, criminal, administrative-offence and labour cases within the city."
  },
  "contacts": {
    "address": {
      "tj": "",
      "ru": "",
      "en": ""
    },
    "email": "",
    "phones": []
  },
  "externalUrl": "",
  "leadership": [],
  "receptionSchedule": [],
  "receptionNote": {
    "tj": "Ҷадвали қабули шаҳрвандон дар ҳоли аниқкунӣ аст. Муроҷиатҳо тавассути интернет-қабулгоҳ қабул карда мешаванд.",
    "ru": "График приёма граждан уточняется. Обращения принимаются через интернет-приёмную.",
    "en": "The citizen reception schedule is being updated. Appeals are accepted through the online reception desk."
  }
};
