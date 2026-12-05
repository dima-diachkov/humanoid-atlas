export type EvidenceStatus = 'confirmed' | 'manufacturer-claim' | 'research-result' | 'hypothesis';

export type KneeArchitectureId = 'high-ratio-rotary' | 'qdd' | 'linear-linkage';

export interface EvidenceSource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  publishedAt?: string;
  lastVerified: string;
  kind: 'manufacturer' | 'paper' | 'repository';
  note?: string;
}

export interface EvidenceClaim {
  id: string;
  statement: string;
  status: EvidenceStatus;
  sourceIds: string[];
  applicability: string;
  unknowns: string[];
}

export interface KneeArchitecture {
  id: KneeArchitectureId;
  name: string;
  shortName: string;
  principle: string;
  components: string[];
  advantages: string[];
  limitations: string[];
  transitionChanges: string[];
  bestFit: string;
  claimIds: string[];
}

export interface CommercialSolution {
  id: string;
  name: string;
  company: string;
  architectureId: KneeArchitectureId;
  scope: string;
  suitability: string;
  metrics: {
    mass?: string;
    continuousTorque?: string;
    peakTorque?: string;
    speed?: string;
    force?: string;
    efficiency?: string;
    lifetime?: string;
    price?: string;
  };
  metricConditions: string;
  sourceIds: string[];
}

export interface ResearchDevelopment {
  id: string;
  name: string;
  organization: string;
  architectureId: KneeArchitectureId;
  relevance: string;
  transferLimit: string;
  sourceIds: string[];
}

export interface MaterialDependency {
  id: string;
  name: string;
  role: string;
  processes: string[];
  risk: string;
  architectureIds: KneeArchitectureId[];
  sourceIds: string[];
}

export interface KneeProblem {
  id: string;
  name: string;
  description: string;
  affectedArchitectureIds: KneeArchitectureId[];
  designQuestion: string;
  claimIds: string[];
}

export interface KneeRelationship {
  id: string;
  fromId: string;
  toId: string;
  type: 'consists-of' | 'requires-material' | 'addresses-problem' | 'produces' | 'researches' | 'conditional-alternative';
  status: EvidenceStatus;
  conditions: string;
  sourceIds: string[];
}

export interface MassReductionPath {
  id: string;
  title: string;
  mechanism: string;
  tradeoffs: string[];
  dependencies: string[];
  status: EvidenceStatus;
  sourceIds: string[];
}

const verifiedAt = '2026-12-05';

