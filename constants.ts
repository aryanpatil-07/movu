
import { BusRoute, StopData } from "./types";

export const MOCK_ROUTES: BusRoute[] = [
  {
    id: '201-UP',
    name: '201 Andheri-Bandra Exp',
    color: 'bg-indigo-500',
    etaMinutes: 4,
    capacity: 60,
    currentLoad: 45,
    status: 'On Time',
    crowdLevel: 'High',
    nextStop: 'Vile Parle'
  },
  {
    id: 'A-202',
    name: '202 Link Road Flyer',
    color: 'bg-teal-500',
    etaMinutes: 12,
    capacity: 40,
    currentLoad: 10,
    status: 'On Time',
    crowdLevel: 'Low',
    nextStop: 'Santacruz West'
  }
];

export const MOCK_STOPS: StopData[] = [
  { id: 'ST-AND', name: 'Andheri Station', coordinates: { x: 20, y: 20 }, waitingPax: 145, isHotspot: true },
  { id: 'ST-VP', name: 'Vile Parle', coordinates: { x: 40, y: 35 }, waitingPax: 62, isHotspot: false },
  { id: 'ST-SC', name: 'Santacruz', coordinates: { x: 60, y: 50 }, waitingPax: 89, isHotspot: true },
  { id: 'ST-KR', name: 'Khar Road', coordinates: { x: 70, y: 70 }, waitingPax: 34, isHotspot: false },
  { id: 'ST-BD', name: 'Bandra Terminus', coordinates: { x: 85, y: 85 }, waitingPax: 110, isHotspot: true },
];
