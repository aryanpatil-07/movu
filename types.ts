
export enum AppMode {
  LANDING = 'LANDING',
  AUTH = 'AUTH',
  COMMUTER = 'COMMUTER',
  DASHBOARD = 'DASHBOARD'
}

export type UserRole = 'commuter' | 'admin' | 'public';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  points: number;
  avatarUrl?: string;
}

export type AppRoute = 
  | { section: 'landing' }
  | { section: 'auth', mode: 'login' | 'signup' }
  | { section: 'app', view: 'home' }
  | { section: 'app', view: 'book-slot', routeId: string }
  | { section: 'app', view: 'wallet' }
  | { section: 'app', view: 'profile' }
  | { section: 'dashboard', view: 'overview' }
  | { section: 'dashboard', view: 'simulation' }
  | { section: 'dashboard', view: 'commuters' }
  | { section: 'dashboard', view: 'fleet' };

export interface BusRoute {
  id: string;
  name: string;
  color: string;
  etaMinutes: number;
  capacity: number;
  currentLoad: number;
  status: 'On Time' | 'Delayed' | 'Arriving';
  crowdLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  nextStop: string;
}

export interface Ticket {
  id: string;
  routeId: string;
  slotNumber: string;
  timestamp: number;
  status: 'Active' | 'Used';
  incentivePoints: number;
}

export interface SimulationMetric {
  time: string;
  chaosIndex: number; // 0-100
  throughput: number; // Pax per minute
  satisfaction: number; // 0-100
}

export interface StopData {
  id: string;
  name: string;
  coordinates: { x: number; y: number }; // Percentage for mock map
  waitingPax: number;
  isHotspot: boolean;
}

export type WeatherType = 'sunny' | 'rain' | 'storm';

export interface SimulationState {
  weather: WeatherType;
  isRushHour: boolean;
  busDelay: boolean;
  movuEnabled: boolean;
}