export const kneeSources: EvidenceSource[] = [
  {
    id: 'src-cubemars-ak80-9',
    title: 'AK80-9 V3.0 Robotic Actuator',
    publisher: 'CubeMars',
    url: 'https://www.cubemars.com/product/ak80-9-v3-0-robotic-actuator.html',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Сторінка виробника з масою, передатним числом, номінальним і піковим моментом та швидкістю.',
  },
  {
    id: 'src-cubemars-series',
    title: 'Robotic Actuator Product Series',
    publisher: 'CubeMars',
    url: 'https://www.cubemars.com/category-153-Product%2BSeries.html',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Каталог виробника; ціни та доступність можуть змінюватися.',
  },
  {
    id: 'src-maxon-hej-release',
    title: 'maxon launches High Efficiency Joints for mobile robots',
    publisher: 'maxon',
    url: 'https://www.maxongroup.com/en-gb/maxon-launches-high-efficiency-joints-for-mobile-robots-255734',
    publishedAt: '2025-01-21',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Заява виробника про HEJ 70/90, умови охолодження та максимальні показники.',
  },
  {
    id: 'src-maxon-hej70-datasheet',
    title: 'High Efficiency Joint HEJ 70-48-50 — preliminary datasheet',
    publisher: 'maxon',
    url: 'https://www.maxongroup.com/assets/public/caas/v1/media/271346/data/918cdb4e2af1177d5e7cd608fa170828/robotics-robotic-joints-hej-70-data-sheet.pdf',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Попередній datasheet; дані заявлені для 48 V і 25 °C, якщо не вказано інше.',
  },
  {
    id: 'src-mab-map10030',
    title: 'MA-p-100-30',
    publisher: 'MAB Robotics',
    url: 'https://www.mabrobotics.pl/product-page/ma-p-100-30',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Сторінка виробника з номінальним/піковим моментом, масою, швидкістю та ціною.',
  },
  {
    id: 'src-mab-actuators',
    title: 'MA actuators',
    publisher: 'MAB Robotics',
    url: 'https://www.mabrobotics.pl/ma-actuators',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Опис сімейств direct, planetary, harmonic і hollow-shaft; без підтвердження застосування у конкретному гуманоїді.',
  },
  {
    id: 'src-harmonic-fha-mini',
    title: 'FHA-Mini Compact Hollow Shaft Servo Actuator',
    publisher: 'Harmonic Drive',
    url: 'https://www.harmonicdrive.net/products/miniature-products/miniature-actuators/fha-mini',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Офіційна сторінка компактного сервопривода зі strain-wave редуктором.',
  },
  {
    id: 'src-ewellix-casm',
    title: 'CASM electric cylinders — technical catalogue',
    publisher: 'Ewellix',
    url: 'https://medialibrary.ewellix.com/asset/16190',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Каталог лінійних модулів; наведена маса не включає будь-який довільно обраний зовнішній двигун.',
  },
  {
    id: 'src-tolomatic-rsa',
    title: 'RSA Electric Linear Actuators',
    publisher: 'Tolomatic',
    url: 'https://www.tolomatic.com/products/product-details/rsa-electric-linear-actuators/',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Промисловий референс; максимальна сила і максимальна швидкість не обов’язково доступні одночасно.',
  },
  {
    id: 'src-mit-cheetah',
    title: 'Proprioceptive Actuator Design in the MIT Cheetah',
    publisher: 'MIT DSpace / IEEE Transactions on Robotics',
    url: 'https://dspace.mit.edu/entities/publication/8b15bcc8-c288-43aa-b923-69ce3c13b818',
    publishedAt: '2017-01',
    lastVerified: verifiedAt,
    kind: 'paper',
    note: 'Дослідження QDD-парадигми на квадрупеді; не пряме підтвердження для повнорозмірного гуманоїда.',
  },
  {
    id: 'src-stanford-doggo',
    title: 'Stanford Doggo: An Open-Source, Quasi-Direct-Drive Quadruped',
    publisher: 'Stanford Student Robotics / arXiv',
    url: 'https://arxiv.org/abs/1905.04254',
    publishedAt: '2019-05',
    lastVerified: verifiedAt,
    kind: 'paper',
    note: 'Малий квадрупед; результати не можна напряму масштабувати до коліна повнорозмірного гуманоїда.',
  },
  {
    id: 'src-open-actuators',
    title: 'Design and Characterization of 3D Printed, Open-Source Actuators for Legged Locomotion',
    publisher: 'arXiv',
    url: 'https://arxiv.org/abs/2202.12395',
    publishedAt: '2022-02',
    lastVerified: verifiedAt,
    kind: 'paper',
    note: 'Актуально для роботів 8–15 кг; це суміжне, а не гуманоїдне підтвердження.',
  },
  {
    id: 'src-prs-knee',
    title: 'Design and Control of a PRS-Based Series Elastic Actuator for the Knee Exoskeleton',
    publisher: 'Politecnico di Milano',
    url: 'https://re.public.polimi.it/handle/11311/1299711',
    lastVerified: verifiedAt,
    kind: 'paper',
    note: 'Суміжне дослідження екзоскелета; контакт з людиною змінює вимоги до безпеки й режимів навантаження.',
  },
  {
    id: 'src-humanoid-parallel',
    title: 'Control of Humanoid Robots with Parallel Mechanisms using Kinematic Actuation Models',
    publisher: 'arXiv',
    url: 'https://arxiv.org/abs/2503.22459',
    publishedAt: '2025-03',
    lastVerified: verifiedAt,
    kind: 'paper',
    note: 'Препринт про чотириланковий колінний механізм і змінне передатне відношення.',
  },
];

