import type { ShipmentStatus } from "./theme";

export type CarrierGroup = "domestic" | "express" | "intl";
export type Region = "ireland" | "uk" | "europe" | "us" | "asia";
export type TrackTier = "good" | "basic" | "live";

export interface CarrierDef {
  carrier: string;
  brand: string;
  service: string;
  key: string;
  color: string;
  group: CarrierGroup;
  regions: Region[];
  base: number;
  perkg: number;
  days: number;
  eta: string;
  list: number;
  reliability: number;
  rating: number;
  track: TrackTier;
  insured: boolean;
}

export interface Shipment {
  id: string;
  name: string;
  to: string;
  eircode: string;
  carrier: string;
  service: string;
  status: ShipmentStatus;
  cost: number;
  financed: boolean;
  date: string;
  eta: string;
  weight: string;
  payLabel?: string;
  transitDays?: number;
  lastScan?: string;
  deliveredDate?: string;
  pod?: string;
}

export interface GeocodeResult {
  lng: number;
  lat: number;
  label: string;
  region: Region;
  transport: "van" | "ship" | "plane";
  waypoints: [number, number][];
}

export interface Quote {
  length: string;
  width: string;
  height: string;
  weight: string;
  dest: string;
  value: string;
}

export interface RateRow extends CarrierDef {
  price: number;
  listPrice: number;
}

export type ContactTag = "Customer" | "Supplier" | "Returns" | "Marketplace";

export interface Contact {
  id: string;
  name: string;
  to: string;
  eircode: string;
  carrier: string;
  mono: string;
  email: string;
  phone: string;
  tag: ContactTag;
  shipments: number;
  totalSpent: number;
  lastShipped: string;
  favorite: boolean;
  notes?: string;
}
