/**
 * How organisations offer support to the Supreme Court.
 *
 * The portal is not a directory of vendors: an organisation (an international
 * programme, an NGO, a university or a company) opens the cooperation form,
 * picks the spheres where it can help — equipment, digitalisation, training,
 * expertise — and the offer is registered in the court's reception.
 *
 * `SUPPORT_DESK` is the one place with the court's own verified public contacts.
 */

export type CooperationSphereId =
  | 'technical'
  | 'innovation'
  | 'training'
  | 'expertise'
  | 'research'
  | 'publications'
  | 'other';

export interface CooperationSphere {
  id: CooperationSphereId;
  titleRu: string;
  titleTj: string;
  titleEn: string;
  noteRu: string;
  noteTj: string;
  noteEn: string;
}

export const COOPERATION_SPHERES: CooperationSphere[] = [
  {
    id: 'technical',
    titleRu: 'Техническая помощь',
    titleTj: 'Кӯмаки техникӣ',
    titleEn: 'Technical assistance',
    noteRu: 'Оборудование, серверы, рабочие места, связь и расходные материалы.',
    noteTj: 'Таҷҳизот, серверҳо, ҷойҳои корӣ, алоқа ва маводи сарфшаванда.',
    noteEn: 'Equipment, servers, workstations, connectivity and consumables.',
  },
  {
    id: 'innovation',
    titleRu: 'Инновации и цифровизация',
    titleTj: 'Инноватсия ва рақамикунонӣ',
    titleEn: 'Innovation and digitalisation',
    noteRu: 'Электронное правосудие, искусственный интеллект, аналитика данных, кибербезопасность.',
    noteTj: 'Адолати судии электронӣ, зеҳни сунъӣ, таҳлили маълумот, амнияти киберӣ.',
    noteEn: 'E-justice, artificial intelligence, data analytics and cybersecurity.',
  },
  {
    id: 'training',
    titleRu: 'Обучение и семинары',
    titleTj: 'Омӯзиш ва семинарҳо',
    titleEn: 'Training and seminars',
    noteRu: 'Тренинги для судей и аппарата, стажировки, учебные программы и материалы.',
    noteTj: 'Тренингҳо барои судяҳо ва дастгоҳ, таҷрибаомӯзӣ, барнома ва маводи таълимӣ.',
    noteEn: 'Training for judges and court staff, internships, curricula and materials.',
  },
  {
    id: 'expertise',
    titleRu: 'Экспертиза и консультирование',
    titleTj: 'Экспертиза ва машварат',
    titleEn: 'Expertise and advice',
    noteRu: 'Правовые заключения, методология, оценка законопроектов и практики.',
    noteTj: 'Хулосаҳои ҳуқуқӣ, методология, арзёбии лоиҳаҳои қонун ва амалия.',
    noteEn: 'Legal opinions, methodology, review of draft laws and court practice.',
  },
  {
    id: 'research',
    titleRu: 'Исследования и аналитика',
    titleTj: 'Тадқиқот ва таҳлил',
    titleEn: 'Research and analytics',
    noteRu: 'Статистика, мониторинг, оценка эффективности правосудия.',
    noteTj: 'Омор, мониторинг, арзёбии самаранокии адолати судӣ.',
    noteEn: 'Statistics, monitoring and evaluation of judicial performance.',
  },
  {
    id: 'publications',
    titleRu: 'Публикации и переводы',
    titleTj: 'Нашрияҳо ва тарҷумаҳо',
    titleEn: 'Publications and translations',
    noteRu: 'Сборники практики, кодексы, переводы международных стандартов.',
    noteTj: 'Маҷмӯаҳои амалия, кодексҳо, тарҷумаи стандартҳои байналмилалӣ.',
    noteEn: 'Case digests, codes and translations of international standards.',
  },
  {
    id: 'other',
    titleRu: 'Другое',
    titleTj: 'Дигар',
    titleEn: 'Other',
    noteRu: 'Иное направление — опишите предложение в сообщении.',
    noteTj: 'Самти дигар — пешниҳодро дар паём шарҳ диҳед.',
    noteEn: 'Another area — describe the proposal in the message.',
  },
];