export const kneeClaims: EvidenceClaim[] = [
  {
    id: 'claim-qdd-backdrive',
    statement: 'Низьке передатне число зменшує відбиту інерцію та полегшує зворотне прокручування порівняно з високоредукторним приводом.',
    status: 'research-result',
    sourceIds: ['src-mit-cheetah'],
    applicability: 'Динамічні електричні приводи ніг; величина ефекту залежить від двигуна, редуктора та керування.',
    unknowns: ['Масштабування до повнорозмірного гуманоїда', 'Теплова сталість у тривалому стоянні'],
  },
  {
    id: 'claim-linkage-nonlinear',
    statement: 'Чотириланковий колінний механізм створює змінне відношення між ходом/кутом привода та кутом суглоба.',
    status: 'research-result',
    sourceIds: ['src-humanoid-parallel'],
    applicability: 'Гуманоїдні ноги з віддаленим або паралельним приводом коліна.',
    unknowns: ['Втрати в шарнірах конкретної конструкції', 'Ресурс під ударними навантаженнями'],
  },
  {
    id: 'claim-high-ratio-compact',
    statement: 'Strain-wave редуктор дає велике передатне число в компактному співвісному вузлі.',
    status: 'manufacturer-claim',
    sourceIds: ['src-harmonic-fha-mini', 'src-mab-actuators'],
    applicability: 'Інтегровані ротаційні сервоосі; не доводить придатність конкретної моделі до коліна.',
    unknowns: ['ККД у циклі ходи', 'Ударний ресурс', 'Фактична тепловіддача в корпусі ноги'],
  },
  {
    id: 'claim-linear-speed-force',
    statement: 'Гвинтові лінійні модулі пропонують різні компроміси між осьовою силою, швидкістю та ККД залежно від типу й кроку гвинта.',
    status: 'manufacturer-claim',
    sourceIds: ['src-ewellix-casm', 'src-tolomatic-rsa'],
    applicability: 'Каталожні лінійні модулі; інтеграція в ногу потребує окремого важеля, опор і двигуна.',
    unknowns: ['Маса повного колінного вузла', 'Шум', 'Ресурс у ході', 'Поведінка при ударі стопи'],
  },
  {
    id: 'claim-maxon-conditions',
    statement: 'maxon заявляє до 86% ефективності для сімейства HEJ; конкретні режими залежать від напруги, температури та охолодження.',
    status: 'manufacturer-claim',
    sourceIds: ['src-maxon-hej-release', 'src-maxon-hej70-datasheet'],
    applicability: 'HEJ 70/90 за умов datasheet; це не вимірювання колінного циклу гуманоїда.',
    unknowns: ['ККД у цільовому циклі', 'Тривалий момент без активного охолодження'],
  },
];

