import type { CarrierDef, Shipment, GeocodeResult, Contact } from "./types";

export const CARRIERS: CarrierDef[] = [
  { carrier: "An Post", brand: "An Post", service: "Standard Post", key: "anpost", color: "#00843D", group: "domestic", regions: ["ireland", "uk"], base: 4.2, perkg: 1.05, days: 3, eta: "2–3 days", list: 6.9, reliability: 96, rating: 4.4, track: "good", insured: false },
  { carrier: "Fastway", brand: "Fastway", service: "Economy Courier", key: "fastway", color: "#F58220", group: "domestic", regions: ["ireland"], base: 3.8, perkg: 0.95, days: 4, eta: "3–4 days", list: 6.2, reliability: 92, rating: 4.0, track: "basic", insured: false },
  { carrier: "InPost", brand: "InPost", service: "Locker to Door", key: "inpost", color: "#E20A16", group: "domestic", regions: ["ireland", "uk"], base: 3.6, perkg: 0.9, days: 2, eta: "1–2 days", list: 5.9, reliability: 94, rating: 4.2, track: "good", insured: false },
  { carrier: "DPD", brand: "DPD", service: "Classic", key: "dpd", color: "#D6001C", group: "domestic", regions: ["ireland", "uk", "europe"], base: 6.4, perkg: 1.3, days: 2, eta: "1–2 days", list: 9.9, reliability: 97, rating: 4.5, track: "live", insured: true },
  { carrier: "GLS", brand: "GLS", service: "Business Parcel", key: "gls", color: "#C79A00", group: "domestic", regions: ["ireland", "uk", "europe"], base: 5.8, perkg: 1.2, days: 2, eta: "1–2 days", list: 8.9, reliability: 95, rating: 4.3, track: "good", insured: true },
  { carrier: "Nightline", brand: "Nightline", service: "Next Day", key: "nightline", color: "#E4002B", group: "domestic", regions: ["ireland", "uk"], base: 6.9, perkg: 1.35, days: 1, eta: "Next day", list: 10.4, reliability: 96, rating: 4.4, track: "live", insured: true },
  { carrier: "DPD Next Day", brand: "DPD", service: "Next Day Express", key: "dpd", color: "#D6001C", group: "express", regions: ["ireland", "uk"], base: 8.4, perkg: 1.55, days: 1, eta: "Next day · 12:00", list: 12.9, reliability: 98, rating: 4.6, track: "live", insured: true },
  { carrier: "An Post Express", brand: "An Post", service: "Express Post", key: "anpost", color: "#00843D", group: "express", regions: ["ireland", "uk", "europe", "us"], base: 7.2, perkg: 1.45, days: 1, eta: "Next day", list: 11.2, reliability: 96, rating: 4.4, track: "good", insured: true },
  { carrier: "GLS Express", brand: "GLS", service: "Express Parcel", key: "gls", color: "#C79A00", group: "express", regions: ["ireland", "europe"], base: 8.9, perkg: 1.6, days: 1, eta: "Next day · 10:30", list: 13.4, reliability: 97, rating: 4.5, track: "live", insured: true },
  { carrier: "UPS", brand: "UPS", service: "Express Saver", key: "ups", color: "#5A3B1E", group: "intl", regions: ["uk", "europe", "us"], base: 12.5, perkg: 2.1, days: 2, eta: "2–3 days", list: 19.9, reliability: 98, rating: 4.6, track: "live", insured: true },
  { carrier: "DHL", brand: "DHL", service: "Express Worldwide", key: "dhl", color: "#D40511", group: "intl", regions: ["ireland", "uk", "europe", "us"], base: 14.2, perkg: 2.4, days: 2, eta: "1–3 days", list: 22.5, reliability: 99, rating: 4.7, track: "live", insured: true },
  { carrier: "FedEx", brand: "FedEx", service: "International Priority", key: "fedex", color: "#4D148C", group: "intl", regions: ["europe", "us"], base: 15.8, perkg: 2.6, days: 2, eta: "2–4 days", list: 24.9, reliability: 98, rating: 4.6, track: "live", insured: true },
];

