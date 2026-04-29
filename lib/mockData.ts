export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export type Difficulty = "Легка" | "Середня" | "Висока";

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  category: string;
  price: number;
  rating: number;
  players: string;
  minPlayers: number;
  maxPlayers: number;
  playTime: string;
  age: string;
  difficulty: Difficulty;
  theme: string;
  image: string;
  gallery: string[];
  shortDescription: string;
  description: string;
  featured: boolean;
  supplements: string[];
  accessories: string[];
  publisher: string;
  language: string;
  textInGame: string;
  inBoxDetailed: string[];
  sku: string;
  barcode: string;
  youtubeEmbedUrl: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

const cover = (accent: string, secondary: string, label: string) => {
  const svg = `
    <svg width="900" height="1200" viewBox="0 0 900 1200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="900" height="1200" rx="72" fill="#111111"/>
      <rect x="52" y="52" width="796" height="1096" rx="48" fill="${accent}"/>
      <circle cx="690" cy="242" r="160" fill="${secondary}" opacity="0.9"/>
      <path d="M118 780C244 612 360 646 486 486C612 326 720 392 804 260V1110H118V780Z" fill="#111111" opacity="0.78"/>
      <path d="M130 176H540" stroke="#fff7ed" stroke-width="18" stroke-linecap="round" opacity="0.85"/>
      <path d="M130 234H420" stroke="#fff7ed" stroke-width="12" stroke-linecap="round" opacity="0.55"/>
      <g opacity="0.9">
        <rect x="176" y="858" width="116" height="116" rx="28" fill="#fff7ed"/>
        <rect x="344" y="858" width="116" height="116" rx="28" fill="#fff7ed"/>
        <rect x="512" y="858" width="116" height="116" rx="28" fill="#fff7ed"/>
      </g>
      <text x="122" y="1068" fill="#fff7ed" font-family="Arial, sans-serif" font-size="62" font-weight="800">${label}</text>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const categories: Category[] = [
  {
    id: "strategy",
    name: "Стратегічні",
    description: "Ігри з довгостроковим плануванням, розвитком і гострою конкуренцією.",
    icon: "Crown",
  },
  {
    id: "family",
    name: "Сімейні",
    description: "Зрозумілі правила, яскравий стіл і комфортна партія для різного віку.",
    icon: "Users",
  },
  {
    id: "adventure",
    name: "Пригодницькі",
    description: "Кампанії, дослідження, історії та рішення з наслідками.",
    icon: "Compass",
  },
  {
    id: "party",
    name: "Паті-ігри",
    description: "Швидкі соціальні ігри для великих компаній і гучних вечорів.",
    icon: "Sparkles",
  },
];

export const products: Product[] = [
  {
    id: "p-001",
    slug: "carcassonne",
    name: "Каркассон",
    categoryId: "family",
    category: "Сімейні",
    price: 1490,
    rating: 4.9,
    players: "2-5",
    minPlayers: 2,
    maxPlayers: 5,
    playTime: "35-45 хв",
    age: "7+",
    difficulty: "Легка",
    theme: "Середньовіччя",
    image: cover("#315f42", "#e7b85b", "КАРКАССОН"),
    gallery: [
      cover("#315f42", "#e7b85b", "КАРКАССОН"),
      cover("#6b4f2a", "#f2d16b", "МІПЛИ"),
      cover("#1f5f66", "#d9a441", "ЗЕМЛІ"),
    ],
    shortDescription: "Класична сімейна стратегія про міста, дороги, монастирі та міплів.",
    description:
      "«Каркассон» — одна з найвідоміших настільних ігор у світі. Гравці по черзі викладають тайли місцевості, розширюють середньовічний ландшафт і розміщують міплів, щоб отримувати очки за завершені міста, дороги, монастирі та поля. Партія швидко пояснюється, але щоразу створює нову карту й нові тактичні рішення.",
    featured: true,
    supplements: ["Річка", "Таверни та собори", "Купці та будівельники"],
    accessories: ["Протектори 45x68 мм", "Органайзер для тайлів", "Мішечок для тайлів"],
    publisher: "Feelindigo",
    language: "Українська",
    textInGame: "Немає тексту на компонентах",
    inBoxDetailed: [
      "72 тайли місцевості",
      "40 дерев'яних міплів",
      "1 трек підрахунку очок",
      "Правила українською мовою",
      "Довідник з підрахунку очок",
    ],
    sku: "BG-CAR-UA-001",
    barcode: "4820220560014",
    youtubeEmbedUrl: "https://www.youtube.com/embed/zI6rCk6bWLA",
  },
  {
    id: "p-002",
    slug: "catan",
    name: "Катан",
    categoryId: "strategy",
    category: "Стратегічні",
    price: 1990,
    rating: 4.8,
    players: "3-4",
    minPlayers: 3,
    maxPlayers: 4,
    playTime: "60-90 хв",
    age: "10+",
    difficulty: "Середня",
    theme: "Колонізація острова",
    image: cover("#8a4b20", "#f0b45f", "КАТАН"),
    gallery: [
      cover("#8a4b20", "#f0b45f", "КАТАН"),
      cover("#255f47", "#e6c35c", "РЕСУРСИ"),
      cover("#1f4f6f", "#d98f45", "ОСТРІВ"),
    ],
    shortDescription: "Легендарна економічна гра про ресурси, торгівлю та розвиток поселень.",
    description:
      "У «Катані» гравці заселяють острів, будують дороги, поселення та міста, збирають ресурси й активно торгують одне з одним. Гра поєднує прості правила, переговори за столом і стратегічне планування, тому чудово підходить як для новачків, так і для досвідчених гравців.",
    featured: true,
    supplements: ["Мореплавці", "Міста та лицарі", "Купці та варвари"],
    accessories: ["Протектори 56x87 мм", "Органайзер ресурсів", "Дайс-трей"],
    publisher: "Geekach",
    language: "Українська",
    textInGame: "Є текст на картах розвитку",
    inBoxDetailed: [
      "19 гексів місцевості",
      "95 карт ресурсів",
      "25 карт розвитку",
      "96 фігурок доріг, поселень і міст",
      "18 жетонів чисел",
      "2 кубики",
      "Правила та альманах українською",
    ],
    sku: "BG-CATAN-UA-002",
    barcode: "4820220560021",
    youtubeEmbedUrl: "https://www.youtube.com/embed/8Yj0Y3GKE40",
  },
  {
    id: "p-003",
    slug: "ticket-to-ride-europe",
    name: "Квиток на потяг: Європа",
    categoryId: "family",
    category: "Сімейні",
    price: 1890,
    rating: 4.7,
    players: "2-5",
    minPlayers: 2,
    maxPlayers: 5,
    playTime: "45-75 хв",
    age: "8+",
    difficulty: "Легка",
    theme: "Залізниці",
    image: cover("#1f4f5f", "#f0b429", "ПОТЯГ"),
    gallery: [
      cover("#1f4f5f", "#f0b429", "ПОТЯГ"),
      cover("#334155", "#fbbf24", "МАРШРУТИ"),
      cover("#0f766e", "#fef3c7", "ЄВРОПА"),
    ],
    shortDescription: "Затишна маршрутна стратегія про подорожі Європою на потягах.",
    description:
      "Гравці збирають комплекти карт вагонів, займають маршрути між містами Європи та виконують квитки призначення. Версія «Європа» додає тунелі, пороми й вокзали, що робить партії різноманітними, але зберігає дуже дружній темп.",
    featured: true,
    supplements: ["Європа 1912", "Велика Британія", "Північні країни"],
    accessories: ["Протектори 56x87 мм", "Пластикові контейнери для вагонів"],
    publisher: "Days of Wonder / локалізація українською",
    language: "Українська",
    textInGame: "Є текст на картах маршрутів",
    inBoxDetailed: [
      "Ігрове поле Європи",
      "240 пластикових вагонів",
      "15 вокзалів",
      "110 карт вагонів",
      "46 карт маршрутів",
      "5 маркерів підрахунку",
      "Правила українською мовою",
    ],
    sku: "BG-TTR-EU-UA-003",
    barcode: "4820220560038",
    youtubeEmbedUrl: "https://www.youtube.com/embed/qHmf1bau9xQ",
  },
  {
    id: "p-004",
    slug: "dixit",
    name: "Діксіт",
    categoryId: "party",
    category: "Паті-ігри",
    price: 1290,
    rating: 4.8,
    players: "3-8",
    minPlayers: 3,
    maxPlayers: 8,
    playTime: "30-45 хв",
    age: "8+",
    difficulty: "Легка",
    theme: "Асоціації",
    image: cover("#5b3b8c", "#f5b7d1", "ДІКСІТ"),
    gallery: [
      cover("#5b3b8c", "#f5b7d1", "ДІКСІТ"),
      cover("#312e81", "#a78bfa", "КАРТИ"),
      cover("#7c2d62", "#f9a8d4", "МРІЇ"),
    ],
    shortDescription: "Поетична гра асоціацій з великими ілюстрованими картами.",
    description:
      "У «Діксіті» один гравець загадує фразу, звук або історію до своєї карти, а інші намагаються підібрати схожі асоціації. Перемагає не найочевидніший натяк, а той, що збалансує загадковість і зрозумілість. Це ідеальна гра для вечірок, родини та творчих компаній.",
    featured: true,
    supplements: ["Одіссея", "Гармонія", "Спогади", "Дзеркала"],
    accessories: ["Протектори 80x120 мм", "Додаткова коробка для карт"],
    publisher: "Libellud / локалізація українською",
    language: "Українська",
    textInGame: "Немає тексту на картах",
    inBoxDetailed: [
      "84 великі ілюстровані карти",
      "Ігрове поле",
      "8 дерев'яних кроликів",
      "Жетони голосування",
      "Правила українською мовою",
    ],
    sku: "BG-DIX-UA-004",
    barcode: "4820220560045",
    youtubeEmbedUrl: "https://www.youtube.com/embed/4m6CRfA3Aq8",
  },
  {
    id: "p-005",
    slug: "wingspan",
    name: "Крила",
    categoryId: "strategy",
    category: "Стратегічні",
    price: 2490,
    rating: 4.9,
    players: "1-5",
    minPlayers: 1,
    maxPlayers: 5,
    playTime: "40-70 хв",
    age: "10+",
    difficulty: "Середня",
    theme: "Природа",
    image: cover("#276749", "#90cdf4", "КРИЛА"),
    gallery: [
      cover("#276749", "#90cdf4", "КРИЛА"),
      cover("#22543d", "#faf089", "ПТАХИ"),
      cover("#2f855a", "#f6ad55", "АРЕАЛИ"),
    ],
    shortDescription: "Елегантний рушій про птахів, ареали, яйця та харчові ланцюжки.",
    description:
      "«Крила» пропонують розвивати власний заповідник, розігрувати карти птахів у різні ареали й комбінувати їхні здібності. Гра має спокійну атмосферу, чудові ілюстрації та достатньо глибини для прихильників оптимізації.",
    featured: false,
    supplements: ["Європейське доповнення", "Океанійське доповнення", "Азійське доповнення"],
    accessories: ["Протектори 57x87 мм", "Капсули для жетонів їжі", "Преміум годівничка"],
    publisher: "Stonemaier Games / Lord of Boards",
    language: "Українська",
    textInGame: "Багато тексту на картах птахів",
    inBoxDetailed: [
      "170 карт птахів",
      "26 бонусних карт",
      "75 мініатюр яєць",
      "5 планшетів гравців",
      "1 годівничка-кубикова вежа",
      "103 жетони їжі",
      "Правила та додаток українською",
    ],
    sku: "BG-WING-UA-005",
    barcode: "4820220560052",
    youtubeEmbedUrl: "https://www.youtube.com/embed/JQnHn1Nv4Ow",
  },
  {
    id: "p-006",
    slug: "mysterium",
    name: "Містеріум",
    categoryId: "adventure",
    category: "Пригодницькі",
    price: 1590,
    rating: 4.6,
    players: "2-7",
    minPlayers: 2,
    maxPlayers: 7,
    playTime: "40-60 хв",
    age: "10+",
    difficulty: "Середня",
    theme: "Детектив",
    image: cover("#312e81", "#d8b4fe", "МІСТЕРІУМ"),
    gallery: [
      cover("#312e81", "#d8b4fe", "МІСТЕРІУМ"),
      cover("#111827", "#60a5fa", "ПРИВИД"),
      cover("#4c1d95", "#f472b6", "ВИДІННЯ"),
    ],
    shortDescription: "Кооперативний детектив, де привид спілкується через сюрреалістичні видіння.",
    description:
      "Один гравець стає привидом і передає підказки за допомогою ілюстрованих карт, а решта намагається визначити підозрюваного, місце та знаряддя злочину. «Містеріум» створює атмосферний стіл і добре працює з гравцями різного досвіду.",
    featured: false,
    supplements: ["Приховані знаки", "Таємниці маєтку"],
    accessories: ["Протектори 80x120 мм", "Підставки для карт", "Органайзер для колод"],
    publisher: "Libellud / локалізація українською",
    language: "Українська",
    textInGame: "Мінімум тексту на компонентах",
    inBoxDetailed: [
      "84 карти видінь",
      "54 карти екстрасенсів",
      "54 карти привида",
      "6 фішок інтуїції",
      "Ширма привида",
      "Жетони голосування",
      "Правила українською мовою",
    ],
    sku: "BG-MYS-UA-006",
    barcode: "4820220560069",
    youtubeEmbedUrl: "https://www.youtube.com/embed/Bw2Xz9wpRo0",
  },
];

export const initialCartItems: CartItem[] = [
  { product: products[0], quantity: 1 },
  { product: products[1], quantity: 1 },
  { product: products[3], quantity: 2 },
];

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency: "UAH",
    maximumFractionDigits: 0,
  }).format(value);