export const kneeArchitectures: KneeArchitecture[] = [
  {
    id: 'high-ratio-rotary',
    name: 'Обертальний електропривід із великим передатним числом',
    shortName: 'Високе i',
    principle: 'BLDC/PMSM обертає компактний strain-wave, cycloidal або багатоступеневий планетарний редуктор; вихід редуктора співвісний із коліном.',
    components: ['Двигун', 'Редуктор', 'Два датчики положення', 'Датчик моменту або струмове оцінювання', 'Опорний підшипник', 'Гальмо за потреби', 'Драйвер і тепловий шлях'],
    advantages: ['Високий момент у компактному діаметрі', 'Просте кінематичне відображення «кут привода = кут коліна»', 'Зручно утримувати позу при помірному струмі'],
    limitations: ['Вища відбита інерція і тертя', 'Гірша зворотна приводимість', 'Ударні навантаження проходять через зубчасту передачу', 'Піковий момент не описує теплово сталий режим'],
    transitionChanges: ['Переналаштувати torque/impedance control', 'Перевірити ударний ресурс редуктора', 'Переробити корпус, опори й тепловідвід', 'Повторно валідовати безпечне падіння'],
    bestFit: 'Коли пріоритет — компактність, статичне утримання та точність, а не максимальна прозорість суглоба.',
    claimIds: ['claim-high-ratio-compact'],
  },
  {
    id: 'qdd',
    name: 'Обертальний електропривід із малим передатним числом (QDD)',
    shortName: 'QDD',
    principle: 'Високомоментний двигун великого діаметра працює через одноступеневий планетарний або інший низькоредукційний механізм, зберігаючи високу зворотну приводимість.',
    components: ['Високомоментний BLDC/PMSM', 'Низькоредукційний редуктор', 'Вихідний підшипник', 'Енкодер', 'Драйвер із швидким струмовим контуром', 'Температурні датчики'],
    advantages: ['Низька відбита інерція', 'Природніша імпедансна поведінка', 'Висока швидкість і смуга керування', 'Можливість оцінювати момент за струмом за належного калібрування'],
    limitations: ['Потрібен більший і важчий двигун для того самого моменту', 'Високий струм і теплове навантаження під час стояння', 'Може не закривати піковий момент коліна без збільшення діаметра або напруги'],
    transitionChanges: ['Збільшити фазний струм і переробити силову електроніку', 'Перевірити батарею та кабелі', 'Переналаштувати impedance control', 'Змінити геометрію ноги під більший діаметр двигуна'],
    bestFit: 'Динамічні рухи й контакт із середовищем, якщо система витримує струм, тепло та габарит двигуна.',
    claimIds: ['claim-qdd-backdrive'],
  },
  {
    id: 'linear-linkage',
    name: 'Лінійний електромеханічний привід із важільним механізмом',
    shortName: 'Лінійний',
    principle: 'Двигун і кульковий/роликовий гвинт створюють осьову силу; важіль або чотириланковий механізм перетворює хід у кут коліна зі змінним механічним виграшем.',
    components: ['Двигун', 'Кульковий або планетарний роликовий гвинт', 'Гайка й опори', 'Шток/каретка', 'Важіль або чотириланковий механізм', 'Лінійний датчик', 'Кінцеві обмеження'],
    advantages: ['Можна віднести масу ближче до стегна', 'Геометрія важеля налаштовує момент у різних кутах', 'Висока осьова сила в компактному поперечному перерізі'],
    limitations: ['Нелінійна кінематика й змінна швидкість/момент', 'Бічні навантаження та ресурс гвинта', 'Ризик заклинювання біля сингулярності', 'Більше шарнірів, допусків і зон защемлення'],
    transitionChanges: ['Повністю переробити кінематику ноги', 'Додати модель Якобіана в керування', 'Перенести масу та перевірити інерцію сегментів', 'Перевірити buckling, бічні сили, мастило та кінцеві упори'],
    bestFit: 'Коли важливо винести масу з коліна або сформувати змінний механічний виграш і команда готова до складнішої кінематики.',
    claimIds: ['claim-linkage-nonlinear', 'claim-linear-speed-force'],
  },
];