// Haulier / freight-forwarder network powering the Ship page (B2B).
// Pallets, groupage and containers — not courier parcels.
export const FREIGHT_CARRIERS: CarrierDef[] = [
  { carrier: "Nolan Transport", brand: "Nolan Transport", service: "Full-load haulage", key: "nolan", color: "#C8102E", group: "domestic", regions: ["ireland", "uk", "europe"], base: 85, perkg: 0.9, days: 2, eta: "1–2 days", list: 120, reliability: 96, rating: 4.5, track: "good", insured: true },
  { carrier: "Manfreight", brand: "Manfreight", service: "Temperature-controlled", key: "manfreight", color: "#E2001A", group: "domestic", regions: ["ireland", "uk", "europe"], base: 95, perkg: 1.0, days: 2, eta: "1–2 days", list: 135, reliability: 97, rating: 4.6, track: "live", insured: true },
  { carrier: "Virginia Intl Logistics", brand: "Virginia", service: "Chilled groupage", key: "vil", color: "#0A5D2E", group: "domestic", regions: ["ireland", "uk", "europe"], base: 78, perkg: 0.85, days: 3, eta: "2–3 days", list: 110, reliability: 95, rating: 4.4, track: "good", insured: true },
  { carrier: "Wexford Pallet Express", brand: "Wexford Pallet", service: "Domestic pallet network", key: "wexpallet", color: "#F58220", group: "domestic", regions: ["ireland"], base: 42, perkg: 0.55, days: 1, eta: "Next day", list: 70, reliability: 94, rating: 4.2, track: "good", insured: false },
  { carrier: "Palletways", brand: "Palletways", service: "European pallet network", key: "palletways", color: "#005CA9", group: "express", regions: ["ireland", "uk", "europe"], base: 55, perkg: 0.6, days: 2, eta: "2–3 days", list: 90, reliability: 95, rating: 4.3, track: "good", insured: true },
  { carrier: "DFDS Logistics", brand: "DFDS", service: "Ro-Ro road freight", key: "dfds", color: "#002E6D", group: "express", regions: ["ireland", "uk", "europe"], base: 110, perkg: 1.1, days: 2, eta: "2–4 days", list: 165, reliability: 96, rating: 4.4, track: "good", insured: true },
  { carrier: "DSV Road", brand: "DSV", service: "European groupage", key: "dsv", color: "#002664", group: "express", regions: ["ireland", "uk", "europe"], base: 120, perkg: 1.2, days: 3, eta: "3–5 days", list: 180, reliability: 97, rating: 4.5, track: "live", insured: true },
  { carrier: "DB Schenker", brand: "DB Schenker", service: "Land transport FTL", key: "dbschenker", color: "#CC0000", group: "express", regions: ["uk", "europe"], base: 130, perkg: 1.25, days: 3, eta: "3–5 days", list: 195, reliability: 97, rating: 4.5, track: "live", insured: true },
  { carrier: "Kuehne+Nagel", brand: "Kuehne+Nagel", service: "Groupage & FTL", key: "kuehnenagel", color: "#009BDF", group: "express", regions: ["europe"], base: 140, perkg: 1.3, days: 3, eta: "3–6 days", list: 205, reliability: 98, rating: 4.6, track: "live", insured: true },
  { carrier: "Maersk", brand: "Maersk", service: "Ocean freight FCL", key: "maersk", color: "#42B0D5", group: "intl", regions: ["uk", "europe", "us", "asia"], base: 640, perkg: 0.4, days: 18, eta: "14–24 days", list: 900, reliability: 98, rating: 4.6, track: "live", insured: true },
  { carrier: "MSC", brand: "MSC", service: "Container shipping", key: "msc", color: "#0A2C6E", group: "intl", regions: ["europe", "us", "asia"], base: 610, perkg: 0.38, days: 20, eta: "16–26 days", list: 860, reliability: 97, rating: 4.4, track: "good", insured: true },
  { carrier: "CMA CGM", brand: "CMA CGM", service: "Sea freight LCL/FCL", key: "cmacgm", color: "#003C71", group: "intl", regions: ["europe", "us", "asia"], base: 630, perkg: 0.42, days: 19, eta: "15–25 days", list: 880, reliability: 97, rating: 4.5, track: "live", insured: true },
  { carrier: "Emirates SkyCargo", brand: "Emirates SkyCargo", service: "Air freight", key: "emiratescargo", color: "#D71921", group: "intl", regions: ["europe", "us", "asia"], base: 320, perkg: 3.2, days: 4, eta: "3–6 days", list: 470, reliability: 98, rating: 4.7, track: "live", insured: true },
  { carrier: "DHL Global Forwarding", brand: "DHL Global Forwarding", service: "Air & ocean freight", key: "dhlgf", color: "#D40511", group: "intl", regions: ["ireland", "uk", "europe", "us", "asia"], base: 280, perkg: 3.0, days: 5, eta: "4–7 days", list: 420, reliability: 98, rating: 4.6, track: "live", insured: true },
];

export const DAY_FACTORS = [1.0, 0.97, 0.93, 1.05, 0.9, 0.99, 1.02];
export const DAY_META = [
  { label: "Today", date: "3 Jul" },
  { label: "Fri", date: "4 Jul" },
  { label: "Sat", date: "5 Jul" },
  { label: "Sun", date: "6 Jul" },
  { label: "Mon", date: "7 Jul" },
  { label: "Tue", date: "8 Jul" },
  { label: "Wed", date: "9 Jul" },
];

export const PRESETS = [
  { label: "Half pallet", note: "80×120×80cm", length: 120, width: 80, height: 80 },
  { label: "Full pallet", note: "120×100×160cm", length: 120, width: 100, height: 160 },
  { label: "20ft container", note: "6.0×2.35×2.39m", length: 600, width: 235, height: 239 },
  { label: "40ft container", note: "12.0×2.35×2.39m", length: 1200, width: 235, height: 239 },
];

