// data/mockData.ts
import type { UserRole } from '~/types/auth'

export const heroImage = "/assets/csu-campus.jpg"

export interface DemoCredential {
  id: string
  password: string
  fullName: string
  email: string
  entity?: string
}

export const swatchColors: Record<string, string> = {
  Standard: "#14532d",
  White: "#ffffff",
  Black: "#111827",
  Beige: "#e5dec9",
  Orchid: "#c084fc",
  "Midnight Navy": "#0f172a",
  Navy: "#1e3a8a",
  Blue: "#2563eb",
  "Royal Blue": "#1d4ed8",
  Orange: "#ea580c",
  Gold: "#eab308",
  Vermilion: "#e34234",
  "Emerald Green": "#059669",
  "Forest Green": "#14532d",
  "Olive Green": "#4d7c0f",
  Purple: "#7e22ce",
  "Dark Violet": "#4c1d95",
  "Crimson Red": "#b91c1c",
  Red: "#dc2626",
  Maroon: "#7f1d1d",
  Gray: "#6b7280",
  "Deep Charcoal": "#1f2937",
}

export type Entity = {
  code: string
  name: string
  office?: string
  hours?: string
}

export type MerchYear = 2025 | 2026
export type MerchEvent = "Sangka" | "Dagyaw"

export type Product = {
  id: string
  entity: string
  event: MerchEvent
  year: MerchYear
  name: string
  price: number
  type: "SHIRT" | "POLO" | "HOOD" | "ONE"
  colors: string[]
  sizes: string[]
  description: string
  specs: { material: string; fit: string; print: string; care: string }
  stock: Record<string, number>
  /** backend variant id for each "color|size" */
  variantIds?: Record<string, number>
  category: string
  images?: string[]
  imageByColor?: Record<string, string>
}

export type OrderStatus = "Pending Verification" | "Ready for Pickup" | "Claimed"

export type Refund = {
  status: "Requested" | "Refunded" | "Rejected"
  reason: string
}

export type Order = {
  refund?: Refund
  id: string
  student: string
  studentId: string
  productId: string
  size: string
  color: string
  amount: number
  method: "GCash" | "Maya"
  reference: string
  date: string
  status: OrderStatus
  claimCode?: string
  receipt?: string
}

/* ------------------------------------------------------------------ */
/* ENTITIES & AUTH DEMO DATA                                          */
/* ------------------------------------------------------------------ */

const entityList: Entity[] = [
  { code: 'CCIS', name: 'College of Computing and Information Sciences' },
  { code: 'CEGS', name: 'College of Engineering and Geo-Sciences' },
  { code: 'CHASS', name: 'College of Humanities and Social Sciences' },
  { code: 'CMNS', name: 'College of Mathematics and Natural Sciences' },
  { code: 'CAA', name: 'College of Agriculture and Agri-Industries' },
  { code: 'COFES', name: 'College of Forestry and Environmental Sciences' },
  { code: 'USG', name: 'University Student Government' },
  { code: 'LCO', name: 'Local Campus Organizations' },
  { code: 'CED', name: 'College of Education' },
]

/** Fills in pickup details for organizations that do not list their own. */
export const entities: Entity[] = entityList.map((entity) => ({
  office: `${entity.code} Office`,
  hours: 'Pickup hours to be announced',
  ...entity,
}))

export const collegeOptions = [
  'CCIS — College of Computing and Information Sciences',
  'CEGS — College of Engineering and Geo-Sciences',
  'CHASS — College of Humanities and Social Sciences',
  'CMNS — College of Mathematics and Natural Sciences',
  'CAA — College of Agriculture and Agri-Industries',
  'COFES — College of Forestry and Environmental Sciences',
  'CED — College of Education',
]

export const demoUsers: Record<UserRole, DemoCredential> = {
  student: {
    id: '2023-00123',
    password: 'Password123',
    fullName: 'Juan Dela Cruz',
    email: 'juan.delacruz@carsu.edu.ph',
  },
  officer: {
    id: 'OFC-0001',
    password: 'Password123',
    fullName: 'Maria Santos',
    email: 'maria.santos@carsu.edu.ph',
    entity: 'CCIS',
  },
}

/* ------------------------------------------------------------------ */
/* REAL MERCHANDISE (USG, LCO, CCIS, CAA, CMNS, COFES, CEGS, CHASS, CED) */
/* ------------------------------------------------------------------ */

type MerchItem = {
  name: string
  price: number
  type: Product["type"]
  category: string
  colors: string[]
  sizes: string[]
  event?: MerchEvent
  year?: MerchYear
  limited?: boolean
  imageByColor?: Record<string, string>
  stock?: Record<string, number>
}

const SIZES = ["XS", "S", "M", "L"]
const ONE = ["ONE"]

// Per-entity prices
const USG_2025_PRICE = { lanyard: 100, pin: 50, keychain: 30, tote: 180, shirt: 260 }
const USG_2026_PRICE = { lanyard: 85, pin: 50, keychain: 50, shirt: 280, poster: 60 }
const LCO_2025_PRICE = { lanyard: 100, shirt: 300, jacket: 1300 }
const LCO_2026_PRICE = { lanyard: 100, pin: 40, tote: 180, shirt: 350 }
const CEGS_2025_PRICE = { lanyard: 89, shirt: 350 }
const CEGS_2026_PRICE = { shirt: 350 }
const COFES_2025_PRICE = { lanyard: 100, shirt: 350 }
const COFES_2026_PRICE = { lanyard: 120, shirt: 350 }
const CMNS_2025_PRICE = { lanyard: 120, pin: 50, shirt: 350 }
const CMNS_2026_PRICE = { lanyard: 100, shirt: 300 }
const CHASS_2025_PRICE = { lanyard: 100, shirt: 350 }
const CHASS_2026_PRICE = { tote: 150, shirt1: 350, shirt2: 280 }
const CCIS_2025_PRICE = { lanyard: 100, pin: 45, shirt: 350 }
const CCIS_2026_PRICE = { shirt: 350 }
const CED_2025_PRICE = { shirt: 350 }
const CED_2026_PRICE = { shirt: 350 }

