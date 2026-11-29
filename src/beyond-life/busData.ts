export interface BusRouteInfo {
  busNumber: string;
  destination: string;
  fare: number;
  stops: string[];
  color: string;
  arrivalNote: string;
}

export const BUS_ROUTES: BusRouteInfo[] = [
  {
    busNumber: '21G',
    destination: 'Central Market',
    fare: 10,
    stops: ['Beyond Town Square', 'Green Park', 'Central Market'],
    color: '#0284c7',
    arrivalNote: 'Arriving · Bay 1',
  },
  {
    busNumber: '47A',
    destination: 'City Hospital',
    fare: 15,
    stops: ['Beyond Town Square', 'Library Lane', 'City Hospital'],
    color: '#059669',
    arrivalNote: 'Arriving Now · Bay 2',
  },
  {
    busNumber: '70C',
    destination: 'Railway Station',
    fare: 12,
    stops: ['Beyond Town Square', 'River Bridge', 'Railway Station'],
    color: '#7c3aed',
    arrivalNote: 'In 5 mins · Bay 1',
  },
];

export const TARGET_BUS_ROUTE = BUS_ROUTES[1]; // 47A -> City Hospital (₹15)
export const BUS_PAYMENT_NOTE = 20;
export const BUS_EXPECTED_CHANGE = BUS_PAYMENT_NOTE - TARGET_BUS_ROUTE.fare; // ₹5
