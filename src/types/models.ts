export type NavTab = 'events' | 'crew' | 'inventory' | 'docs';

export type CrewDepartment = 'Design' | 'Console' | 'Rigging' | 'Power' | 'Tech' | 'Production';

export type CrewStatus = 'Available' | 'On Call' | 'Booked';

export type InventoryCategory =
  | 'Moving Heads'
  | 'LED Pars & Washes'
  | 'Blinders & Strobes'
  | 'DMX & Control'
  | 'Truss & Rigging'
  | 'Power & Cabling';

export type DocType = 'Plot' | 'Rider' | 'Call Sheet' | 'Patch List' | 'Invoice' | 'Other';

export interface StudioEvent {
  id: string;
  name: string;
  city: string;
  venue: string;
  dateLabel: string;
  notes: string;
  leadCrewIds: string[];
  updatedAt: string;
}

export interface CrewPrivateContact {
  phone: string;
  email: string;
  emergencyNote: string;
}

export interface CrewMember {
  id: string;
  name: string;
  role: string;
  department: CrewDepartment;
  status: CrewStatus;
  assignedEventIds: string[];
  notes: string;
  contact?: CrewPrivateContact;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: InventoryCategory;
  totalQty: number;
  unit: string;
  storageLocation: string;
  notes: string;
  updatedAt: string;
}

export interface EventInventoryLink {
  id: string;
  eventId: string;
  inventoryItemId: string;
  assignedQty: number;
  packedQty: number;
  returnedQty: number;
  isPacked: boolean;
  isReturned: boolean;
  notes: string;
  updatedAt: string;
}

export interface DocLink {
  id: string;
  title: string;
  url?: string;
  fileName?: string;
  fileSize?: string;
  fileDataUrl?: string;
  docType: DocType;
  eventId: string;
  notes: string;
  updatedAt: string;
}

export interface StudioState {
  studioName: string;
  events: StudioEvent[];
  crew: CrewMember[];
  inventory: InventoryItem[];
  links: EventInventoryLink[];
  docs: DocLink[];
}