export type CooperationFormatId =
  | 'equipment'
  | 'software'
  | 'experts'
  | 'training'
  | 'grant'
  | 'proBono'
  | 'other';

export interface CooperationFormat {
  id: CooperationFormatId;
  titleRu: string;
  titleTj: string;
  titleEn: string;
}

export const COOPERATION_FORMATS: CooperationFormat[] = [
  { id: 'equipment', titleRu: 'Оборудование', titleTj: 'Таҷҳизот', titleEn: 'Equipment' },
  { id: 'software', titleRu: 'ПО и лицензии', titleTj: 'Нармафзор ва литсензияҳо', titleEn: 'Software and licences' },
  { id: 'experts', titleRu: 'Экспертная миссия', titleTj: 'Ҳайати экспертӣ', titleEn: 'Expert mission' },
  { id: 'training', titleRu: 'Тренинг или семинар', titleTj: 'Тренинг ё семинар', titleEn: 'Training or seminar' },
  { id: 'grant', titleRu: 'Грант или финансирование', titleTj: 'Грант ё маблағгузорӣ', titleEn: 'Grant or funding' },
  { id: 'proBono', titleRu: 'Безвозмездная помощь', titleTj: 'Кӯмаки ройгон', titleEn: 'Pro bono support' },
  { id: 'other', titleRu: 'Другое', titleTj: 'Дигар', titleEn: 'Other' },
];

export type OrganizationTypeId =
  | 'international'
  | 'ngo'
  | 'university'
  | 'business'
  | 'state'
  | 'other';

export interface OrganizationType {
  id: OrganizationTypeId;
  titleRu: string;
  titleTj: string;
  titleEn: string;
}

export const ORGANIZATION_TYPES: OrganizationType[] = [
  {
    id: 'international',
    titleRu: 'Международная организация',
    titleTj: 'Ташкилоти байналмилалӣ',
    titleEn: 'International organisation',
  },
  {
    id: 'ngo',
    titleRu: 'НКО или общественная организация',
    titleTj: 'Ташкилоти ғайритиҷоратӣ ё ҷамъиятӣ',
    titleEn: 'NGO or civil society',
  },
  {
    id: 'university',
    titleRu: 'Вуз или научное учреждение',
    titleTj: 'Донишгоҳ ё муассисаи илмӣ',
    titleEn: 'University or research institute',
  },
  {
    id: 'business',
    titleRu: 'Компания или бизнес',
    titleTj: 'Ширкат ё тиҷорат',
    titleEn: 'Company or business',
  },
  {
    id: 'state',
    titleRu: 'Государственный орган',
    titleTj: 'Мақомоти давлатӣ',
    titleEn: 'State body',
  },
  {
    id: 'other',
    titleRu: 'Другое',
    titleTj: 'Дигар',
    titleEn: 'Other',
  },
];

/** Verified public contacts of the Supreme Court reception. */
export const SUPPORT_DESK = {
  phone: '+992 (37) 233-14-15',
  phoneHref: 'tel:+992372331415',
  email: 'info@sud.tj',
  emailHref: 'mailto:info@sud.tj',
} as const;

export function cooperationSphere(id: CooperationSphereId): CooperationSphere {
  return COOPERATION_SPHERES.find((sphere) => sphere.id === id) || COOPERATION_SPHERES[0];
}

export function cooperationFormat(id: CooperationFormatId): CooperationFormat {
  return COOPERATION_FORMATS.find((format) => format.id === id) || COOPERATION_FORMATS[0];
}

export function organizationType(id: OrganizationTypeId): OrganizationType {
  return ORGANIZATION_TYPES.find((type) => type.id === id) || ORGANIZATION_TYPES[0];
}