export const commercialSolutions: CommercialSolution[] = [
  {
    id: 'product-harmonic-fha-mini',
    name: 'FHA-C Mini',
    company: 'Harmonic Drive',
    architectureId: 'high-ratio-rotary',
    scope: 'Інтегрований ротаційний сервопривід зі strain-wave редуктором.',
    suitability: 'Референс високоредукторної архітектури; не підтверджений колінний модуль конкретного гуманоїда.',
    metrics: {},
    metricConditions: 'На сторінці сімейства є кілька розмірів; без вибору моделі метрики не агрегуються.',
    sourceIds: ['src-harmonic-fha-mini'],
  },
  {
    id: 'product-mab-mah',
    name: 'MA-H Series',
    company: 'MAB Robotics',
    architectureId: 'high-ratio-rotary',
    scope: 'BLDC, harmonic reducer, контролер та абсолютний енкодер.',
    suitability: 'Комерційна сім’я для робототехніки; постачання конкретному OEM не підтверджено.',
    metrics: {},
    metricConditions: 'Публічна оглядова сторінка не дає зіставного набору умов для конкретної конфігурації.',
    sourceIds: ['src-mab-actuators'],
  },
  {
    id: 'product-maxon-hej90',
    name: 'HEJ 90',
    company: 'maxon',
    architectureId: 'qdd',
    scope: 'Інтегрований мобільний робототехнічний суглоб: двигун, планетарна передача, електроніка та сенсори.',
    suitability: 'Виробник позиціонує для locomotion; придатність до конкретного коліна потребує duty-cycle перевірки.',
    metrics: { mass: '1,96 кг', peakTorque: 'до 140 Н·м (макс.)', speed: 'до 13 рад/с', efficiency: 'до 86% (сімейство HEJ)' },
    metricConditions: 'Заява виробника; доступне активне охолодження. «Максимальний» не прирівнюється до тривалого моменту.',
    sourceIds: ['src-maxon-hej-release'],
  },
  {
    id: 'product-cubemars-ak10',
    name: 'AK10-9 V3.0',
    company: 'CubeMars',
    architectureId: 'qdd',
    scope: 'Інтегрований 9:1 планетарний робототехнічний привод.',
    suitability: 'Каталожний кандидат для прототипування; не підтверджено як серійне коліно повнорозмірного гуманоїда.',
    metrics: { mass: '0,94 кг', peakTorque: '53 Н·м', speed: '320 rpm без навантаження', price: '$698,90–798,90' },
    metricConditions: 'Ціна та доступність станом на останню перевірку; піковий момент і швидкість без навантаження не є одночасною робочою точкою.',
    sourceIds: ['src-cubemars-series'],
  },
  {
    id: 'product-cubemars-ak80',
    name: 'AK80-9 V3.0',
    company: 'CubeMars',
    architectureId: 'qdd',
    scope: 'Інтегрований 9:1 планетарний привод із драйвером та енкодером.',
    suitability: 'Суміжний кандидат для легких ніг, екзоскелетів і стендів; момент може бути недостатнім для повнорозмірного коліна.',
    metrics: { mass: '0,49 кг', continuousTorque: '9 Н·м номінальний', peakTorque: '22 Н·м', speed: '390 rpm номінально', price: '$479,90' },
    metricConditions: '48 V; номінальні та пікові значення розділені. Ціна станом на останню перевірку.',
    sourceIds: ['src-cubemars-ak80-9'],
  },
  {
    id: 'product-mab-map',
    name: 'MA-p-100-30',
    company: 'MAB Robotics',
    architectureId: 'qdd',
    scope: 'BLDC із планетарним редуктором 30:1, двома абсолютними енкодерами та cross-roller bearing.',
    suitability: 'Проміжне передатне число; межа між QDD та звичайним редукторним приводом залежить від системної інерції.',
    metrics: { mass: '1,1 кг', continuousTorque: '50 Н·м номінальний', peakTorque: '150 Н·м', speed: '96 rpm максимум', price: '€897,56' },
    metricConditions: 'Сторінка вказує версії 48/60 V; ціна залежить від конфігурації та кількості.',
    sourceIds: ['src-mab-map10030'],
  },
  {
    id: 'product-ewellix-casm40',
    name: 'CASM-40',
    company: 'Ewellix',
    architectureId: 'linear-linkage',
    scope: 'Лінійний модуль із lead screw або ball screw; двигун і колінний важіль обираються окремо.',
    suitability: 'Промисловий референс гвинтового модуля, не готовий колінний привод.',
    metrics: { mass: '1,25–1,29 кг при 0 мм ходу', force: '0,6 / 2,375 / 1,55 кН макс.', speed: '70 / 300 / 826 мм/с макс.', efficiency: '38 / 85 / 86%' },
    metricConditions: 'Три різні гвинтові варіанти; значення в колонках не можна змішувати. Маса збільшується з ходом і не включає довільний зовнішній двигун.',
    sourceIds: ['src-ewellix-casm'],
  },
  {
    id: 'product-tolomatic-rsa32',
    name: 'RSA32 Quick Ship',
    company: 'Tolomatic',
    architectureId: 'linear-linkage',
    scope: 'Промисловий rod-style електроциліндр; доступні ball/roller screw конфігурації.',
    suitability: 'Габаритний промисловий benchmark, а не прямий кандидат для ноги; корисний для перевірки реальності force/speed/mass компромісу.',
    metrics: { mass: 'від 8,90 lb (≈4,04 кг)', force: '2 375 або 4 226 Н', speed: '850 або 330 мм/с', price: 'від $3 185,58' },
    metricConditions: 'Конкретні Quick Ship конфігурації; сила та швидкість залежать від lead. Ціна станом на останню перевірку.',
    sourceIds: ['src-tolomatic-rsa'],
  },
];