export const SEED_SHIPMENTS: Shipment[] = [
  { id: "KY204817", name: "Niamh Byrne", to: "Rathmines, Dublin 6", eircode: "D06 K2H1", carrier: "DPD", service: "Next Day Express", status: "in_transit", cost: 8.9, financed: true, date: "2 Jul", eta: "Tomorrow", weight: "1.6 kg", transitDays: 1, lastScan: "Departed Dublin Mail Centre · 07:42" },
  { id: "KY204790", name: "Cian O'Brien", to: "Salthill, Galway", eircode: "H91 N7X8", carrier: "GLS", service: "Business Parcel", status: "out_for_delivery", cost: 6.4, financed: true, date: "2 Jul", eta: "Today", weight: "0.9 kg", transitDays: 1, lastScan: "Out for delivery · Galway depot · 08:15" },
  { id: "KY204755", name: "Saoirse Kelly", to: "Cork City, Co. Cork", eircode: "T12 XY27", carrier: "An Post", service: "Standard Post", status: "delivered", cost: 5.7, financed: false, date: "1 Jul", eta: "Delivered", weight: "1.2 kg", transitDays: 2, lastScan: "Delivered · signed by recipient", deliveredDate: "2 Jul, 14:20", pod: "/pod/KY204755.pdf" },
  { id: "KY204731", name: "John Murphy", to: "Limerick City", eircode: "V94 P6K2", carrier: "DPD", service: "Next Day Express", status: "exception", cost: 12.1, financed: true, date: "1 Jul", eta: "Delayed", weight: "2.4 kg", transitDays: 3, lastScan: "Exception · address query · Limerick depot" },
  { id: "KY204699", name: "Emer McGrath", to: "Drogheda, Co. Louth", eircode: "A92 XV09", carrier: "GLS", service: "Business Parcel", status: "in_transit", cost: 7.3, financed: false, date: "30 Jun", eta: "Fri 4 Jul", weight: "1.4 kg", transitDays: 4, lastScan: "In transit · Dublin Mail Centre · 22:03" },
  { id: "KY204650", name: "Conor Murphy", to: "Castletroy, Limerick", eircode: "V94 AB12", carrier: "GLS", service: "Business Parcel", status: "delivered", cost: 6.4, financed: false, date: "29 Jun", eta: "Delivered", weight: "1.4 kg", transitDays: 2, lastScan: "Delivered · left in porch", deliveredDate: "1 Jul, 11:05", pod: "/pod/KY204650.pdf" },
  { id: "KY204631", name: "Aoife Ryan", to: "Blackrock, Dublin", eircode: "A94 CD34", carrier: "An Post", service: "Standard Post", status: "delivered", cost: 5.1, financed: true, date: "28 Jun", eta: "Delivered", weight: "0.8 kg", transitDays: 1, lastScan: "Delivered · signed by recipient", deliveredDate: "29 Jun, 10:40", pod: "/pod/KY204631.pdf" },
  { id: "KY204588", name: "Seán Nolan", to: "Tallaght, Dublin 24", eircode: "D24 EF56", carrier: "Fastway", service: "Economy Courier", status: "delivered", cost: 4.3, financed: false, date: "27 Jun", eta: "Delivered", weight: "1.1 kg", transitDays: 3, lastScan: "Delivered · handed to recipient", deliveredDate: "30 Jun, 16:12", pod: "/pod/KY204588.pdf" },
  { id: "KY204902", name: "Liam Doyle", to: "London, UK", eircode: "—", carrier: "DHL", service: "Express Worldwide", status: "in_transit", cost: 24.5, financed: true, date: "3 Jul", eta: "Tomorrow", weight: "2.0 kg", transitDays: 2, lastScan: "Departed Dublin Airport · 06:10" },
  { id: "KY204915", name: "Grace Fitzpatrick", to: "New York, USA", eircode: "—", carrier: "FedEx", service: "International Priority", status: "out_for_delivery", cost: 38.9, financed: false, date: "1 Jul", eta: "Today", weight: "1.1 kg", transitDays: 3, lastScan: "Out for delivery · JFK depot · 09:20" },
  { id: "KY204928", name: "Tomás Whelan", to: "Paris, France", eircode: "—", carrier: "UPS", service: "Express Saver", status: "in_transit", cost: 19.2, financed: true, date: "2 Jul", eta: "Fri 4 Jul", weight: "1.6 kg", transitDays: 2, lastScan: "In transit · Dublin Airport hub · 21:40" },
  { id: "KY204951", name: "Shenzhen Gadget Supplies", to: "Shanghai, China", eircode: "—", carrier: "Maersk", service: "Ocean Freight FCL", status: "in_transit", cost: 640, financed: false, date: "20 Jun", eta: "22 Jul", weight: "180 kg", transitDays: 32, lastScan: "In transit · Indian Ocean" },
];

