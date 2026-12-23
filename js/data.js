/* ==========================================================================
   HARI OM DHOSA — Hotel Menu, Rajkot Location & Editable Data Store
   ========================================================================== */

(() => {
const STORAGE_KEYS = {
  menu: 'hari_om_dhosa_menu_v3',
  reviews: 'hari_om_dhosa_reviews_v3',
  reservations: 'hari_om_dhosa_reservations_v3',
  enquiries: 'hari_om_dhosa_enquiries_v3',
  settings: 'hari_om_dhosa_settings_v3',
  adminSession: 'hari_om_dhosa_admin_session_v1',
};

const MENU_CATEGORIES = [
  'All',
  "Dosa's",
  "Cheese Dosa's",
  'Uttapam',
  'Cheese Uttapam',
  'Dosai Fries',
  'Extras & Beverages',
];

const DEFAULT_SETTINGS = {
  brandName: 'HARI OM DHOSA',
  tagline: 'A Taste of Tradition',
  ownerName: 'Ayakkannu V.',
  locationCity: 'Rajkot, Gujarat, India',
  addressPlaceholder: 'Rajkot, Gujarat, India (Add exact street address & landmark)',
  phonePlaceholder: '+91 98982 96141',
  whatsappNumberPlaceholder: '919898296141',
  hoursPlaceholder: '8:00 AM – 11:00 PM Daily (Confirm & edit in Admin)',
  currencySymbol: '₹',
  mapEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=70.7400%2C22.2550%2C70.8550%2C22.3450&layer=mapnik',
  googleMapsDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Rajkot+Gujarat+India',
};

const DEFAULT_MENU_ITEMS = [
  // ---- DOSA'S (Exact PDF order & Oil / Butter prices) ----
  {
    id: 'garlic-sada',
    name: 'Garlic Sada',
    category: "Dosa's",
    price: 70,
    butterPrice: 100,
    description:
      'Crisp golden sada dosa brushed with aromatic roasted garlic chutney and tempered spices for a bold, savoury finish.',
    image: 'assets/images/dish-masala-dosa.jpg',
    imageOrigin: '78% 28%',
    imageZoom: 1.55,
    isVeg: true,
    badge: 'Flavourful',
    spiceLevel: 'Medium',
    available: true,
  },
  {
    id: 'masala-dosa',
    name: 'Masala Dosa',
    category: "Dosa's",
    price: 80,
    butterPrice: 120,
    description:
      'Signature crisp golden dosa folded around spiced turmeric potato masala tempered with mustard seeds and curry leaves.',
    image: 'assets/images/dish-masala-dosa.jpg',
    isVeg: true,
    badge: 'Bestseller',
    spiceLevel: 'Medium',
    available: true,
  },
  {
    id: 'maisure-masala-dosa',
    name: 'Maisure Masala Dosa',
    category: "Dosa's",
    price: 90,
    butterPrice: 130,
    description:
      'Crispy dosa layered inside with vibrant spicy red Mysore chutney and hearty spiced potato masala.',
    image: 'assets/images/dish-masala-dosa.jpg',
    imageOrigin: '26% 74%',
    imageZoom: 1.55,
    isVeg: true,
    badge: 'Chef Special',
    spiceLevel: 'Spicy',
    available: true,
  },
  {
    id: 'sada-dosa',
    name: 'Sada Dosa',
    category: "Dosa's",
    price: 60,
    butterPrice: 100,
    description:
      'Classic golden South Indian crepe roasted crisp on a seasoned tawa. Served hot with fresh coconut chutney and sambar.',
    image: 'assets/images/about-kitchen.jpg',
    imageOrigin: '28% 82%',
    imageZoom: 1.55,
    isVeg: true,
    badge: 'Classic',
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'rava-masala-dosa',
    name: 'Rava Masala Dosa',
    category: "Dosa's",
    price: 100,
    butterPrice: 130,
    description:
      'Lacy, extra-crispy semolina and rice crepe studded with cumin, peppercorns, and onion, filled with warm potato masala.',
    image: 'assets/images/dish-masala-dosa.jpg',
    imageOrigin: '50% 45%',
    imageZoom: 1.35,
    isVeg: true,
    badge: 'Crispy Lace',
    spiceLevel: 'Medium',
    available: true,
  },

  // ---- CHEESE DOSA'S (Exact PDF order & Oil / Butter prices) ----
  {
    id: 'masala-cheese-dosa',
    name: 'Masala Cheese Dosa',
    category: "Cheese Dosa's",
    price: 110,
    butterPrice: 150,
    description:
      'Golden masala dosa filled with spiced potato bhaji and a generous layer of melted cheese.',
    image: 'assets/images/dish-cheese-dosa.jpg',
    isVeg: true,
    badge: 'Popular',
    spiceLevel: 'Medium',
    available: true,
  },
  {
    id: 'maisure-cheese-dosa',
    name: 'Maisure Cheese Dosa',
    category: "Cheese Dosa's",
    price: 120,
    butterPrice: 160,
    description:
      'Fiery Mysore red garlic spread balanced with creamy melted cheese inside a crisp golden dosa.',
    image: 'assets/images/dish-cheese-dosa.jpg',
    imageOrigin: '60% 62%',
    imageZoom: 1.4,
    isVeg: true,
    badge: 'Spicy & Rich',
    spiceLevel: 'Spicy',
    available: true,
  },
  {
    id: 'sada-cheese-dosa',
    name: 'Sada Cheese Dosa',
    category: "Cheese Dosa's",
    price: 90,
    butterPrice: 120,
    description:
      'Crisp golden sada dosa generously topped with melted cheese for a rich, crowd-pleasing crunch.',
    image: 'assets/images/dish-cheese-dosa.jpg',
    imageOrigin: '24% 48%',
    imageZoom: 1.35,
    isVeg: true,
    badge: '',
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'rava-masala-cheese-dosa',
    name: 'Rava Masala Cheese Dosa',
    category: "Cheese Dosa's",
    price: 130,
    butterPrice: 160,
    description:
      'Crisp netted rava dosa packed with traditional potato masala and molten cheese.',
    image: 'assets/images/dish-cheese-dosa.jpg',
    imageOrigin: '50% 55%',
    imageZoom: 1.25,
    isVeg: true,
    badge: '',
    spiceLevel: 'Medium',
    available: true,
  },

  // ---- UTTAPAM (Exact PDF order & Oil / Butter prices) ----
  {
    id: 'sada-uttapam',
    name: 'Sada Uttapam',
    category: 'Uttapam',
    price: 70,
    butterPrice: 100,
    description:
      'Thick, soft, golden-rimmed fermented rice pancake served warm with coconut chutney and sambar.',
    image: 'assets/images/dish-uttapam.jpg',
    imageOrigin: '80% 56%',
    imageZoom: 1.55,
    isVeg: true,
    badge: 'Soft & Thick',
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'mix-uttapam',
    name: 'Mix Uttapam',
    category: 'Uttapam',
    price: 100,
    butterPrice: 140,
    description:
      'Hearty uttapam topped with finely chopped onions, ripe tomatoes, capsicum, and fresh coriander.',
    image: 'assets/images/dish-uttapam.jpg',
    imageOrigin: '24% 62%',
    imageZoom: 1.5,
    isVeg: true,
    badge: 'House Favourite',
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'tomato-uttapam',
    name: 'Tomato Uttapam',
    category: 'Uttapam',
    price: 100,
    butterPrice: 140,
    description:
      'Fluffy golden uttapam studded with juicy diced tomatoes, mild green chillies, and fresh curry leaves.',
    image: 'assets/images/dish-uttapam.jpg',
    isVeg: true,
    badge: '',
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'onion-uttapam',
    name: 'Onion Uttapam',
    category: 'Uttapam',
    price: 100,
    butterPrice: 140,
    description:
      'Caramelized sweet red onions pressed into warm, pillowy uttapam batter and roasted to perfection.',
    image: 'assets/images/dish-uttapam.jpg',
    imageOrigin: '36% 58%',
    imageZoom: 1.35,
    isVeg: true,
    badge: '',
    spiceLevel: 'Mild',
    available: true,
  },

  // ---- CHEESE UTTAPAM (Exact PDF order & Oil / Butter prices) ----
  {
    id: 'sada-cheese-uttapam',
    name: 'Sada Cheese Uttapam',
    category: 'Cheese Uttapam',
    price: 100,
    butterPrice: 130,
    description:
      'Soft golden uttapam crowned with melted cheese for a comforting, creamy texture.',
    image: 'assets/images/dish-uttapam.jpg',
    imageOrigin: '78% 58%',
    imageZoom: 1.45,
    isVeg: true,
    badge: '',
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'mix-cheese-uttapam',
    name: 'Mix Cheese Uttapam',
    category: 'Cheese Uttapam',
    price: 130,
    butterPrice: 160,
    description:
      'Loaded with fresh mixed vegetables and topped generously with melted cheese.',
    image: 'assets/images/dish-uttapam.jpg',
    imageOrigin: '28% 60%',
    imageZoom: 1.4,
    isVeg: true,
    badge: 'Loaded',
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'tomato-cheese-uttapam',
    name: 'Tomato Cheese Uttapam',
    category: 'Cheese Uttapam',
    price: 130,
    butterPrice: 160,
    description:
      'Tangy vine-ripened tomatoes paired with rich melted cheese on a fluffy fermented base.',
    image: 'assets/images/dish-uttapam.jpg',
    imageOrigin: '42% 55%',
    imageZoom: 1.25,
    isVeg: true,
    badge: '',
    spiceLevel: 'Mild',
    available: true,
  },
  {
    id: 'onion-cheese-uttapam',
    name: 'Onion Cheese Uttapam',
    category: 'Cheese Uttapam',
    price: 130,
    butterPrice: 160,
    description:
      'Crisp caramelized onions and molten cheese baked into a warm, golden uttapam.',
    image: 'assets/images/dish-uttapam.jpg',
    imageOrigin: '32% 65%',
    imageZoom: 1.3,
    isVeg: true,
    badge: '',
    spiceLevel: 'Mild',
    available: true,
  },

  // ---- DOSAI FRIES (Exact PDF order & Oil / Butter prices) ----
  {
    id: 'dosa-fries',
    name: 'Dosa Fries',
    category: 'Dosai Fries',
    price: 130,
    butterPrice: 160,
    description:
      'Crunchy, bite-sized golden dosa crisps tossed in signature South Indian spice blend. Served with fresh chutneys.',
    image: 'assets/images/dish-dosa-fries.jpg',
    imageOrigin: '46% 65%',
    imageZoom: 1.25,
    isVeg: true,
    badge: 'Crispy Snack',
    spiceLevel: 'Medium',
    available: true,
  },
  {
    id: 'dosa-fries-cheese',
    name: 'Dosa Fries with Cheese',
    category: 'Dosai Fries',
    price: 160,
    butterPrice: 190,
    description:
      'Crunchy spiced dosa fries drizzled generously with warm melted cheese for the ultimate evening shareable.',
    image: 'assets/images/dish-dosa-fries.jpg',
    isVeg: true,
    badge: 'Signature Snack',
    spiceLevel: 'Medium',
    available: true,
  },

  // ---- EXTRAS & BEVERAGES (Exact PDF prices) ----
  {
    id: 'buttermilk',
    name: 'Buttermilk',
    category: 'Extras & Beverages',
    price: 10,
    butterPrice: null,
    description:
      'Cool, refreshing traditional churned buttermilk lightly seasoned for a soothing accompaniment to hot dosas.',
    image: 'assets/images/dish-buttermilk.jpg',
    isVeg: true,
    badge: 'Refreshing',
    spiceLevel: 'None',
    available: true,
  },
  {
    id: 'soft-drinks',
    name: 'Soft Drinks (200 ml)',
    category: 'Extras & Beverages',
    price: 20,
    butterPrice: null,
    description:
      'Chilled 200 ml bottled soft drinks served fresh alongside your meal.',
    image: 'assets/images/dish-soft-drinks.jpg',
    isVeg: true,
    badge: 'Chilled',
    spiceLevel: 'None',
    available: true,
  },
];

const GALLERY_ITEMS = [
  {
    id: 'g-1',
    title: 'Signature Masala & Maisure Dosas',
    category: 'Dosa Varieties',
    caption: 'Crispy golden tawa roasts folded around spiced potato masala and chutneys.',
    image: 'assets/images/dish-masala-dosa.jpg',
    span: 'wide',
  },
  {
    id: 'g-2',
    title: 'Cheese Masala & Maisure Cheese Dosa',
    category: 'Dosa Varieties',
    caption: 'Crisp golden dosas filled with melted cheese and spiced potato masala.',
    image: 'assets/images/dish-cheese-dosa.jpg',
    span: 'normal',
  },
  {
    id: 'g-3',
    title: 'Sada & Mix Uttapam',
    category: 'Uttapam',
    caption: 'Soft golden uttapams topped with diced onions, tomatoes, capsicum, and coriander.',
    image: 'assets/images/dish-uttapam.jpg',
    span: 'normal',
  },
  {
    id: 'g-4',
    title: 'Crispy Dosai Fries with Cheese',
    category: 'Dosai Fries',
    caption: 'Crunchy rolled dosa bites drizzled with cheese and served with twin chutneys.',
    image: 'assets/images/dish-dosa-fries.jpg',
    span: 'normal',
  },
  {
    id: 'g-5',
    title: 'Chilled Buttermilk & Soft Drinks',
    category: 'Beverages',
    caption: 'Refreshing spiced chaas and chilled drinks to complete your meal.',
    image: 'assets/images/dish-buttermilk.jpg',
    span: 'normal',
  },
  {
    id: 'g-6',
    title: 'Warm Family Dining Ambience',
    category: 'Restaurant Ambience',
    caption: 'Welcoming South Indian heritage dining atmosphere in Rajkot, Gujarat.',
    image: 'assets/images/ambience-dining.jpg',
    span: 'wide',
  },
];

const DEFAULT_REVIEWS = [
  {
    id: 'rev-1',
    author: 'Sample Guest — Dharmesh P.',
    origin: 'Rajkot',
    rating: 5,
    date: 'Sample Review',
    text: 'The Butter Maisure Masala Dosa and Garlic Sada are wonderfully crisp, and the sambar has authentic South Indian flavour. Great pure veg spot in Rajkot!',
    featured: true,
    approved: true,
  },
  {
    id: 'rev-2',
    author: 'Sample Guest — Kavita M.',
    origin: 'Rajkot',
    rating: 5,
    date: 'Sample Review',
    text: 'Our family loves the Mix Cheese Uttapam and Dosa Fries with Cheese. Freshly made, hygienic, and very warm hospitality.',
    featured: true,
    approved: true,
  },
  {
    id: 'rev-3',
    author: 'Sample Guest — Jayesh S.',
    origin: 'Morbi',
    rating: 5,
    date: 'Sample Review',
    text: 'Crispy Rava Masala Dosa and refreshing buttermilk at very honest prices. Easily one of our favourite evening tiffin stops.',
    featured: true,
    approved: true,
  },
  {
    id: 'rev-4',
    author: 'Sample Guest — Bhavna K.',
    origin: 'Jamnagar',
    rating: 4,
    date: 'Sample Review',
    text: 'Clean pure veg kitchen, quick service, and crisp butter dosas served hot straight off the tawa.',
    featured: false,
    approved: true,
  },
];

const DEFAULT_RESERVATIONS = [
  {
    id: 'RES-1041',
    name: 'Sample Entry — Parth V.',
    phone: '+91 98982 00001',
    date: '2026-12-24',
    time: '19:30',
    guests: 4,
    requests: 'Butter Maisure Masala Dosa & Dosa Fries (sample record)',
    status: 'Pending',
    createdAt: '2026-12-22 10:15',
  },
  {
    id: 'RES-1042',
    name: 'Sample Entry — Nidhi P.',
    phone: '+91 98982 00002',
    date: '2026-12-25',
    time: '20:00',
    guests: 6,
    requests: 'Family dinner table (sample record)',
    status: 'Confirmed (Demo)',
    createdAt: '2026-12-22 11:40',
  },
];

const DEFAULT_ENQUIRIES = [
  {
    id: 'ENQ-201',
    name: 'Sample Enquiry — Ketan B.',
    contact: '+91 98982 00003',
    topic: 'Family Party Order',
    message: 'Enquiring about bulk Masala Dosa and Cheese Uttapam service for a family gathering in Rajkot.',
    status: 'New',
    date: '2026-12-22',
  },
];

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

const Store = {
  getSettings: () => ({ ...DEFAULT_SETTINGS, ...readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS) }),
  saveSettings: (next) => writeStorage(STORAGE_KEYS.settings, next),

  getMenu: () => readStorage(STORAGE_KEYS.menu, DEFAULT_MENU_ITEMS),
  saveMenu: (items) => writeStorage(STORAGE_KEYS.menu, items),
  resetMenu: () => {
    writeStorage(STORAGE_KEYS.menu, DEFAULT_MENU_ITEMS);
    return structuredClone(DEFAULT_MENU_ITEMS);
  },

  getReviews: () => readStorage(STORAGE_KEYS.reviews, DEFAULT_REVIEWS),
  saveReviews: (reviews) => writeStorage(STORAGE_KEYS.reviews, reviews),

  getReservations: () => readStorage(STORAGE_KEYS.reservations, DEFAULT_RESERVATIONS),
  saveReservations: (items) => writeStorage(STORAGE_KEYS.reservations, items),
  addReservation: (entry) => {
    const list = Store.getReservations();
    const record = {
      id: `RES-${Math.floor(1050 + Math.random() * 8900)}`,
      ...entry,
      status: 'Pending',
      createdAt: new Date().toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    list.unshift(record);
    Store.saveReservations(list);
    return record;
  },

  getEnquiries: () => readStorage(STORAGE_KEYS.enquiries, DEFAULT_ENQUIRIES),
  saveEnquiries: (items) => writeStorage(STORAGE_KEYS.enquiries, items),

  isAdminAuthenticated: () => window.sessionStorage.getItem(STORAGE_KEYS.adminSession) === 'active',
  setAdminAuthenticated: (active) => {
    if (active) {
      window.sessionStorage.setItem(STORAGE_KEYS.adminSession, 'active');
    } else {
      window.sessionStorage.removeItem(STORAGE_KEYS.adminSession);
    }
  },
};

window.HariOmData = {
  MENU_CATEGORIES,
  GALLERY_ITEMS,
  DEFAULT_SETTINGS,
  Store,
};
})();