const lanyard = (name: string, price: number, colors: string[], limited = false): MerchItem =>
  ({ name, price, type: "ONE", category: "LANYARD", colors, sizes: ONE, limited })
const pin = (name: string, price: number, colors: string[], limited = false): MerchItem =>
  ({ name, price, type: "ONE", category: "PIN", colors, sizes: ONE, limited })
const keychain = (name: string, price: number, colors: string[]): MerchItem =>
  ({ name, price, type: "ONE", category: "KEYCHAIN", colors, sizes: ONE })
const tote = (name: string, price: number, colors: string[]): MerchItem =>
  ({ name, price, type: "ONE", category: "TOTE", colors, sizes: ONE })
const poster = (name: string, price: number, colors: string[]): MerchItem =>
  ({ name, price, type: "ONE", category: "POSTER", colors, sizes: ONE })
const shirt = (name: string, price: number, colors: string[]): MerchItem =>
  ({ name, price, type: "SHIRT", category: "SHIRT", colors, sizes: SIZES })
const jacket = (name: string, price: number, colors: string[]): MerchItem =>
  ({ name, price, type: "HOOD", category: "JACKET", colors, sizes: SIZES })

const merch: Record<string, { event?: MerchEvent; items: MerchItem[] }> = {
  USG: {
    event: "Sangka",
    items: [
      {
        ...shirt("USG Sangka 2025 T-Shirt", USG_2025_PRICE.shirt, ["White", "Beige", "Orchid", "Midnight Navy", "Black"]),
        year: 2025,
        stock: {
          "White|XS": 5, "White|S": 10, "White|M": 15, "White|L": 20,
          "Beige|XS": 20, "Beige|S": 25, "Beige|M": 30, "Beige|L": 35,
          "Orchid|XS": 35, "Orchid|S": 30, "Orchid|M": 25, "Orchid|L": 20,
          "Midnight Navy|XS": 20, "Midnight Navy|S": 15, "Midnight Navy|M": 10, "Midnight Navy|L": 5,
          "Black|XS": 10, "Black|S": 20, "Black|M": 30, "Black|L": 15,
        },
        imageByColor: {
          White: "/assets/usg/sangka/2025/T-Shirt1.jpg",
          Beige: "/assets/usg/sangka/2025/T-Shirt2.png",
          Orchid: "/assets/usg/sangka/2025/T-Shirt3.jpg",
          "Midnight Navy": "/assets/usg/sangka/2025/T-Shirt4.jpg",
          Black: "/assets/usg/sangka/2025/T-Shirt5.jpg",
        },
      },
      { ...lanyard("USG Lanyard", USG_2025_PRICE.lanyard, ["Standard"]), year: 2025 },
      {
        ...keychain("USG Keychain", USG_2025_PRICE.keychain, [
          "Black", "Blue", "Orange", "Gold", "Vermilion",
          "Emerald Green", "Purple", "Crimson Red",
        ]),
        year: 2025,
        stock: {
          "Black|ONE": 23,
          "Blue|ONE": 10,
          "Orange|ONE": 17,
          "Gold|ONE": 25,
          "Vermilion|ONE": 19,
          "Emerald Green|ONE": 21,
          "Purple|ONE": 15,
          "Crimson Red|ONE": 13,
        },
        imageByColor: {
          Black: "/assets/usg/sangka/2025/keychain1.jpg",
          Blue: "/assets/usg/sangka/2025/keychain2.jpg",
          Orange: "/assets/usg/sangka/2025/keychain3.jpg",
          Gold: "/assets/usg/sangka/2025/keychain4.jpg",
          Vermilion: "/assets/usg/sangka/2025/keychain5.jpg",
          "Emerald Green": "/assets/usg/sangka/2025/keychain6.jpg",
          Purple: "/assets/usg/sangka/2025/keychain7.jpg",
          "Crimson Red": "/assets/usg/sangka/2025/keychain8.jpg",
        },
      },
      {
        ...tote("USG Tote Bag", USG_2025_PRICE.tote, ["Design 1 (Hashira)", "Design 2 (Squad)"]),
        year: 2025,
        stock: {
          "Design 1 (Hashira)|ONE": 45,
          "Design 2 (Squad)|ONE": 40,
        },
        imageByColor: {
          "Design 1 (Hashira)": "/assets/usg/sangka/2025/totebag1.jpg",
          "Design 2 (Squad)": "/assets/usg/sangka/2025/totebag2.jpg",
        },
      },
      {
        ...pin("USG Button Pin", USG_2025_PRICE.pin, [
          "Sangka 2025", "Tengen", "Inosuke", "Squad Eyes", "Group", "Giyu (Pose 1)", "Muichiro",
          "Sanemi", "Shinobu", "Tanjiro", "Zenitsu", "Obanai", "Gyomei", "Giyu (Pose 2)", "Rengoku",
        ]),
        year: 2025,
        stock: {
          "Sangka 2025|ONE": 30,
          "Tengen|ONE": 30,
          "Inosuke|ONE": 30,
          "Squad Eyes|ONE": 30,
          "Group|ONE": 30,
          "Giyu (Pose 1)|ONE": 30,
          "Muichiro|ONE": 30,
          "Sanemi|ONE": 30,
          "Shinobu|ONE": 30,
          "Tanjiro|ONE": 30,
          "Zenitsu|ONE": 30,
          "Obanai|ONE": 30,
          "Gyomei|ONE": 30,
          "Giyu (Pose 2)|ONE": 30,
          "Rengoku|ONE": 30,
        },
      },
      {
        ...lanyard("USG Sangka 2026 Lanyard", USG_2026_PRICE.lanyard, ["Standard"]),
        year: 2026,
        stock: { "Standard|ONE": 40 },
      },
      {
        ...keychain("USG Sangka 2026 Keychain", USG_2026_PRICE.keychain, [
          "Captain Barbell", "Gagamboy", "Krystala", "Volta", "Lastikman",
          "Zsazsa Zaturnah", "Darna", "Sangka 2026",
        ]),
        year: 2026,
        stock: {
          "Captain Barbell|ONE": 30,
          "Gagamboy|ONE": 25,
          "Krystala|ONE": 30,
          "Volta|ONE": 35,
          "Lastikman|ONE": 30,
          "Zsazsa Zaturnah|ONE": 15,
          "Darna|ONE": 35,
          "Sangka 2026|ONE": 30,
        },
      },
      {
        ...pin("USG Sangka 2026 Button Pin", USG_2026_PRICE.pin, [
          "The Defenders / Superheroes", "The Sovereign / Gold Shield",
          "Face-Off / Versus Edition", "Sangka 2026 Official",
        ]),
        year: 2026,
        stock: {
          "The Defenders / Superheroes|ONE": 25,
          "The Sovereign / Gold Shield|ONE": 30,
          "Face-Off / Versus Edition|ONE": 35,
          "Sangka 2026 Official|ONE": 40,
        },
      },
      {
        ...shirt("USG Sangka 2026 T-Shirt #1", USG_2026_PRICE.shirt, ["Black", "White"]),
        year: 2026,
        stock: {
          "Black|XS": 5, "Black|S": 10, "Black|M": 15, "Black|L": 20,
          "White|XS": 10, "White|S": 20, "White|M": 30, "White|L": 15,
        },
        imageByColor: {
          Black: "/assets/usg/sangka/2026/T-Shirt1.1.jpg",
          White: "/assets/usg/sangka/2026/T-Shirt1.2.jpg",
        },
      },
      {
        ...shirt("USG Sangka 2026 T-Shirt #2", USG_2026_PRICE.shirt, ["Blue", "Red"]),
        year: 2026,
        stock: {
          "Blue|XS": 5, "Blue|S": 10, "Blue|M": 15, "Blue|L": 20,
          "Red|XS": 10, "Red|S": 20, "Red|M": 30, "Red|L": 15,
        },
        imageByColor: {
          Blue: "/assets/usg/sangka/2026/T-Shirt2.1.png",
          Red: "/assets/usg/sangka/2026/T-Shirt2.2.jpg",
        },
      },
      {
        ...shirt("USG Sangka 2026 T-Shirt #3", USG_2026_PRICE.shirt, ["Black", "White"]),
        year: 2026,
        stock: {
          "Black|XS": 10, "Black|S": 20, "Black|M": 30, "Black|L": 15,
          "White|XS": 5, "White|S": 10, "White|M": 15, "White|L": 20,
        },
        imageByColor: {
          Black: "/assets/usg/sangka/2026/T-Shirt3.1.jpg",
          White: "/assets/usg/sangka/2026/T-Shirt3.2.jpg",
        },
      },
      {
        ...poster("USG Sangka 2026 Poster", USG_2026_PRICE.poster, [
          "Design 1", "Design 2", "Design 3", "Design 4", "Design 5", "Design 6",
        ]),
        year: 2026,
        stock: {
          "Design 1|ONE": 25,
          "Design 2|ONE": 25,
          "Design 3|ONE": 25,
          "Design 4|ONE": 25,
          "Design 5|ONE": 25,
          "Design 6|ONE": 25,
        },
        imageByColor: {
          "Design 1": "/assets/usg/sangka/2026/poster1.jpg",
          "Design 2": "/assets/usg/sangka/2026/poster2.jpg",
          "Design 3": "/assets/usg/sangka/2026/poster3.jpg",
          "Design 4": "/assets/usg/sangka/2026/poster4.jpg",
          "Design 5": "/assets/usg/sangka/2026/poster5.jpg",
          "Design 6": "/assets/usg/sangka/2026/poster6.jpg",
        },
      },
    ],
  },
  LCO: {
    event: "Dagyaw",
    items: [
      {
        ...lanyard("LCO Lanyard", LCO_2025_PRICE.lanyard, ["Standard"]),
        year: 2025,
        stock: { "Standard|ONE": 35 },
      },
      {
        ...shirt("LCO T-Shirt", LCO_2025_PRICE.shirt, ["ALEGRIA", "CORTIO", "CRYSTAL", "KA", "KOOZA", "KURIOZ", "OVO", "VAREKAI"]),
        year: 2025,
        stock: {
          "ALEGRIA|XS": 10, "ALEGRIA|S": 20, "ALEGRIA|M": 30, "ALEGRIA|L": 15,
          "CORTIO|XS": 10, "CORTIO|S": 20, "CORTIO|M": 30, "CORTIO|L": 15,
          "CRYSTAL|XS": 10, "CRYSTAL|S": 20, "CRYSTAL|M": 30, "CRYSTAL|L": 15,
          "KA|XS": 10, "KA|S": 20, "KA|M": 30, "KA|L": 15,
          "KOOZA|XS": 10, "KOOZA|S": 20, "KOOZA|M": 30, "KOOZA|L": 15,
          "KURIOZ|XS": 10, "KURIOZ|S": 20, "KURIOZ|M": 30, "KURIOZ|L": 15,
          "OVO|XS": 10, "OVO|S": 20, "OVO|M": 30, "OVO|L": 15,
          "VAREKAI|XS": 10, "VAREKAI|S": 20, "VAREKAI|M": 30, "VAREKAI|L": 15,
        },
        imageByColor: {
          ALEGRIA: "/assets/lco/dagyaw/2025/T-Shirt1.jpg",
          CORTIO: "/assets/lco/dagyaw/2025/T-Shirt2.jpg",
          CRYSTAL: "/assets/lco/dagyaw/2025/T-Shirt3.jpg",
          KA: "/assets/lco/dagyaw/2025/T-Shirt4.jpg",
          KOOZA: "/assets/lco/dagyaw/2025/T-Shirt5.jpg",
          KURIOZ: "/assets/lco/dagyaw/2025/T-Shirt6.jpg",
          OVO: "/assets/lco/dagyaw/2025/T-Shirt7.jpg",
          VAREKAI: "/assets/lco/dagyaw/2025/T-Shirt8.jpg",
          White: "/assets/lco/dagyaw/2025/T-Shirt2.jpg",
        },
      },
      {
        ...jacket("LCO Jacket", LCO_2025_PRICE.jacket, ["Black", "White"]),
        year: 2025,
        stock: {
          "Black|XS": 10, "Black|S": 20, "Black|M": 30, "Black|L": 15,
          "White|XS": 5, "White|S": 10, "White|M": 15, "White|L": 20,
        },
        imageByColor: {
          Black: "/assets/lco/dagyaw/2025/jacket1.jpg",
          White: "/assets/lco/dagyaw/2025/jacket2.jpg",
        },
      },
      {
        ...lanyard("LCO Lanyard", LCO_2026_PRICE.lanyard, ["Standard"]),
        year: 2026,
        stock: { "Standard|ONE": 35 },
      },
      {
        ...pin("LCO Button-Pin", LCO_2026_PRICE.pin, ["Dagyaw Brushstroke", "I need A Little Art"]),
        year: 2026,
        stock: {
          "Dagyaw Brushstroke|ONE": 25,
          "I need A Little Art|ONE": 30,
        },
        imageByColor: {
          "Dagyaw Brushstroke": "/assets/lco/dagyaw/2026/button-pin1.jpg",
          "I need A Little Art": "/assets/lco/dagyaw/2026/button-pin2.jpg",
        },
      },
      {
        ...tote("LCO Tote Bag", LCO_2026_PRICE.tote, ["Standard"]),
        year: 2026,
        stock: { "Standard|ONE": 30 },
      },
      {
        ...shirt("LCO T-Shirt", LCO_2026_PRICE.shirt, ["Black", "White"]),
        year: 2026,
        stock: {
          "Black|XS": 10, "Black|S": 20, "Black|M": 30, "Black|L": 15,
          "White|XS": 5, "White|S": 10, "White|M": 15, "White|L": 20,
        },
        imageByColor: {
          Black: "/assets/lco/dagyaw/2026/T-Shirt1.png",
          White: "/assets/lco/dagyaw/2026/T-Shirt2.png",
        },
      },
    ],
  },
  CCIS: {
    event: "Sangka",
    items: [
      {
        ...lanyard("CCIS Lanyard", CCIS_2025_PRICE.lanyard, ["Standard"]),
        year: 2025,
        stock: { "Standard|ONE": 30 },
      },
      {
        ...pin("CCIS Button Pin", CCIS_2025_PRICE.pin, ["Standard"]),
        year: 2025,
        stock: { "Standard|ONE": 40 },
      },
      {
        ...shirt("CCIS T-Shirt", CCIS_2025_PRICE.shirt, ["White", "Black"]),
        year: 2025,
        stock: {
          "White|XS": 5, "White|S": 10, "White|M": 15, "White|L": 20,
          "Black|XS": 10, "Black|S": 20, "Black|M": 30, "Black|L": 15,
        },
        imageByColor: {
          White: "/assets/ccis/sangka/2025/T-Shirt1.png",
          Black: "/assets/ccis/sangka/2025/T-Shirt2.jpg",
        },
      },
      {
        ...shirt("CCIS T-Shirt", CCIS_2026_PRICE.shirt, ["White", "Black"]),
        year: 2026,
        stock: {
          "White|XS": 5, "White|S": 10, "White|M": 15, "White|L": 20,
          "Black|XS": 10, "Black|S": 20, "Black|M": 30, "Black|L": 15,
        },
        imageByColor: {
          White: "/assets/ccis/sangka/2026/T-Shirt1.png",
          Black: "/assets/ccis/sangka/2026/T-Shirt2.png",
        },
      },
    ],
  },
  CAA: { event: "Sangka", items: [] },
  CMNS: {
    event: "Sangka",
    items: [
      {
        ...lanyard("CMNS Lanyard", CMNS_2025_PRICE.lanyard, ["Design 1(Black)", "Design 2(White)"]),
        year: 2025,
        imageByColor: {
          "Design 1(Black)": "/assets/cmns/sangka/2025/lanyard1.jpg",
          "Design 2(White)": "/assets/cmns/sangka/2025/lanyard2.jpg",
        },
      },
      {
        ...pin("CMNS Button Pin", CMNS_2025_PRICE.pin, [
          "Battle", "Hair Down", "Uniform", "Crow",
          "Demon Slayer Logo", "Chibi Tengen",
        ]),
        year: 2025,
        stock: {
          "Battle|ONE": 35,
          "Hair Down|ONE": 35,
          "Uniform|ONE": 35,
          "Crow|ONE": 35,
          "Demon Slayer Logo|ONE": 35,
          "Chibi Tengen|ONE": 35,
        },
        imageByColor: {
          Battle: "/assets/cmns/sangka/2025/button-pin1.png",
          "Hair Down": "/assets/cmns/sangka/2025/button-pin2.png",
          Uniform: "/assets/cmns/sangka/2025/button-pin3.jpg",
          Crow: "/assets/cmns/sangka/2025/button-pin4.jpg",
          "Demon Slayer Logo": "/assets/cmns/sangka/2025/button-pin5.jpg",
          "Chibi Tengen": "/assets/cmns/sangka/2025/button-pin6.jpg",
        },
      },
      {
        ...shirt("CMNS T-Shirt", CMNS_2025_PRICE.shirt, ["Crimson Red"]),
        year: 2025,
        stock: {
          "Crimson Red|XS": 10, "Crimson Red|S": 20, "Crimson Red|M": 30, "Crimson Red|L": 15,
        },
      },
      {
        ...lanyard("CMNS Lanyard", CMNS_2026_PRICE.lanyard, ["Standard"]),
        year: 2026,
        stock: { "Standard|ONE": 40 },
      },
      {
        ...shirt("CMNS T-Shirt", CMNS_2026_PRICE.shirt, ["Black", "Crimson Red", "White"]),
        year: 2026,
        stock: {
          "Black|XS": 5, "Black|S": 10, "Black|M": 15, "Black|L": 20,
          "Crimson Red|XS": 10, "Crimson Red|S": 20, "Crimson Red|M": 30, "Crimson Red|L": 15,
          "White|XS": 10, "White|S": 20, "White|M": 30, "White|L": 15,
        },
        imageByColor: {
          Black: "/assets/cmns/sangka/2026/T-Shirt1.jpg",
          "Crimson Red": "/assets/cmns/sangka/2026/T-Shirt2.jpg",
          White: "/assets/cmns/sangka/2026/T-Shirt3.jpg",
        },
      },
    ],
  },
  CEGS: {
    event: "Sangka",
    items: [
      {
        ...lanyard("CEGS Lanyard", CEGS_2025_PRICE.lanyard, ["Standard"]),
        year: 2025,
        stock: { "Standard|ONE": 20 },
      },
      {
        ...shirt("CEGS T-Shirt", CEGS_2025_PRICE.shirt, ["Olive Green"]),
        year: 2025,
        stock: {
          "Olive Green|XS": 5, "Olive Green|S": 10, "Olive Green|M": 15, "Olive Green|L": 20,
        },
      },
      {
        ...shirt("CEGS T-Shirt", CEGS_2026_PRICE.shirt, ["Maroon"]),
        year: 2026,
        stock: {
          "Maroon|XS": 5, "Maroon|S": 10, "Maroon|M": 15, "Maroon|L": 20,
        },
      },
    ],
  },
  CHASS: {
    event: "Sangka",
    items: [
      {
        ...lanyard("CHASS Lanyard", CHASS_2025_PRICE.lanyard, ["Standard"]),
        year: 2025,
        stock: { "Standard|ONE": 25 },
      },
      {
        ...shirt("CHASS T-Shirt", CHASS_2025_PRICE.shirt, ["Design 1", "Design 2"]),
        year: 2025,
        stock: {
          "Design 1|XS": 5, "Design 1|S": 10, "Design 1|M": 15, "Design 1|L": 20,
          "Design 2|XS": 10, "Design 2|S": 20, "Design 2|M": 30, "Design 2|L": 15,
        },
        imageByColor: {
          "Design 1": "/assets/chass/sangka/2025/T-Shirt1.jpg",
          "Design 2": "/assets/chass/sangka/2025/T-Shirt2.jpg",
        },
      },
      {
        ...tote("CHASS Tote Bag", CHASS_2026_PRICE.tote, ["Standard"]),
        year: 2026,
        stock: { "Standard|ONE": 35 },
      },
      {
        ...shirt("CHASS T-Shirt", CHASS_2026_PRICE.shirt1, ["Dark Violet"]),
        year: 2026,
        stock: {
          "Dark Violet|XS": 5, "Dark Violet|S": 10, "Dark Violet|M": 15, "Dark Violet|L": 20,
        },
      },
      {
        ...shirt("CHASS T-Shirt", CHASS_2026_PRICE.shirt2, ["Design 1", "Design 2"]),
        year: 2026,
        stock: {
          "Design 1|XS": 5, "Design 1|S": 10, "Design 1|M": 15, "Design 1|L": 20,
          "Design 2|XS": 10, "Design 2|S": 20, "Design 2|M": 30, "Design 2|L": 15,
        },
        imageByColor: {
          "Design 1": "/assets/chass/sangka/2026/T-Shirt2.1.png",
          "Design 2": "/assets/chass/sangka/2026/T-Shirt2.2.png",
        },
      },
    ],
  },
  COFES: {
    event: "Sangka",
    items: [
      {
        ...lanyard("COFES Lanyard", COFES_2025_PRICE.lanyard, ["Standard"]),
        year: 2025,
        stock: { "Standard|ONE": 45 },
      },
      {
        ...shirt("COFES T-Shirt", COFES_2025_PRICE.shirt, ["Deep Charcoal"]),
        year: 2025,
        stock: {
          "Deep Charcoal|XS": 10, "Deep Charcoal|S": 20, "Deep Charcoal|M": 30, "Deep Charcoal|L": 15,
        },
      },
      {
        ...lanyard("COFES Lanyard", COFES_2026_PRICE.lanyard, ["Design 1", "Design 2"]),
        year: 2026,
        stock: {
          "Design 1|ONE": 55,
          "Design 2|ONE": 40,
        },
        imageByColor: {
          "Design 1": "/assets/cofes/sangka/2026/lanyard1.jpg",
          "Design 2": "/assets/cofes/sangka/2026/lanyard2.jpg",
        },
      },
      {
        ...shirt("COFES T-Shirt", COFES_2026_PRICE.shirt, ["Black"]),
        year: 2026,
        stock: {
          "Black|XS": 10, "Black|S": 20, "Black|M": 30, "Black|L": 15,
        },
      },
    ],
  },
  CED: {
    event: "Sangka",
    items: [
      {
        ...shirt("CED T-Shirt", CED_2025_PRICE.shirt, ["Royal Blue"]),
        year: 2025,
        stock: {
          "Royal Blue|XS": 10, "Royal Blue|S": 20, "Royal Blue|M": 30, "Royal Blue|L": 15,
        },
      },
      {
        ...shirt("CED T-Shirt", CED_2026_PRICE.shirt, ["Royal Blue"]),
        year: 2026,
        stock: {
          "Royal Blue|XS": 10, "Royal Blue|S": 20, "Royal Blue|M": 30, "Royal Blue|L": 15,
        },
      },
    ],
  },
}

