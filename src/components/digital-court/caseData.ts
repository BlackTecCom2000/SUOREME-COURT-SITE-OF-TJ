export interface CaseRecord {
  id: string;
  caseNumber: string;
  category: 'civil' | 'criminal' | 'admin' | 'family' | 'economic';
  categoryRu: string;
  categoryTj: string;
  categoryEn: string;
  courtRu: string;
  courtTj: string;
  courtEn: string;
  judgeRu: string;
  judgeTj: string;
  judgeEn: string;
  partiesRu: string;
  partiesTj: string;
  partiesEn: string;
  status: 'registered' | 'assigned' | 'hearing_scheduled' | 'decision_rendered' | 'appealed' | 'archived';
  statusRu: string;
  statusTj: string;
  statusEn: string;
  registrationDate: string;
  nextHearingDate?: string;
  summaryRu: string;
  summaryTj: string;
  summaryEn: string;
}

export const MOCK_CASES: CaseRecord[] = [
  {
    id: 'case-01',
    caseNumber: '01-1234/26',
    category: 'civil',
    categoryRu: 'Гражданское судопроизводство',
    categoryTj: 'Мурофиаи судии гражданӣ',
    categoryEn: 'Civil Proceedings',
    courtRu: 'Верховный суд Республики Таджикистан',
    courtTj: 'Суди Олии Ҷумҳурии Тоҷикистон',
    courtEn: 'Supreme Court of the Republic of Tajikistan',
    judgeRu: 'Раҳмонзода С. А.',
    judgeTj: 'Раҳмонзода С. А.',
    judgeEn: 'Rahmonzoda S. A.',
    partiesRu: 'Истец: ООО «Сомон Строй» • Ответчик: ОАО «Таджикгидро»',
    partiesTj: 'Даъвогар: ҶДММ «Сомон Сохтмон» • Ҷавобгар: ҶСК «Тоҷикгидро»',
    partiesEn: 'Plaintiff: "Somon Stroy" LLC • Defendant: "Tajikhydro" OJSC',
    status: 'hearing_scheduled',
    statusRu: 'Назначено судебное заседание',
    statusTj: 'Маҷлиси судӣ таъин шудааст',
    statusEn: 'Hearing Scheduled',
    registrationDate: '12.02.2026',
    nextHearingDate: '15.09.2026 • 10:00',
    summaryRu: 'Спор о ненадлежащем исполнении условий государственного строительного контракта.',
    summaryTj: 'Баҳс оид ба иҷрои номатлуби шартҳои шартномаи давлатии сохтмонӣ.',
    summaryEn: 'Dispute concerning breach of state infrastructure construction agreement.',
  },
  {
    id: 'case-02',
    caseNumber: '02-481/26',
    category: 'economic',
    categoryRu: 'Экономический спор',
    categoryTj: 'Баҳси иқтисодӣ',
    categoryEn: 'Commercial Dispute',
    courtRu: 'Высший экономический суд РТ',
    courtTj: 'Суди Олии иқтисодии ҶТ',
    courtEn: 'High Economic Court of RT',
    judgeRu: 'Исмоилов Д. К.',
    judgeTj: 'Исмоилов Д. К.',
    judgeEn: 'Ismoilov D. K.',
    partiesRu: 'Истец: ЗАО «Хуҷанд Трейд» • Ответчик: Налоговый комитет',
    partiesTj: 'Даъвогар: ҶСП «Хуҷанд Трейд» • Ҷавобгар: Кумитаи андоз',
    partiesEn: 'Plaintiff: "Khujand Trade" CJSC • Defendant: Tax Committee',
    status: 'decision_rendered',
    statusRu: 'Решение вынесено',
    statusTj: 'Ҳалнома қабул гардид',
    statusEn: 'Decision Rendered',
    registrationDate: '18.01.2026',
    nextHearingDate: '—',
    summaryRu: 'Признание недействительным акта налоговой проверки в части начисления пени.',
    summaryTj: 'Беэътибор донистани санади санҷиши андозӣ дар қисми ҳисобкунии ҷарима.',
    summaryEn: 'Invalidation of tax audit penalties assessment on imported logistics goods.',
  },
  {
    id: 'case-03',
    caseNumber: '03-912/26',
    category: 'family',
    categoryRu: 'Семейное право',
    categoryTj: 'Ҳуқуқи оилавӣ',
    categoryEn: 'Family Law',
    courtRu: 'Суд района Исмоили Сомони г. Душанбе',
    courtTj: 'Суди ноҳияи Исмоили Сомонии ш. Душанбе',
    courtEn: 'Ismoili Somoni District Court, Dushanbe',
    judgeRu: 'Саидзода Н. Б.',
    judgeTj: 'Саидзода Н. Б.',
    judgeEn: 'Saidzoda N. B.',
    partiesRu: 'Истец: Шарипова М. • Ответчик: Шарипов Ф.',
    partiesTj: 'Даъвогар: Шарипова М. • Ҷавобгар: Шарипов Ф.',
    partiesEn: 'Plaintiff: Sharipova M. • Defendant: Sharipov F.',
    status: 'assigned',
    statusRu: 'Принято к производству',
    statusTj: 'Ба истеҳсолот қабул шудааст',
    statusEn: 'Case Admitted',
    registrationDate: '04.03.2026',
    nextHearingDate: '22.09.2026 • 14:30',
    summaryRu: 'Определение порядка участия в воспитании детей и раздел совместно нажитого имущества.',
    summaryTj: 'Муайян намудани тартиби иштирок дар тарбияи кӯдакон ва тақсими молу мулки муштарак.',
    summaryEn: 'Child custody schedule determination and marital property settlement.',
  },
  {
    id: 'case-04',
    caseNumber: '04-105/26',
    category: 'admin',
    categoryRu: 'Административное судопроизводство',
    categoryTj: 'Мурофиаи маъмурӣ',
    categoryEn: 'Administrative Dispute',
    courtRu: 'Суд города Худжанд',
    courtTj: 'Суди шаҳри Хуҷанд',
    courtEn: 'Khujand City Court',
    judgeRu: 'Бобоев Т. М.',
    judgeTj: 'Бобоев Т. М.',
    judgeEn: 'Boboev T. M.',
    partiesRu: 'Заявитель: Асадуллоев О. • Заинтересованное лицо: Хукумат г. Худжанда',
    partiesTj: 'Аризадиҳанда: Асадуллоев О. • Шахси манфиатдор: Ҳукумати ш. Хуҷанд',
    partiesEn: 'Applicant: Asadulloev O. • Respondent: Hukumat of Khujand',
    status: 'registered',
    statusRu: 'Зарегистрировано в канцелярии',
    statusTj: 'Дар канселярия ба қайд гирифта шуд',
    statusEn: 'Registered',
    registrationDate: '10.03.2026',
    nextHearingDate: 'Ожидается назначение',
    summaryRu: 'Обжалование постановления органа исполнительной власти по земельному сервитуту.',
    summaryTj: 'Шикоят аз болои қарори мақомоти иҷроияи ҳокимият оид ба сервитути замин.',
    summaryEn: 'Administrative review of municipal zoning easement determination.',
  },
];
