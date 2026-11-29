export interface SupermarketProduct {
  id: string;
  name: string;
  emoji: string;
  price: number;
  aisle: string;
  required: boolean;
  color: string;
  accentColor: string;
  position: [number, number, number];
  shape: 'apple' | 'milk' | 'bread' | 'rice' | 'banana' | 'biscuits';
}

export const SUPERMARKET_BUDGET = 200;
export const EXPECTED_TOTAL = 165;
export const EXPECTED_CHANGE = 35;

export const SUPERMARKET_PRODUCTS: SupermarketProduct[] = [
  {
    id: 'apple',
    name: 'Apple',
    emoji: '🍎',
    price: 30,
    aisle: 'Fruits & Veg',
    required: true,
    color: '#dc2626',
    accentColor: '#16a34a',
    position: [-7.75, 1.5, -1.95],
    shape: 'apple',
  },
  {
    id: 'banana',
    name: 'Bananas',
    emoji: '🍌',
    price: 25,
    aisle: 'Fruits & Veg',
    required: false,
    color: '#eab308',
    accentColor: '#a16207',
    position: [-7.75, 1.5, -0.45],
    shape: 'banana',
  },
  {
    id: 'milk',
    name: 'Milk',
    emoji: '🥛',
    price: 35,
    aisle: 'Dairy Chillers',
    required: true,
    color: '#f8fafc',
    accentColor: '#0284c7',
    position: [-2.6, 1.5, -5.55],
    shape: 'milk',
  },
  {
    id: 'bread',
    name: 'Bread',
    emoji: '🍞',
    price: 40,
    aisle: 'Fresh Bakery',
    required: true,
    color: '#d97706',
    accentColor: '#fef3c7',
    position: [2.6, 1.5, -5.55],
    shape: 'bread',
  },
  {
    id: 'rice',
    name: 'Rice',
    emoji: '🌾',
    price: 60,
    aisle: 'Grains & Staples',
    required: true,
    color: '#fef9c3',
    accentColor: '#0f766e',
    position: [7.75, 1.5, -1.95],
    shape: 'rice',
  },
  {
    id: 'biscuits',
    name: 'Biscuits',
    emoji: '🍪',
    price: 45,
    aisle: 'Snacks Shelf',
    required: false,
    color: '#92400e',
    accentColor: '#fbbf24',
    position: [7.75, 1.5, -0.45],
    shape: 'biscuits',
  },
];

export const CURRENCY_DENOMINATIONS = [
  { value: 200, label: '₹200 Note', color: 'bg-amber-400 text-slate-950 border-amber-600' },
  { value: 100, label: '₹100 Note', color: 'bg-purple-200 text-purple-950 border-purple-400' },
  { value: 50, label: '₹50 Note', color: 'bg-cyan-200 text-cyan-950 border-cyan-500' },
  { value: 20, label: '₹20 Note', color: 'bg-lime-200 text-lime-950 border-lime-500' },
  { value: 10, label: '₹10 Note', color: 'bg-orange-200 text-orange-950 border-orange-500' },
  { value: 5, label: '₹5 Coin', color: 'bg-yellow-200 text-yellow-950 border-yellow-500' },
];

export const REQUIRED_PRODUCT_IDS = SUPERMARKET_PRODUCTS.filter((p) => p.required).map((p) => p.id);