/**
 * Product images, keyed by product id (entity code + position in the lists above).
 * Files live in /public/assets. Products without an entry show built-in artwork.
 */
const merchImages: Record<string, string[]> = {
  // USG 2025
  "USG-1": [
    "/assets/usg/sangka/2025/T-Shirt.jpg",
    "/assets/usg/sangka/2025/T-Shirt1.jpg",
    "/assets/usg/sangka/2025/T-Shirt2.png",
    "/assets/usg/sangka/2025/T-Shirt3.jpg",
    "/assets/usg/sangka/2025/T-Shirt4.jpg",
    "/assets/usg/sangka/2025/T-Shirt5.jpg",
  ],
  "USG-2": ["/assets/usg/sangka/2025/lanyard.jpg"],
  "USG-3": [
    "/assets/usg/sangka/2025/keychains.jpg",
    "/assets/usg/sangka/2025/keychain1.jpg",
    "/assets/usg/sangka/2025/keychain2.jpg",
    "/assets/usg/sangka/2025/keychain3.jpg",
    "/assets/usg/sangka/2025/keychain4.jpg",
    "/assets/usg/sangka/2025/keychain5.jpg",
    "/assets/usg/sangka/2025/keychain6.jpg",
    "/assets/usg/sangka/2025/keychain7.jpg",
    "/assets/usg/sangka/2025/keychain8.jpg",
  ],
  "USG-4": [
    "/assets/usg/sangka/2025/totebag.jpg",
    "/assets/usg/sangka/2025/totebag1.jpg",
    "/assets/usg/sangka/2025/totebag2.jpg",
  ],
  "USG-5": [
    "/assets/usg/sangka/2025/pins.jpg",
    "/assets/usg/sangka/2025/pin1.jpg",
    "/assets/usg/sangka/2025/pin2.jpg",
    "/assets/usg/sangka/2025/pin3.png",
    "/assets/usg/sangka/2025/pin4.jpg",
    "/assets/usg/sangka/2025/pin5.jpg",
    "/assets/usg/sangka/2025/pin6.png",
    "/assets/usg/sangka/2025/pin7.png",
    "/assets/usg/sangka/2025/pin8.png",
    "/assets/usg/sangka/2025/pin9.png",
    "/assets/usg/sangka/2025/pin10.png",
    "/assets/usg/sangka/2025/pin11.png",
    "/assets/usg/sangka/2025/pin12.png",
    "/assets/usg/sangka/2025/pin13.png",
    "/assets/usg/sangka/2025/pin14.png",
    "/assets/usg/sangka/2025/pin15.png",
  ],

  // USG 2026
  "USG-6": ["/assets/usg/sangka/2026/lanyard.jpg"],
  "USG-7": [
    "/assets/usg/sangka/2026/keychains.jpg",
    "/assets/usg/sangka/2026/keychain1.jpg",
    "/assets/usg/sangka/2026/keychain2.jpg",
    "/assets/usg/sangka/2026/keychain3.jpg",
    "/assets/usg/sangka/2026/keychain4.jpg",
    "/assets/usg/sangka/2026/keychain5.jpg",
    "/assets/usg/sangka/2026/keychain6.jpg",
    "/assets/usg/sangka/2026/keychain7.jpg",
    "/assets/usg/sangka/2026/keychain8.jpg",
  ],
  "USG-8": [
    "/assets/usg/sangka/2026/pins.jpg",
    "/assets/usg/sangka/2026/pin1.jpg",
    "/assets/usg/sangka/2026/pin2.jpg",
    "/assets/usg/sangka/2026/pin3.jpg",
    "/assets/usg/sangka/2026/pin4.jpg",
  ],
  "USG-9": [
    "/assets/usg/sangka/2026/T-Shirt1.jpg",
    "/assets/usg/sangka/2026/T-Shirt1.1.jpg",
    "/assets/usg/sangka/2026/T-Shirt1.2.jpg",
  ],
  "USG-10": [
    "/assets/usg/sangka/2026/T-Shirt2.jpg",
    "/assets/usg/sangka/2026/T-Shirt2.1.png",
    "/assets/usg/sangka/2026/T-Shirt2.2.jpg",
  ],
  "USG-11": [
    "/assets/usg/sangka/2026/T-Shirt3.png",
    "/assets/usg/sangka/2026/T-Shirt3.1.jpg",
    "/assets/usg/sangka/2026/T-Shirt3.2.jpg",
  ],
  "USG-12": [
    "/assets/usg/sangka/2026/posters.jpg",
    "/assets/usg/sangka/2026/poster1.jpg",
    "/assets/usg/sangka/2026/poster2.jpg",
    "/assets/usg/sangka/2026/poster3.jpg",
    "/assets/usg/sangka/2026/poster4.jpg",
    "/assets/usg/sangka/2026/poster5.jpg",
    "/assets/usg/sangka/2026/poster6.jpg",
    "/assets/usg/sangka/2026/poster7.jpg",
  ],

  // CCIS 2025
  "CCIS-1": ["/assets/ccis/sangka/2025/lanyard.jpg"],
  "CCIS-2": ["/assets/ccis/sangka/2025/button-pins.jpg"],
  "CCIS-3": [
    "/assets/ccis/sangka/2025/T-Shirt.jpg",
    "/assets/ccis/sangka/2025/T-Shirt1.jpg",
    "/assets/ccis/sangka/2025/T-Shirt2.jpg",
  ],

  // CCIS 2026
  "CCIS-4": [
    "/assets/ccis/sangka/2026/T-Shirt.png",
    "/assets/ccis/sangka/2026/T-Shirt1.png",
    "/assets/ccis/sangka/2026/T-Shirt2.png",
  ],

  // LCO
  "LCO-1": ["/assets/lco/dagyaw/2025/lanyard.jpg"],
  "LCO-2": [
    "/assets/lco/dagyaw/2025/T-Shirt.png",
    "/assets/lco/dagyaw/2025/T-Shirt1.jpg",
    "/assets/lco/dagyaw/2025/T-Shirt2.jpg",
    "/assets/lco/dagyaw/2025/T-Shirt3.jpg",
    "/assets/lco/dagyaw/2025/T-Shirt4.jpg",
    "/assets/lco/dagyaw/2025/T-Shirt5.jpg",
    "/assets/lco/dagyaw/2025/T-Shirt6.jpg",
    "/assets/lco/dagyaw/2025/T-Shirt7.jpg",
    "/assets/lco/dagyaw/2025/T-Shirt8.jpg",
  ],
  "LCO-3": [
    "/assets/lco/dagyaw/2025/jacket.jpg",
    "/assets/lco/dagyaw/2025/jacket1.jpg",
    "/assets/lco/dagyaw/2025/jacket2.jpg",
  ],
  "LCO-4": ["/assets/lco/dagyaw/2026/lanyard.png"],
  "LCO-5": [
    "/assets/lco/dagyaw/2026/button-pin.png",
    "/assets/lco/dagyaw/2026/button-pin1.jpg",
    "/assets/lco/dagyaw/2026/button-pin2.jpg",
  ],
  "LCO-6": ["/assets/lco/dagyaw/2026/totebag.jpg"],
  "LCO-7": [
    "/assets/lco/dagyaw/2026/T-Shirt.jpg",
    "/assets/lco/dagyaw/2026/T-Shirt1.png",
    "/assets/lco/dagyaw/2026/T-Shirt2.png",
  ],

  // CEGS 2025
  "CEGS-1": ["/assets/cegs/sangka/2025/lanyard.jpg"],
  "CEGS-2": ["/assets/cegs/sangka/2025/T-Shirt.jpg"],

  // CEGS 2026
  "CEGS-3": ["/assets/cegs/sangka/2026/T-Shirt.jpg"],
  "CEGS-4": ["/assets/cegs/sangka/2026/T-Shirt1.jpg"],

  // COFES 2025
  "COFES-1": ["/assets/cofes/sangka/2025/lanyard.png"],
  "COFES-2": ["/assets/cofes/sangka/2025/T-Shirt.jpg"],

  // COFES 2026
  "COFES-3": [
    "/assets/cofes/sangka/2026/lanyard.jpg",
    "/assets/cofes/sangka/2026/lanyard1.jpg",
    "/assets/cofes/sangka/2026/lanyard2.jpg",
  ],
  "COFES-4": ["/assets/cofes/sangka/2026/T-Shirt.jpg"],

  // CMNS 2025
  "CMNS-1": [
    "/assets/cmns/sangka/2025/lanyard.png",
    "/assets/cmns/sangka/2025/lanyard1.jpg",
    "/assets/cmns/sangka/2025/lanyard2.jpg",
  ],
  "CMNS-2": [
    "/assets/cmns/sangka/2025/button-pins.jpg",
    "/assets/cmns/sangka/2025/button-pin1.png",
    "/assets/cmns/sangka/2025/button-pin2.png",
    "/assets/cmns/sangka/2025/button-pin3.jpg",
    "/assets/cmns/sangka/2025/button-pin4.jpg",
    "/assets/cmns/sangka/2025/button-pin5.jpg",
    "/assets/cmns/sangka/2025/button-pin6.jpg",
  ],
  "CMNS-3": ["/assets/cmns/sangka/2025/T-Shirt.jpg"],

  // CMNS 2026
  "CMNS-4": ["/assets/cmns/sangka/2026/lanyard.jpg"],
  "CMNS-5": [
    "/assets/cmns/sangka/2026/T-Shirt.jpg",
    "/assets/cmns/sangka/2026/T-Shirt1.jpg",
    "/assets/cmns/sangka/2026/T-Shirt2.jpg",
    "/assets/cmns/sangka/2026/T-Shirt3.jpg",
  ],

  // CHASS 2025
  "CHASS-1": ["/assets/chass/sangka/2025/lanyard.jpg"],
  "CHASS-2": [
    "/assets/chass/sangka/2025/T-Shirt.png",
    "/assets/chass/sangka/2025/T-Shirt1.jpg",
    "/assets/chass/sangka/2025/T-Shirt2.jpg",
  ],

  // CHASS 2026
  "CHASS-3": ["/assets/chass/sangka/2026/totebag.png"],
  "CHASS-4": ["/assets/chass/sangka/2026/T-Shirt1.jpg"],
  "CHASS-5": [
    "/assets/chass/sangka/2026/T-Shirt2.png",
    "/assets/chass/sangka/2026/T-Shirt2.1.png",
    "/assets/chass/sangka/2026/T-Shirt2.2.png",
  ],

  // CED 2025
  "CED-1": ["/assets/ced/sangka/2025/T-Shirt.jpg"],

  // CED 2026
  "CED-2": ["/assets/ced/sangka/2026/T-Shirt.png"],
}

