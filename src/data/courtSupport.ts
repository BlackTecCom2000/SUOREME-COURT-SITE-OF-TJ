/**
 * Institutions that assist the Supreme Court in specialised spheres and are
 * reachable from the public portal.
 *
 * Contact policy: a card never invents a phone line. It either links to an
 * official website that was verified, or routes the citizen's request through
 * the Supreme Court reception (`viaPortal`), where it is registered and handed
 * to the organisation. `SUPPORT_DESK` is the one place with the court's own
 * verified public contacts.
 */

export type SupportSphereId =
  | 'advocacy'
  | 'notary'
  | 'expertise'
  | 'mediation'
  | 'rights'
  | 'international';

export interface SupportSphere {
  id: SupportSphereId;
  titleRu: string;
  titleTj: string;
  titleEn: string;
}

export const SUPPORT_SPHERES: SupportSphere[] = [
  {
    id: 'advocacy',
    titleRu: 'Адвокатура и правовая помощь',
    titleTj: 'Адвокатура ва кӯмаки ҳуқуқӣ',
    titleEn: 'Advocacy and legal aid',
  },
  {
    id: 'notary',
    titleRu: 'Нотариат',
    titleTj: 'Нотариат',
    titleEn: 'Notary',
  },
  {
    id: 'expertise',
    titleRu: 'Судебная экспертиза',
    titleTj: 'Экспертизаи судӣ',
    titleEn: 'Forensic expertise',
  },
  {
    id: 'mediation',
    titleRu: 'Медиация и примирение',
    titleTj: 'Миёнаравӣ ва оштӣ',
    titleEn: 'Mediation and reconciliation',
  },
  {
    id: 'rights',
    titleRu: 'Права человека и ребёнка',
    titleTj: 'Ҳуқуқи инсон ва кӯдак',
    titleEn: 'Human and child rights',
  },
  {
    id: 'international',
    titleRu: 'Международные партнёры',
    titleTj: 'Шарикони байналмилалӣ',
    titleEn: 'International partners',
  },
];

export interface SupportOrganization {
  id: string;
  sphere: SupportSphereId;
  nameRu: string;
  nameTj: string;
  nameEn: string;
  roleRu: string;
  roleTj: string;
  roleEn: string;
  descriptionRu: string;
  descriptionTj: string;
  descriptionEn: string;
  /** Verified official website. Omitted when no public site could be confirmed. */
  website?: string;
  locationRu?: string;
  locationTj?: string;
  locationEn?: string;
  /**
   * The request is registered at the Supreme Court reception and forwarded to
   * this organisation. Used whenever no direct public line is published.
   */
  viaPortal: boolean;
}