export const researchDevelopments: ResearchDevelopment[] = [
  {
    id: 'research-mit-cheetah',
    name: 'MIT Cheetah proprioceptive actuator',
    organization: 'MIT Biomimetic Robotics Lab',
    architectureId: 'qdd',
    relevance: 'Показує системний зв’язок між низьким передатним числом, відбитою інерцією та ударною взаємодією.',
    transferLimit: 'Квадрупед; інші маса, поза, duty cycle і вимоги до двоногої стійкості.',
    sourceIds: ['src-mit-cheetah'],
  },
  {
    id: 'research-stanford-doggo',
    name: 'Stanford Doggo',
    organization: 'Stanford Student Robotics',
    architectureId: 'qdd',
    relevance: 'Відкрита QDD-платформа демонструє доступність архітектури для динамічного прототипування.',
    transferLimit: 'Малий робот; характеристики не масштабуються лінійно до повнорозмірного гуманоїда.',
    sourceIds: ['src-stanford-doggo'],
  },
  {
    id: 'research-open-actuators',
    name: '3D-printed open-source QDD actuators',
    organization: 'Research prototype / arXiv',
    architectureId: 'qdd',
    relevance: 'Досліджує дешевші, модульні, application-specific приводи з друкованими корпусами.',
    transferLimit: 'Цільова маса робота 8–15 кг; полімерні деталі та лабораторний ресурс не дорівнюють серійному гуманоїду.',
    sourceIds: ['src-open-actuators'],
  },
  {
    id: 'research-prs-knee',
    name: 'PRS-based series-elastic knee actuator',
    organization: 'Politecnico di Milano',
    architectureId: 'linear-linkage',
    relevance: 'Досліджує керування пружним лінійним колінним вузлом і passivity для взаємодії з людиною.',
    transferLimit: 'Екзоскелет; допоміжний режим і безпека людини не відповідають навантаженню автономного гуманоїда.',
    sourceIds: ['src-prs-knee'],
  },
  {
    id: 'research-parallel-humanoid',
    name: 'Kinematic actuation models for a four-bar humanoid knee',
    organization: 'Research preprint',
    architectureId: 'linear-linkage',
    relevance: 'Безпосередньо моделює нелінійне перетворення для чотириланкового коліна гуманоїда.',
    transferLimit: 'Препринт і модель керування не є доказом ресурсу, маси чи серійної виробності конкретного механізму.',
    sourceIds: ['src-humanoid-parallel'],
  },
];

export const materialDependencies: MaterialDependency[] = [
  {
    id: 'material-motor-stack',
    name: 'Електромагнітний пакет двигуна',
    role: 'Мідні обмотки, електротехнічна сталь і постійні магніти визначають момент, втрати та тепловий режим.',
    processes: ['Штампування/лазерне різання ламелей', 'Намотування', 'Балансування ротора', 'Просочення та термоінтерфейс'],
    risk: 'Матеріальний склад конкретних комерційних приводів часто не розкритий; не приписуємо їм марки магнітів або сплавів.',
    architectureIds: ['high-ratio-rotary', 'qdd', 'linear-linkage'],
    sourceIds: [],
  },
  {
    id: 'material-reducer',
    name: 'Зубчаста передача й flexspline',
    role: 'Високоміцні сталі, термообробка, шліфування та контроль профілю несуть циклічний контакт.',
    processes: ['Термообробка', 'Прецизійне зубошліфування', 'Контроль геометрії', 'Мастило й герметизація'],
    risk: 'Реальний ресурс визначається спектром навантаження, ударом, мастилом і температурою; каталожного peak torque недостатньо.',
    architectureIds: ['high-ratio-rotary', 'qdd'],
    sourceIds: ['src-harmonic-fha-mini', 'src-mab-actuators'],
  },
  {
    id: 'material-screw',
    name: 'Гвинт, ролики/кульки та гайка',
    role: 'Передають осьову силу; поверхнева твердість, точність кроку й контактна втома критичні.',
    processes: ['Прецизійне шліфування', 'Термообробка', 'Підбір preload', 'Чисте складання й мастило'],
    risk: 'Необхідно перевірити buckling, бічну силу, забруднення та мастильний інтервал у геометрії ноги.',
    architectureIds: ['linear-linkage'],
    sourceIds: ['src-ewellix-casm', 'src-tolomatic-rsa'],
  },
  {
    id: 'material-housing',
    name: 'Корпус, важелі та опори',
    role: 'Тримають вирівнювання підшипників і передають удар від стопи до привода.',
    processes: ['CNC-фрезерування', 'Кування або лиття за масштабування', 'Анодування/покриття', 'Контроль співвісності'],
    risk: 'Зменшення маси корпусу без FEA, fatigue та tolerance stack може погіршити ресурс сильніше, ніж дає виграш маси.',
    architectureIds: ['high-ratio-rotary', 'qdd', 'linear-linkage'],
    sourceIds: [],
  },
];