/* ------------------------------------------------------------------ */
/* LEGACY SAMPLE CATALOG (no entities currently using fallback)        */
/* ------------------------------------------------------------------ */

const legacyCatalog: Record<string, [string, number, Product["type"]][]> = {}

const colorSets = [
  ["Forest Green", "White", "Black"],
  ["Forest Green", "White", "Navy"],
  ["Black", "Gray", "Maroon"],
  ["Forest Green", "Navy"],
]

function categoryFor(name: string, type: Product["type"]) {
  if (type !== "ONE") return type
  const categories = ["Lanyard", "Pin", "Keychain", "Tote", "Poster", "Tumbler", "Mug", "Notebook", "Cap", "Hat", "Sticker", "Holder", "Sleeve", "Pen"]
  return categories.find((category) => name.includes(category))?.toUpperCase() || "ACCESSORY"
}

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

function makeSpecs(name: string, type: Product["type"]): Product["specs"] {
  return {
    material: type === "HOOD" ? "Premium cotton fleece" : type === "ONE" ? "Durable campus-grade material" : "180 GSM combed cotton",
    fit: type === "ONE" ? "One size" : "Unisex regular fit",
    print: name.includes("Lanyard") ? "Sublimation" : "High-detail screen print",
    care: "Hand wash cold; dry in shade",
  }
}

