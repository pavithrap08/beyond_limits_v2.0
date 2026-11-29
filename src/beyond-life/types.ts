export type CameraMode = 'follow' | 'overview';
export type ExplorationMode = 'guided' | 'free';
export type TrafficLightState = 'green' | 'red';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface TownLandmark {
  id: string;
  name: string;
  emoji: string;
  position: [number, number, number];
  /** Where the player lands when using Accessible Quick-Travel */
  spawnPoint: [number, number, number];
  description: string;
  status: 'active' | 'coming-soon';
}

export interface MoveInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
}

export const TOWN_LANDMARKS: TownLandmark[] = [
  {
    id: 'plaza',
    name: 'Town Plaza & Milo',
    emoji: '🐻',
    position: [0, 0, 5.5],
    spawnPoint: [0, 0, 6.2],
    description: 'Welcome square where Milo the Comfort Bear greets you and shares calm directions.',
    status: 'active',
  },
  {
    id: 'crossing',
    name: 'Pedestrian Crossing',
    emoji: '🚦',
    position: [0, 0, 0],
    spawnPoint: [0, 0, 3.3],
    description: 'Zebra crossing with a working traffic signal. Wait for GREEN before crossing the road!',
    status: 'active',
  },
  {
    id: 'supermarket',
    name: 'Beyond Fresh Mart',
    emoji: '🛒',
    position: [0, 0, -8.5],
    spawnPoint: [0, 0, -4.1],
    description: 'Compact neighborhood supermarket exterior — ready for grocery shopping missions.',
    status: 'active',
  },
  {
    id: 'bus-stop',
    name: 'Beyond Town Bus Stop',
    emoji: '🚌',
    position: [8.6, 0, 6.0],
    spawnPoint: [7.6, 0, 4.95],
    description: 'Interactive bus shelter with route boards (21G, 47A, 70C), arriving bus, and fare mission.',
    status: 'active',
  },
  {
    id: 'pharmacy',
    name: 'Pharmacy & Care Centre',
    emoji: '🏥',
    position: [-8.6, 0, -8.2],
    spawnPoint: [-7.2, 0, -4.1],
    description: 'Buy harmless everyday items (soap, bandages, tissues) and practise polite healthcare communication.',
    status: 'active',
  },
  {
    id: 'bank',
    name: 'Beyond Community Bank & ATM',
    emoji: '🏧',
    position: [8.6, 0, -8.2],
    spawnPoint: [7.1, 0, -4.1],
    description: 'Practice safe ATM withdrawals (fictional PIN & balance), PIN privacy, and ₹500 budget planning.',
    status: 'active',
  },
];