function mono(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export const CONTACTS: Contact[] = [
  { id: "KY204817", name: "Niamh Byrne", to: "Rathmines, Dublin 6", eircode: "D06 K2H1", carrier: "DPD", mono: mono("Niamh Byrne"), email: "niamh.byrne@gmail.com", phone: "+353 87 214 5590", tag: "Customer", shipments: 14, totalSpent: 118.4, lastShipped: "2 Jul 2026", favorite: true, notes: "Prefers next-day, leaves parcels with neighbour at No. 12." },
  { id: "KY204790", name: "Cian O'Brien", to: "Salthill, Galway", eircode: "H91 N7X8", carrier: "GLS", mono: mono("Cian O'Brien"), email: "cian.obrien@outlook.com", phone: "+353 86 330 8871", tag: "Customer", shipments: 9, totalSpent: 76.2, lastShipped: "2 Jul 2026", favorite: false },
  { id: "KY204755", name: "Saoirse Kelly", to: "Cork City, Co. Cork", eircode: "T12 XY27", carrier: "An Post", mono: mono("Saoirse Kelly"), email: "saoirse.kelly@yahoo.ie", phone: "+353 85 774 2201", tag: "Customer", shipments: 6, totalSpent: 41.9, lastShipped: "1 Jul 2026", favorite: false },
  { id: "KY204731", name: "John Murphy", to: "Limerick City", eircode: "V94 P6K2", carrier: "DPD", mono: mono("John Murphy"), email: "john.murphy88@gmail.com", phone: "+353 83 445 1123", tag: "Customer", shipments: 21, totalSpent: 203.6, lastShipped: "1 Jul 2026", favorite: true, notes: "Business account, 3 orders/week average." },
  { id: "KY204699", name: "Emer McGrath", to: "Drogheda, Co. Louth", eircode: "A92 XV09", carrier: "GLS", mono: mono("Emer McGrath"), email: "emer.mcgrath@gmail.com", phone: "+353 87 902 6634", tag: "Customer", shipments: 4, totalSpent: 27.5, lastShipped: "30 Jun 2026", favorite: false },
  { id: "KY204650", name: "Conor Murphy", to: "Castletroy, Limerick", eircode: "V94 AB12", carrier: "GLS", mono: mono("Conor Murphy"), email: "conor.murphy@hotmail.com", phone: "+353 89 112 4478", tag: "Customer", shipments: 11, totalSpent: 88.3, lastShipped: "29 Jun 2026", favorite: false },
  { id: "KY204631", name: "Aoife Ryan", to: "Blackrock, Dublin", eircode: "A94 CD34", carrier: "An Post", mono: mono("Aoife Ryan"), email: "aoife.ryan@gmail.com", phone: "+353 86 553 9012", tag: "Customer", shipments: 17, totalSpent: 142.1, lastShipped: "28 Jun 2026", favorite: true },
  { id: "KY204588", name: "Seán Nolan", to: "Tallaght, Dublin 24", eircode: "D24 EF56", carrier: "Fastway", mono: mono("Seán Nolan"), email: "sean.nolan@gmail.com", phone: "+353 85 221 7743", tag: "Customer", shipments: 3, totalSpent: 18.7, lastShipped: "27 Jun 2026", favorite: false },
  { id: "SUP-1042", name: "Wicklow Packaging Co.", to: "Bray, Co. Wicklow", eircode: "A98 F4K1", carrier: "GLS", mono: mono("Wicklow Packaging"), email: "orders@wicklowpackaging.ie", phone: "+353 1 286 4400", tag: "Supplier", shipments: 0, totalSpent: 0, lastShipped: "—", favorite: false, notes: "Monthly box + mailer bag restock." },
  { id: "SUP-1038", name: "Dublin Label Supplies", to: "Ballymount, Dublin 12", eircode: "D12 YV02", carrier: "DPD", mono: mono("Dublin Label Supplies"), email: "sales@dublinlabels.ie", phone: "+353 1 450 7712", tag: "Supplier", shipments: 0, totalSpent: 0, lastShipped: "—", favorite: false },
  { id: "RET-2201", name: "Returns Processing (Depop)", to: "Naas Road, Dublin 12", eircode: "D12 T2X4", carrier: "An Post", mono: mono("Returns Processing"), email: "returns@depop-partner.ie", phone: "+353 1 664 3390", tag: "Returns", shipments: 8, totalSpent: 0, lastShipped: "24 Jun 2026", favorite: false, notes: "Send all customer returns here, not to sender." },
  { id: "MKT-3301", name: "Etsy Fulfilment Hub", to: "East Wall, Dublin 3", eircode: "D03 K5V1", carrier: "GLS", mono: mono("Etsy Fulfilment"), email: "hub@etsyfulfilment.ie", phone: "+353 1 833 2290", tag: "Marketplace", shipments: 5, totalSpent: 34.2, lastShipped: "19 Jun 2026", favorite: false },
  { id: "KY204512", name: "Roisin Kavanagh", to: "Ranelagh, Dublin 6", eircode: "D06 F8P2", carrier: "GLS", mono: mono("Roisin Kavanagh"), email: "roisin.kavanagh@gmail.com", phone: "+353 87 663 1298", tag: "Customer", shipments: 7, totalSpent: 58.6, lastShipped: "26 Jun 2026", favorite: false },
  { id: "KY204487", name: "Darragh Fitzgerald", to: "Malahide, Co. Dublin", eircode: "K36 X291", carrier: "DPD", mono: mono("Darragh Fitzgerald"), email: "darragh.fitz@gmail.com", phone: "+353 83 774 5012", tag: "Customer", shipments: 12, totalSpent: 99.8, lastShipped: "25 Jun 2026", favorite: true },
  { id: "KY204902", name: "Liam Doyle", to: "London, UK", eircode: "—", carrier: "DHL", mono: mono("Liam Doyle"), email: "liam.doyle@gmail.com", phone: "+44 7700 900321", tag: "Customer", shipments: 5, totalSpent: 122.5, lastShipped: "3 Jul 2026", favorite: false, notes: "UK customer, always express worldwide." },
  { id: "KY204915", name: "Grace Fitzpatrick", to: "New York, USA", eircode: "—", carrier: "FedEx", mono: mono("Grace Fitzpatrick"), email: "grace.fitzpatrick@gmail.com", phone: "+1 917 555 0142", tag: "Customer", shipments: 2, totalSpent: 77.8, lastShipped: "1 Jul 2026", favorite: false },
  { id: "KY204928", name: "Tomás Whelan", to: "Paris, France", eircode: "—", carrier: "UPS", mono: mono("Tomás Whelan"), email: "tomas.whelan@gmail.com", phone: "+353 86 220 7741", tag: "Customer", shipments: 3, totalSpent: 57.6, lastShipped: "2 Jul 2026", favorite: false },
  { id: "SUP-1051", name: "Cork Mailer Supplies", to: "Douglas, Cork", eircode: "T12 A8N4", carrier: "An Post", mono: mono("Cork Mailer Supplies"), email: "hello@corkmailers.ie", phone: "+353 21 490 3312", tag: "Supplier", shipments: 0, totalSpent: 0, lastShipped: "—", favorite: false, notes: "Padded mailers, bulk pricing over 500 units." },
  { id: "RET-2214", name: "Returns Processing (Vinted)", to: "Sandyford, Dublin 18", eircode: "D18 K7X2", carrier: "GLS", mono: mono("Returns Processing"), email: "returns@vinted-partner.ie", phone: "+353 1 442 8810", tag: "Returns", shipments: 3, totalSpent: 0, lastShipped: "15 Jun 2026", favorite: false },
  { id: "MKT-3315", name: "Amazon Seller Fulfilment", to: "Baldonnell, Dublin 22", eircode: "D22 X4V8", carrier: "DPD", mono: mono("Amazon Seller"), email: "fulfilment@amzn-partner.ie", phone: "+353 1 776 4420", tag: "Marketplace", shipments: 9, totalSpent: 61.4, lastShipped: "22 Jun 2026", favorite: true, notes: "FBA restock drop-off point, book a slot before arriving." },
];

const HQ: [number, number] = [-6.2603, 53.3498];
const DUB_AIRPORT: [number, number] = [-6.27, 53.4213];
const DUB_PORT: [number, number] = [-6.2058, 53.3478];

// Approximate real motorway junctions, used to bend domestic routes so they
// read as road-following rather than straight lines.
const NAAS: [number, number] = [-6.6889, 53.2179]; // M7/N7
const PORTLAOISE: [number, number] = [-7.2999, 53.032]; // M7
const CASHEL: [number, number] = [-7.8931, 52.5228]; // M8
const NENAGH: [number, number] = [-8.1975, 52.8637]; // M7
const KINNEGAD: [number, number] = [-7.1667, 53.4514]; // M6/M4
const ATHLONE: [number, number] = [-7.9403, 53.4239]; // M6
const BALLINASLOE: [number, number] = [-8.219, 53.333]; // M6
const RED_COW: [number, number] = [-6.399, 53.309]; // M50/N7 interchange
const NEWRY: [number, number] = [-6.34, 54.175]; // A1/N1

const GEOCODE_TABLE: { keys: string[]; result: GeocodeResult }[] = [
  { keys: ["tallaght"], result: { lng: -6.373, lat: 53.288, label: "Tallaght, Dublin", region: "ireland", transport: "van", waypoints: [HQ, RED_COW, [-6.373, 53.288]] } },
  { keys: ["swords", "blackrock", "dún laoghaire", "dun laoghaire", "rathmines", "dublin"], result: { lng: -6.265, lat: 53.324, label: "Dublin", region: "ireland", transport: "van", waypoints: [HQ, [-6.27, 53.335], [-6.265, 53.324]] } },
  { keys: ["cork", "douglas"], result: { lng: -8.472, lat: 51.898, label: "Cork", region: "ireland", transport: "van", waypoints: [HQ, NAAS, PORTLAOISE, CASHEL, [-8.472, 51.898]] } },
  { keys: ["galway", "salthill"], result: { lng: -9.049, lat: 53.27, label: "Galway", region: "ireland", transport: "van", waypoints: [HQ, KINNEGAD, ATHLONE, BALLINASLOE, [-9.049, 53.27]] } },
  { keys: ["limerick", "castletroy"], result: { lng: -8.624, lat: 52.668, label: "Limerick", region: "ireland", transport: "van", waypoints: [HQ, NAAS, PORTLAOISE, NENAGH, [-8.624, 52.668]] } },
  { keys: ["belfast"], result: { lng: -5.93, lat: 54.607, label: "Belfast", region: "uk", transport: "van", waypoints: [HQ, [-6.4, 53.71], NEWRY, [-5.93, 54.607]] } },
  { keys: ["manchester"], result: { lng: -2.244, lat: 53.483, label: "Manchester", region: "uk", transport: "ship", waypoints: [DUB_PORT, [-4.5, 53.62], [-4.633, 53.309], [-2.244, 53.483]] } },
  { keys: ["london"], result: { lng: -0.1276, lat: 51.507, label: "London", region: "uk", transport: "plane", waypoints: [DUB_AIRPORT, [-0.1276, 51.507]] } },
  { keys: ["paris"], result: { lng: 2.3522, lat: 48.8566, label: "Paris", region: "europe", transport: "plane", waypoints: [DUB_AIRPORT, [2.5479, 49.0097]] } },
  { keys: ["berlin"], result: { lng: 13.405, lat: 52.52, label: "Berlin", region: "europe", transport: "plane", waypoints: [DUB_AIRPORT, [13.5033, 52.3667]] } },
  { keys: ["amsterdam"], result: { lng: 4.9041, lat: 52.3676, label: "Amsterdam", region: "europe", transport: "ship", waypoints: [DUB_PORT, [3.0, 54.0], [4.47, 51.92], [4.9041, 52.3676]] } },
  { keys: ["madrid"], result: { lng: -3.7038, lat: 40.4168, label: "Madrid", region: "europe", transport: "plane", waypoints: [DUB_AIRPORT, [-3.5676, 40.4719]] } },
  { keys: ["milan", "rome", "italy"], result: { lng: 9.19, lat: 45.4642, label: "Milan", region: "europe", transport: "plane", waypoints: [DUB_AIRPORT, [8.7231, 45.6306]] } },
  { keys: ["new york", "united states", "america", "usa"], result: { lng: -74.006, lat: 40.7128, label: "New York", region: "us", transport: "plane", waypoints: [DUB_AIRPORT, [-30, 55], [-73.7781, 40.6413]] } },
  {
    keys: ["shanghai", "china", "guangzhou", "shenzhen", "ningbo"],
    result: {
      lng: 121.4737,
      lat: 31.2304,
      label: "Shanghai",
      region: "asia",
      transport: "ship",
      // Dublin -> Biscay -> Gibraltar -> Suez -> Red Sea -> Arabian Sea -> Malacca -> South China Sea -> Shanghai
      waypoints: [
        DUB_PORT,
        [-8, 47],
        [-9.5, 38],
        [-5.6, 36],
        [11, 37.5],
        [24, 34.5],
        [32.35, 31.2],
        [38, 20],
        [43.3, 12.6],
        [60, 11],
        [77, 6],
        [100, 3],
        [104.5, 1.3],
        [110, 8],
        [121.4737, 31.2304],
      ],
    },
  },
];

export const REGION_BBOX: Record<string, { minLng: number; maxLng: number; minLat: number; maxLat: number }> = {
  World: { minLng: -130, maxLng: 140, minLat: 2, maxLat: 68 },
  Ireland: { minLng: -10.9, maxLng: -5.4, minLat: 51.2, maxLat: 55.5 },
  UK: { minLng: -8.2, maxLng: 2.2, minLat: 49.8, maxLat: 60.9 },
  Europe: { minLng: -11, maxLng: 20, minLat: 35, maxLat: 60 },
  Asia: { minLng: 95, maxLng: 130, minLat: 15, maxLat: 45 },
  US: { minLng: -125, maxLng: -66, minLat: 24, maxLat: 50 },
};

export const LOGO_IMG: Record<string, { url: string; fit: "cover" | "contain" }> = {
  anpost: { url: "/carriers/l-anpost.png", fit: "cover" },
  dpd: { url: "/carriers/l-dpd.png", fit: "contain" },
  gls: { url: "/carriers/gls.jpeg", fit: "cover" },
  fastway: { url: "/carriers/fastway.svg", fit: "cover" },
};

// Real brand marks via Simple Icons CDN, keyed by CARRIER_DEFS key. Only a handful of
// logistics brands have official marks on Simple Icons — the rest fall back to initials.
export const SIMPLE_ICON_CARRIER_LOGOS: Record<string, string> = {
  ups: "ups",
  dhl: "dhl",
  dhlpaket: "dhl",
  dhlgf: "dhl",
  fedex: "fedex",
  usps: "usps",
  maersk: "maersk",
  dbschenker: "dbschenker",
};

const ALL_CARRIER_DEFS: CarrierDef[] = [...CARRIERS, ...FREIGHT_CARRIERS];

export function carrierKeyByName(name: string): string {
  const q = name.toLowerCase();
  const found = ALL_CARRIER_DEFS.find((c) => c.carrier.toLowerCase() === q || c.brand.toLowerCase() === q);
  return found?.key ?? q.replace(/\s+/g, "").slice(0, 8);
}

export function carrierColorByName(name: string): string {
  const key = carrierKeyByName(name);
  const found = ALL_CARRIER_DEFS.find((c) => c.key === key);
  return found?.color ?? "#6E7266";
}

export function geocode(dest: string): GeocodeResult {
  const q = dest.trim().toLowerCase();
  if (q) {
    for (const { keys, result } of GEOCODE_TABLE) {
      if (keys.some((k) => q.includes(k))) return result;
    }
  }
  return { lng: -6.265, lat: 53.324, label: dest.trim() || "Dublin", region: "ireland", transport: "van", waypoints: [HQ, [-6.265, 53.324]] };
}

export const ROUTE_SHIPPED: Record<string, number> = { ireland: 34, uk: 21, europe: 14, us: 7 };

export const STEP_DEFS = [
  { label: "Label created", place: "keyos · Dublin 8" },
  { label: "Collected by carrier", place: "{carrier} depot" },
  { label: "In transit", place: "Dublin Mail Centre" },
  { label: "Out for delivery", place: "Local depot" },
  { label: "Delivered", place: "{destination}" },
];

// Haulier / freight network — Irish-based hauliers first, then UK & European
// road freight, pallet networks and container / sea lines.
export const CARRIER_DEFS = [
  { key: "nolan", name: "Nolan Transport", sub: "Full-load haulage · New Ross", color: "#C8102E" },
  { key: "manfreight", name: "Manfreight", sub: "Temperature-controlled · Cork", color: "#E2001A" },
  { key: "vil", name: "Virginia Intl Logistics", sub: "Chilled groupage · Cavan", color: "#0A5D2E" },
  { key: "montgomery", name: "Montgomery Transport", sub: "Curtainside & FTL · Belfast", color: "#004B8D" },
  { key: "woodside", name: "Woodside Logistics", sub: "Road freight · Ballynure", color: "#B01116" },
  { key: "corcoran", name: "Corcoran Freight", sub: "Ireland–Europe road · Cork", color: "#1D4E89" },
  { key: "ballink", name: "Ballymena Freight", sub: "General haulage · Antrim", color: "#0F5132" },
  { key: "wexpallet", name: "Wexford Pallet Express", sub: "Domestic pallet network", color: "#F58220" },
  { key: "palletways", name: "Palletways Ireland", sub: "European pallet network", color: "#005CA9" },
  { key: "fortec", name: "Fortec Distribution", sub: "UK & IE pallet network", color: "#E30613" },
  { key: "dfds", name: "DFDS Logistics", sub: "Ro-Ro road freight", color: "#002E6D" },
  { key: "stena", name: "Stena Line Freight", sub: "Irish Sea ferry freight", color: "#003D6B" },
  { key: "icg", name: "Eucon", sub: "Irish Sea container line", color: "#00693E" },
  { key: "dsv", name: "DSV Road", sub: "European groupage", color: "#002664" },
  { key: "dbschenker", name: "DB Schenker", sub: "Land transport FTL", color: "#CC0000" },
  { key: "kuehnenagel", name: "Kuehne+Nagel", sub: "Groupage & FTL", color: "#009BDF" },
  { key: "dachser", name: "DACHSER", sub: "European road logistics", color: "#0090D4" },
  { key: "xpo", name: "XPO Logistics", sub: "Pan-European transport", color: "#DA291C" },
  { key: "geodis", name: "GEODIS", sub: "Road & groupage Europe", color: "#003B71" },
  { key: "maersk", name: "Maersk", sub: "Ocean freight FCL", color: "#42B0D5" },
  { key: "msc", name: "MSC", sub: "Container shipping", color: "#0A2C6E" },
  { key: "cmacgm", name: "CMA CGM", sub: "Sea freight LCL/FCL", color: "#003C71" },
  { key: "dhlgf", name: "DHL Global Forwarding", sub: "Air & ocean freight", color: "#D40511" },
];

export const MARKET_DEFS = [
  { key: "depop", name: "Depop", sub: "Sync orders + payout financing", color: "#FF2300" },
  { key: "shopify", name: "Shopify", sub: "Sync orders + payout financing", color: "#95BF47" },
  { key: "amazon", name: "Amazon", sub: "Sync orders + payout financing", color: "#E88A00" },
  { key: "etsy", name: "Etsy", sub: "Sync orders + payout financing", color: "#F1641E" },
];

export const PAYOUT_MARKETS = [
  { key: "depop", name: "Depop", sub: "Payouts every Tuesday", color: "#FF2300", logo: "depop" },
  { key: "etsy", name: "Etsy", sub: "Weekly deposits", color: "#F1641E", logo: "etsy" },
  { key: "amazon", name: "Amazon", sub: "14-day settlement", color: "#000000", logo: "amazon" },
  { key: "ebay", name: "eBay", sub: "Payouts every 2 days", color: "#E53238", logo: "ebay" },
  { key: "vinted", name: "Vinted", sub: "Payout on sale", color: "#0BAAB5" },
];

export const PAYOUT_PROCESSORS = [
  { key: "stripe", name: "Stripe", sub: "2-7 day payouts", color: "#635BFF", logo: "stripe" },
  { key: "paypal", name: "PayPal", sub: "Instant-3 day", color: "#003087", logo: "paypal" },
  { key: "shopifypay", name: "Shopify Payments", sub: "Daily payouts", color: "#5E8E3E", logo: "shopify" },
  { key: "mollie", name: "Mollie", sub: "Daily settlement", color: "#000000", logo: "mollie" },
  { key: "square", name: "Square", sub: "1-2 day payouts", color: "#3E4348", logo: "square" },
  { key: "venmo", name: "Venmo", sub: "Instant transfers", color: "#008CFF", logo: "venmo" },
  { key: "wave", name: "Wave", sub: "Invoice payouts", color: "#4C48F2", logo: "wave" },
];

const STATEMENT_EXTRA_SHIPMENTS: Shipment[] = [
  { id: "KY204512", name: "Roisin Kavanagh", to: "Ranelagh, Dublin 6", eircode: "D06 F8P2", carrier: "GLS", service: "Business Parcel", status: "delivered", cost: 7.6, financed: true, date: "26 Jun", eta: "Delivered", weight: "1.3 kg" },
  { id: "KY204487", name: "Darragh Fitzgerald", to: "Malahide, Co. Dublin", eircode: "K36 X291", carrier: "DPD", service: "Classic", status: "delivered", cost: 9.2, financed: true, date: "25 Jun", eta: "Delivered", weight: "1.9 kg" },
  { id: "KY204460", name: "Ciara Walsh", to: "Bray, Co. Wicklow", eircode: "A98 YH34", carrier: "An Post", service: "Standard Post", status: "delivered", cost: 5.4, financed: false, date: "24 Jun", eta: "Delivered", weight: "0.7 kg" },
  { id: "KY204431", name: "Oisín Brennan", to: "Naas, Co. Kildare", eircode: "W91 K2D6", carrier: "Fastway", service: "Economy Courier", status: "delivered", cost: 4.9, financed: true, date: "23 Jun", eta: "Delivered", weight: "1.0 kg" },
  { id: "KY204398", name: "Aisling Doyle", to: "Clonmel, Co. Tipperary", eircode: "E91 H4T7", carrier: "GLS", service: "Business Parcel", status: "delivered", cost: 8.3, financed: true, date: "22 Jun", eta: "Delivered", weight: "1.5 kg" },
  { id: "KY204370", name: "Cathal Ryan", to: "Kilkenny City", eircode: "R95 P6X8", carrier: "DPD", service: "Next Day Express", status: "delivered", cost: 11.7, financed: true, date: "21 Jun", eta: "Delivered", weight: "2.1 kg" },
  { id: "KY204341", name: "Sinéad Power", to: "Athlone, Co. Westmeath", eircode: "N37 F2C4", carrier: "An Post", service: "Standard Post", status: "delivered", cost: 6.1, financed: false, date: "20 Jun", eta: "Delivered", weight: "1.1 kg" },
  { id: "KY204309", name: "Fionn Casey", to: "Sligo Town", eircode: "F91 Y8K3", carrier: "GLS", service: "Business Parcel", status: "delivered", cost: 9.9, financed: true, date: "19 Jun", eta: "Delivered", weight: "1.7 kg" },
];

export const STATEMENT_ITEMS = [...SEED_SHIPMENTS, ...STATEMENT_EXTRA_SHIPMENTS].map((s) => ({
  date: s.date,
  name: s.name,
  id: s.id,
  to: s.to,
  eircode: s.eircode,
  carrier: s.carrier,
  service: s.service,
  weight: s.weight,
  status: s.status,
  financed: s.financed,
  cost: s.cost,
  costStr: `€${s.cost.toFixed(2)}`,
}));

export const PAST_STATEMENTS = [
  { period: "May 2026", dueDate: "31 May 2026", amount: 612.4, status: "paid" as const, paidDate: "31 May 2026" },
  { period: "Apr 2026", dueDate: "30 Apr 2026", amount: 548.9, status: "paid" as const, paidDate: "29 Apr 2026" },
  { period: "Mar 2026", dueDate: "31 Mar 2026", amount: 701.2, status: "paid" as const, paidDate: "31 Mar 2026" },
  { period: "Feb 2026", dueDate: "28 Feb 2026", amount: 489.0, status: "paid" as const, paidDate: "27 Feb 2026" },
];

export const CURRENT_STATEMENT = {
  amountDue: 740.0,
  dueDate: "31 Jul 2026",
  onTimeRate: "0%",
  lateFeePct: "3.5%",
  lateGraceDays: 5,
};

// Pending marketplace/processor payouts that secure the current statement balance.
export const SECURED_ADVANCES = [
  { key: "depop", source: "Depop", amount: 1100, date: "Tue 8 Jul", daysOut: 5, health: "synced" as const },
  { key: "etsy", source: "Etsy", amount: 260, date: "Thu 10 Jul", daysOut: 7, health: "synced" as const },
  { key: "stripe", source: "Stripe", amount: 340, date: "Mon 14 Jul", daysOut: 11, health: "reauth" as const },
];

export const PAYOUT_HEALTH: Record<string, "synced" | "error" | "reauth"> = {
  depop: "synced",
  stripe: "synced",
  paypal: "reauth",
  anpost: "synced",
};

export const ANALYTICS_TILES = [
  { label: "Total spend", value: "€312", delta: "↑ 12% vs last month" },
  { label: "Saved vs list rates", value: "€86", delta: "across 24 parcels" },
  { label: "Parcels shipped", value: "24", delta: "↑ 18% vs last week" },
  { label: "Avg. cost per parcel", value: "€6.40", delta: "↓ 4% vs last month" },
];