function makeStock(colors: string[], sizes: string[], itemIndex: number, entityIndex: number, limited = false) {
  const stock: Record<string, number> = {}
  colors.forEach((color, ci) =>
    sizes.forEach((size, si) => {
      const key = `${color}|${size}`
      stock[key] = limited
        ? 2 + ((ci + si) % 3)
        : 4 + ((entityIndex * 7 + itemIndex * 5 + ci * 3 + si * 2) % 14)
    }),
  )
  return stock
}

function resolveImageByColor(
  colors: string[],
  images?: string[],
  explicit?: Record<string, string>,
): Record<string, string> | undefined {
  const auto: Record<string, string> = {}

  if (images?.length && colors.length > 1) {
    const offset = images.length === colors.length + 1 ? 1 : images.length === colors.length ? 0 : -1
    if (offset !== -1) {
      colors.forEach((c, idx) => {
        if (images[idx + offset]) auto[c] = images[idx + offset]
      })
    }
  }

  const merged = { ...auto, ...explicit }
  return Object.keys(merged).length ? merged : undefined
}

export const buildInitialProducts = (): Product[] =>
  entities.flatMap((entity, entityIndex) => {
    const real = merch[entity.code]
    if (real) {
      return real.items.map((item, itemIndex): Product => {
        const id = `${entity.code}-${itemIndex + 1}`
        const images = merchImages[id]
        const event: MerchEvent = item.event ?? real.event ?? (entity.code === 'LCO' ? 'Dagyaw' : 'Sangka')
        return {
          id,
          entity: entity.code,
          event,
          year: item.year ?? 2025,
          name: item.name,
          price: item.price,
          type: item.type,
          colors: item.colors,
          sizes: item.sizes,
          description: `Official ${entity.code} merchandise for ${event}${item.limited ? ". Limited supply." : "."}`,
          specs: makeSpecs(item.name, item.type),
          stock: item.stock ?? makeStock(item.colors, item.sizes, itemIndex, entityIndex, item.limited),
          category: item.category,
          images,
          imageByColor: resolveImageByColor(item.colors, images, item.imageByColor),
        }
      })
    }

    return (legacyCatalog[entity.code] ?? []).map(([name, price, type], itemIndex): Product => {
      const colors = colorSets[(entityIndex + itemIndex) % colorSets.length]
      const sizes = type === "ONE" ? ["ONE"] : ["S", "M", "L", "XL", "XXL"]
      const event: MerchEvent = entity.code === "LCO" ? "Dagyaw" : "Sangka"
      return {
        id: `${entity.code}-${itemIndex + 1}`,
        entity: entity.code,
        event,
        year: 2025,
        name,
        price,
        type,
        colors,
        sizes,
        description: `Official ${entity.code} merchandise made for everyday campus life, events, and organization activities.`,
        specs: makeSpecs(name, type),
        stock: makeStock(colors, sizes, itemIndex, entityIndex),
        category: categoryFor(name, type),
      }
    })
  })