export const SUPPORT_ORGANIZATIONS: SupportOrganization[] = [
  {
    id: 'union-of-advocates',
    sphere: 'advocacy',
    nameRu: 'Союз адвокатов Республики Таджикистан',
    nameTj: 'Иттифоқи адвокатҳои Ҷумҳурии Тоҷикистон',
    nameEn: 'Union of Advocates of the Republic of Tajikistan',
    roleRu: 'Защита и представительство в суде',
    roleTj: 'Ҳимоя ва намояндагӣ дар суд',
    roleEn: 'Defence and representation in court',
    descriptionRu:
      'Профессиональная защита по уголовным, гражданским и административным делам, представительство интересов доверителя на всех стадиях процесса.',
    descriptionTj:
      'Ҳимояи касбӣ оид ба парвандаҳои ҷиноятӣ, гражданӣ ва маъмурӣ, намояндагии манфиатҳои мизоҷ дар ҳамаи марҳилаҳои мурофиа.',
    descriptionEn:
      'Professional defence in criminal, civil and administrative cases, and representation of the client at every stage of proceedings.',
    website: 'https://advokat.tj',
    locationRu: 'г. Душанбе',
    locationTj: 'ш. Душанбе',
    locationEn: 'Dushanbe',
    viaPortal: false,
  },
  {
    id: 'legal-clinics',
    sphere: 'advocacy',
    nameRu: 'Юридические клиники юридических вузов',
    nameTj: 'Клиникаҳои ҳуқуқии донишгоҳҳои ҳуқуқшиносӣ',
    nameEn: 'Legal clinics of law schools',
    roleRu: 'Бесплатная юридическая помощь',
    roleTj: 'Кӯмаки ройгони ҳуқуқӣ',
    roleEn: 'Free legal assistance',
    descriptionRu:
      'Консультации для социально незащищённых граждан: подготовка обращений, разъяснение порядка обращения в суд, помощь с документами.',
    descriptionTj:
      'Машварат барои шаҳрвандони осебпазир: омодасозии муроҷиатҳо, шарҳи тартиби муроҷиат ба суд, кӯмак дар ҳуҷҷатҳо.',
    descriptionEn:
      'Consultations for vulnerable citizens: preparing requests, explaining court procedures, and help with documents.',
    locationRu: 'г. Душанбе и областные центры',
    locationTj: 'ш. Душанбе ва марказҳои вилоятҳо',
    locationEn: 'Dushanbe and regional centres',
    viaPortal: true,
  },
  {
    id: 'notarial-community',
    sphere: 'notary',
    nameRu: 'Нотариальное сообщество Республики Таджикистан',
    nameTj: 'Ҷамъияти нотариусҳои Ҷумҳурии Тоҷикистон',
    nameEn: 'Notarial Community of the Republic of Tajikistan',
    roleRu: 'Нотариальные действия и удостоверение документов',
    roleTj: 'Амалҳои нотариалӣ ва тасдиқи ҳуҷҷатҳо',
    roleEn: 'Notarial acts and document certification',
    descriptionRu:
      'Удостоверение сделок и доверенностей, оформление наследственных прав, свидетельствование копий документов для суда.',
    descriptionTj:
      'Тасдиқи аҳдҳо ва ваколатномаҳо, расмиёти ҳуқуқи мерос, шаҳодатдиҳии нусхаҳои ҳуҷҷатҳо барои суд.',
    descriptionEn:
      'Certification of transactions and powers of attorney, inheritance formalities, and certified document copies for court.',
    locationRu: 'г. Душанбе и районные центры',
    locationTj: 'ш. Душанбе ва марказҳои ноҳияҳо',
    locationEn: 'Dushanbe and district centres',
    viaPortal: true,
  },
  {
    id: 'forensic-centre',
    sphere: 'expertise',
    nameRu: 'Центр судебных экспертиз при Министерстве юстиции',
    nameTj: 'Маркази экспертизаҳои судии назди Вазорати адлия',
    nameEn: 'Forensic Expertise Centre under the Ministry of Justice',
    roleRu: 'Экспертные заключения для суда',
    roleTj: 'Хулосаҳои экспертӣ барои суд',
    roleEn: 'Expert findings for the court',
    descriptionRu:
      'Проведение назначенных судом экспертиз: почерковедческих, товароведческих, строительных, технических и иных видов исследований.',
    descriptionTj:
      'Гузаронидани экспертизаҳои аз ҷониби суд таъиншуда: хатшиносӣ, молшиносӣ, сохтмонӣ, техникӣ ва дигар намудҳои тадқиқот.',
    descriptionEn:
      'Court-ordered examinations: handwriting, commodity, construction, technical and other types of forensic research.',
    locationRu: 'г. Душанбе',
    locationTj: 'ш. Душанбе',
    locationEn: 'Dushanbe',
    viaPortal: true,
  },
  {
    id: 'mediators',
    sphere: 'mediation',
    nameRu: 'Совет медиаторов Республики Таджикистан',
    nameTj: 'Шӯрои миёнаравҳои Ҷумҳурии Тоҷикистон',
    nameEn: 'Council of Mediators of the Republic of Tajikistan',
    roleRu: 'Примирение сторон и медиация',
    roleTj: 'Оштӣ кардани тарафҳо ва миёнаравӣ',
    roleEn: 'Reconciliation of parties and mediation',
    descriptionRu:
      'Досудебное и судебное примирение по семейным, гражданским и коммерческим спорам, помощь в заключении мирового соглашения.',
    descriptionTj:
      'Оштӣ дар пеш ва ҳангоми мурофиа оид ба баҳсҳои оилавӣ, гражданӣ ва тиҷоратӣ, кӯмак дар бастани созишномаи сулҳ.',
    descriptionEn:
      'Pre-trial and in-court reconciliation in family, civil and commercial disputes, and support in concluding a settlement agreement.',
    locationRu: 'г. Душанбе',
    locationTj: 'ш. Душанбе',
    locationEn: 'Dushanbe',
    viaPortal: true,
  },
  {
    id: 'human-rights-commissioner',
    sphere: 'rights',
    nameRu: 'Уполномоченный по правам человека в Республике Таджикистан',
    nameTj: 'Ваколатдор оид ба ҳуқуқи инсон дар Ҷумҳурии Тоҷикистон',
    nameEn: 'Human Rights Commissioner of the Republic of Tajikistan',
    roleRu: 'Защита прав и рассмотрение жалоб',
    roleTj: 'Ҳимояи ҳуқуқҳо ва баррасии шикоятҳо',
    roleEn: 'Protection of rights and review of complaints',
    descriptionRu:
      'Рассмотрение жалоб на решения и действия государственных органов, содействие восстановлению нарушенных прав и свобод.',
    descriptionTj:
      'Баррасии шикоятҳо нисбати қарорҳо ва амалҳои мақомоти давлатӣ, мусоидат ба барқарорсозии ҳуқуқ ва озодиҳои вайроншуда.',
    descriptionEn:
      'Review of complaints about decisions and actions of state bodies, and assistance in restoring violated rights and freedoms.',
    locationRu: 'г. Душанбе',
    locationTj: 'ш. Душанбе',
    locationEn: 'Dushanbe',
    viaPortal: true,
  },
  {
    id: 'child-rights-commissioner',
    sphere: 'rights',
    nameRu: 'Уполномоченный по правам ребёнка в Республике Таджикистан',
    nameTj: 'Ваколатдор оид ба ҳуқуқи кӯдак дар Ҷумҳурии Тоҷикистон',
    nameEn: "Children's Rights Commissioner of the Republic of Tajikistan",
    roleRu: 'Защита интересов ребёнка',
    roleTj: 'Ҳимояи манфиатҳои кӯдак',
    roleEn: "Protection of the child's interests",
    descriptionRu:
      'Защита прав несовершеннолетних в семейных спорах, вопросах опеки, образования и доступа к правосудию.',
    descriptionTj:
      'Ҳимояи ҳуқуқи ноболиғон дар баҳсҳои оилавӣ, масъалаҳои парасторӣ, маълумот ва дастрасӣ ба адолати судӣ.',
    descriptionEn:
      'Protection of minors’ rights in family disputes, guardianship, education and access to justice.',
    locationRu: 'г. Душанбе',
    locationTj: 'ш. Душанбе',
    locationEn: 'Dushanbe',
    viaPortal: true,
  },
  {
    id: 'unicef',
    sphere: 'international',
    nameRu: 'ЮНИСЕФ в Таджикистане',
    nameTj: 'ЮНИСЕФ дар Тоҷикистон',
    nameEn: 'UNICEF in Tajikistan',
    roleRu: 'Правосудие, дружественное к ребёнку',
    roleTj: 'Адолати судии ба кӯдак мусоид',
    roleEn: 'Child-friendly justice',
    descriptionRu:
      'Поддержка ювенальной юстиции, дружественных к ребёнку процедур и защиты интересов несовершеннолетних в судебной системе.',
    descriptionTj:
      'Дастгирии юститсияи ноболиғон, мурофиаҳои ба кӯдак мусоид ва ҳимояи манфиатҳои ноболиғон дар низоми судӣ.',
    descriptionEn:
      'Support for juvenile justice, child-friendly procedures and the protection of minors’ interests in the judiciary.',
    website: 'https://www.unicef.org/tajikistan',
    locationRu: 'г. Душанбе',
    locationTj: 'ш. Душанбе',
    locationEn: 'Dushanbe',
    viaPortal: false,
  },
  {
    id: 'unhcr',
    sphere: 'international',
    nameRu: 'УВКБ ООН (Агентство по делам беженцев) в Таджикистане',
    nameTj: 'Агентии Паймони Милали Муттаҳид оид ба гурезаҳо дар Тоҷикистон',
    nameEn: 'UNHCR (UN Refugee Agency) in Tajikistan',
    roleRu: 'Доступ к правосудию для беженцев и лиц без гражданства',
    roleTj: 'Дастрасӣ ба адолати судӣ барои гурезаҳо ва шахсони бешаҳрванд',
    roleEn: 'Access to justice for refugees and stateless persons',
    descriptionRu:
      'Правовая поддержка беженцев, лиц, ищущих убежище, и лиц без гражданства при обращении в суды Республики Таджикистан.',
    descriptionTj:
      'Дастгирии ҳуқуқии гурезаҳо, паноҳҷӯён ва шахсони бешаҳрванд ҳангоми муроҷиат ба судҳои Ҷумҳурии Тоҷикистон.',
    descriptionEn:
      'Legal support for refugees, asylum seekers and stateless persons when they approach the courts of Tajikistan.',
    website: 'https://www.unhcr.org/countries/tajikistan',
    locationRu: 'г. Душанбе',
    locationTj: 'ш. Душанбе',
    locationEn: 'Dushanbe',
    viaPortal: false,
  },
  {
    id: 'osce',
    sphere: 'international',
    nameRu: 'Программный офис ОБСЕ в Душанбе',
    nameTj: 'Дафтари барномавии САҲШ дар Душанбе',
    nameEn: 'OSCE Programme Office in Dushanbe',
    roleRu: 'Судебная реформа и справедливый процесс',
    roleTj: 'Ислоҳоти судӣ ва мурофиаи одилона',
    roleEn: 'Judicial reform and fair trial',
    descriptionRu:
      'Содействие реформе правосудия, независимости судей и повышению доступа граждан к справедливому судебному разбирательству.',
    descriptionTj:
      'Мусоидат ба ислоҳоти адолати судӣ, мустақилияти судяҳо ва баланд бардоштани дастрасии шаҳрвандон ба мурофиаи одилона.',
    descriptionEn:
      'Support for justice reform, judicial independence and broader access to a fair trial.',
    website: 'https://www.osce.org/programme-office-in-dushanbe',
    locationRu: 'г. Душанбе',
    locationTj: 'ш. Душанбе',
    locationEn: 'Dushanbe',
    viaPortal: false,
  },
  {
    id: 'idlo',
    sphere: 'international',
    nameRu: 'Международная организация по вопросам развития права (IDLO)',
    nameTj: 'Ташкилоти байналмилалии рушди ҳуқуқ (IDLO)',
    nameEn: 'International Development Law Organization (IDLO)',
    roleRu: 'Развитие правовых институтов',
    roleTj: 'Рушди институтҳои ҳуқуқӣ',
    roleEn: 'Development of legal institutions',
    descriptionRu:
      'Программы укрепления потенциала судей, доступа к правовой помощи и развития институтов верховенства закона.',
    descriptionTj:
      'Барномаҳои таҳкими иқтидори судяҳо, дастрасӣ ба кӯмаки ҳуқуқӣ ва рушди институтҳои волоияти қонун.',
    descriptionEn:
      'Programmes strengthening judicial capacity, access to legal aid and the institutions of the rule of law.',
    website: 'https://www.idlo.int',
    locationRu: 'г. Душанбе',
    locationTj: 'ш. Душанбе',
    locationEn: 'Dushanbe',
    viaPortal: false,
  },
];

/** Verified public contacts of the Supreme Court reception. */
export const SUPPORT_DESK = {
  phone: '+992 (37) 233-14-15',
  phoneHref: 'tel:+992372331415',
  email: 'info@sud.tj',
  emailHref: 'mailto:info@sud.tj',
} as const;

export function supportSphere(id: SupportSphereId): SupportSphere {
  return SUPPORT_SPHERES.find((sphere) => sphere.id === id) || SUPPORT_SPHERES[0];
}