export const kneeProblems: KneeProblem[] = [
  {
    id: 'problem-thermal',
    name: 'Теплова сталість',
    description: 'Коліно поєднує динамічні піки з утриманням пози. Peak torque без часу, температури й охолодження не визначає придатність.',
    affectedArchitectureIds: ['high-ratio-rotary', 'qdd', 'linear-linkage'],
    designQuestion: 'Який RMS-момент/сила у репрезентативному циклі і де проходить тепловий шлях?',
    claimIds: ['claim-maxon-conditions'],
  },
  {
    id: 'problem-impact',
    name: 'Удар і відбита інерція',
    description: 'Контакт стопи та падіння створюють імпульсне навантаження; редуктор, гвинт, датчик і корпус бачать різні піки.',
    affectedArchitectureIds: ['high-ratio-rotary', 'qdd', 'linear-linkage'],
    designQuestion: 'Який load spectrum, допустимий backlash після удару та стратегія механічного захисту?',
    claimIds: ['claim-qdd-backdrive'],
  },
  {
    id: 'problem-comparability',
    name: 'Непорівнювані datasheet',
    description: 'Номінальний, тривалий, піковий і максимальний момент часто мають різні умови; speed може бути no-load.',
    affectedArchitectureIds: ['high-ratio-rotary', 'qdd', 'linear-linkage'],
    designQuestion: 'Чи однакові напруга, температура, охолодження, duty cycle і робоча точка?',
    claimIds: ['claim-linear-speed-force', 'claim-maxon-conditions'],
  },
  {
    id: 'problem-kinematics',
    name: 'Кінематика важеля',
    description: 'Лінійний привод змінює механічний виграш із кутом коліна; локально можливі високі сили й погана керованість.',
    affectedArchitectureIds: ['linear-linkage'],
    designQuestion: 'Як змінюються Jacobian, запас до сингулярності та сила гвинта в усьому ROM?',
    claimIds: ['claim-linkage-nonlinear'],
  },
];