export const initialProducts: Product[] = buildInitialProducts()

export const totalStock = (product: Product) => Object.values(product.stock).reduce((sum, value) => sum + value, 0)
export const entityFor = (code: string) => entities.find((entity) => entity.code === code)!
export const peso = (value: number) => `₱${value.toLocaleString("en-PH")}`

export function seedOrders(entity = "CCIS"): Order[] {
  const productIds = initialProducts.filter((product) => product.entity === entity && totalStock(product) > 0).map((product) => product.id)
  if (productIds.length === 0) return []
  const names = ["Mika Santos", "Lance Rivera", "Aya Villanueva", "Noel Dela Cruz", "Bea Mendoza", "Paolo Reyes", "Iris Flores", "Ken Navarro", "Sam Aquino"]
  const statuses: OrderStatus[] = ["Pending Verification", "Pending Verification", "Pending Verification", "Pending Verification", "Pending Verification", "Ready for Pickup", "Ready for Pickup", "Claimed", "Claimed"]
  return statuses.map((status, index) => {
    const product = initialProducts.find((item) => item.id === productIds[index % productIds.length])!
    return {
      id: `CSU-${["A18F2C", "B49D7E", "C62A8F", "D91B3A", "E20C5D", "7F3A9B", "8E1D4C", "5A9B2E", "3C7F1D"][index]}`,
      student: names[index],
      studentId: `2023-00${128 + index}`,
      productId: product.id,
      size: product.sizes[0],
      color: product.colors[0],
      amount: product.price,
      method: index % 2 ? "Maya" : "GCash",
      reference: `92${38104510 + index}`,
      date: `Jun ${14 + index}, 2025 · ${9 + index}:20 AM`,
      status,
      claimCode: status === "Pending Verification" ? undefined : `CSU-${["7F3A9B", "8E1D4C", "5A9B2E", "3C7F1D"][index % 4]}`,
    }
  })
}

export const demoStudentOrders: Order[] = [
  { ...seedOrders("CCIS")[0], id: "CSU-4D8A1E", student: "Alex Garcia", studentId: "2023-00123" },
  { ...seedOrders("USG")[5], id: "CSU-7F3A9B", student: "Alex Garcia", studentId: "2023-00123", status: "Ready for Pickup", claimCode: "CSU-7F3A9B" },
  { ...seedOrders("CED")[8], id: "CSU-1C6E9D", student: "Alex Garcia", studentId: "2023-00123", status: "Claimed", claimCode: "CSU-1C6E9D" },
]