export const massReductionPaths: MassReductionPath[] = [
  {
    id: 'mass-ratio-duty-cycle',
    title: 'Підібрати передатне число під реальний duty cycle',
    mechanism: 'Зменшити зайвий запас двигуна/редуктора через спільну оптимізацію RMS-моменту, швидкості та тепла, а не через один peak torque.',
    tradeoffs: ['Менший запас до перегріву', 'Вища чутливість до зміни сценарію', 'Потрібна валідація ходи, присідання, підйому і падіння'],
    dependencies: ['Дані циклу навантаження', 'Теплова модель', 'Карта motor–gearbox efficiency'],
    status: 'hypothesis',
    sourceIds: ['src-mit-cheetah', 'src-maxon-hej70-datasheet'],
  },
  {
    id: 'mass-proximal-placement',
    title: 'Перенести привод ближче до стегна',
    mechanism: 'Лінійний або віддалений привод зменшує дистальну інерцію ноги, навіть якщо загальна маса вузла не зменшується.',
    tradeoffs: ['Додаються тяги, шарніри та нелінійність', 'Можливі бічні навантаження', 'Зростає складність керування й складання'],
    dependencies: ['Оптимізація чотириланкового механізму', 'Модель Jacobian', 'Контроль допусків'],
    status: 'research-result',
    sourceIds: ['src-humanoid-parallel'],
  },
  {
    id: 'mass-qdd',
    title: 'Перейти до QDD там, де дозволяє тепло',
    mechanism: 'Відмовитися від важкого високоредукторного вузла на користь великого двигуна та малої передачі, одночасно знизивши відбиту інерцію.',
    tradeoffs: ['Більший діаметр двигуна', 'Вищі фазні струми', 'Гірше статичне утримання без енергії', 'Не гарантований виграш загальної маси'],
    dependencies: ['Силова електроніка', 'Батарея та кабелі', 'Тепловий шлях', 'Impedance control'],
    status: 'research-result',
    sourceIds: ['src-mit-cheetah', 'src-stanford-doggo'],
  },
  {
    id: 'mass-structural-integration',
    title: 'Інтегрувати корпус і несучу структуру',
    mechanism: 'Прибрати дубльовані фланці та кріплення, зробивши корпус привода частиною силової структури ноги.',
    tradeoffs: ['Складніший сервіс', 'Дорожчі допуски', 'Вищий ризик каскадної відмови', 'Потрібна fatigue-валідація'],
    dependencies: ['FEA', 'Tolerance stack', 'Доступ до підшипників і кабелів', 'План ремонту'],
    status: 'hypothesis',
    sourceIds: [],
  },
];

export const kneeRelationships: KneeRelationship[] = [
  { id: 'rel-high-reducer', fromId: 'high-ratio-rotary', toId: 'material-reducer', type: 'requires-material', status: 'confirmed', conditions: 'Для strain-wave/gearbox реалізації.', sourceIds: ['src-harmonic-fha-mini'] },
  { id: 'rel-qdd-impact', fromId: 'qdd', toId: 'problem-impact', type: 'addresses-problem', status: 'research-result', conditions: 'За низького передатного числа й відповідної моторної інерції.', sourceIds: ['src-mit-cheetah'] },
  { id: 'rel-linear-screw', fromId: 'linear-linkage', toId: 'material-screw', type: 'requires-material', status: 'confirmed', conditions: 'Для ball/roller screw реалізації.', sourceIds: ['src-ewellix-casm', 'src-tolomatic-rsa'] },
  { id: 'rel-linear-high', fromId: 'linear-linkage', toId: 'high-ratio-rotary', type: 'conditional-alternative', status: 'hypothesis', conditions: 'Лише після повної перевірки моменту, швидкості, ROM, габаритів, керування та ресурсу.', sourceIds: ['src-humanoid-parallel'] },
  { id: 'rel-qdd-high', fromId: 'qdd', toId: 'high-ratio-rotary', type: 'conditional-alternative', status: 'hypothesis', conditions: 'Якщо двигун, електроніка й охолодження закривають RMS/peak навантаження.', sourceIds: ['src-mit-cheetah'] },
  { id: 'rel-mab-map', fromId: 'company-mab', toId: 'product-mab-map', type: 'produces', status: 'manufacturer-claim', conditions: 'Виробництво типу компонента; не підтверджує поставку OEM.', sourceIds: ['src-mab-map10030'] },
  { id: 'rel-maxon-hej', fromId: 'company-maxon', toId: 'product-maxon-hej90', type: 'produces', status: 'manufacturer-claim', conditions: 'Каталожний продукт; конкретний humanoid customer не заявлений у цьому джерелі.', sourceIds: ['src-maxon-hej-release'] },
  { id: 'rel-mit-qdd', fromId: 'org-mit', toId: 'qdd', type: 'researches', status: 'research-result', conditions: 'Квадрупедна платформа.', sourceIds: ['src-mit-cheetah'] },
];

export const kneeEntityIds = new Set([
  ...kneeArchitectures.map((item) => item.id),
  ...commercialSolutions.map((item) => item.id),
  ...researchDevelopments.map((item) => item.id),
  ...materialDependencies.map((item) => item.id),
  ...kneeProblems.map((item) => item.id),
  'company-mab',
  'company-maxon',
  'org-mit',
]);

