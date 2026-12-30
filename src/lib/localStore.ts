import type { StudioState } from '../types/models';
import { linkDocId } from './validation';

const STORAGE_KEY = 'poparound-studio-v6';

export function createStarterState(): StudioState {
  const now = new Date().toISOString();
  const ahmdId = 'evt-ahmedabad';
  const jdhpId = 'evt-jodhpur';

  // Exact lighting inventory from POPAROUND attachment
  const invSharpy = 'inv-sharpy-beam-230w';
  const invWashZoom = 'inv-led-wash-zoom';
  const invParCan = 'inv-rgbwauv-par';
  const invPixelBar = 'inv-pixel-batten-1m';
  const invBlinder = 'inv-2lite-blinder';
  const invStrobe = 'inv-atomic-strobe';
  const invMa3 = 'inv-grandma3-wing';
  const invSplitter = 'inv-dmx-splitter';
  const invTruss = 'inv-box-truss-2m';
  const invDistro = 'inv-3phase-distro';

  // Real POPAROUND lighting crew from attachment
  const crewNameera = 'crew-nameera';
  const crewRushi = 'crew-rushi';
  const crewSai = 'crew-sai';

  return {
    studioName: 'POPAROUND',
    events: [
      {
        id: jdhpId,
        name: 'Jodhpur',
        city: 'Jodhpur',
        venue: 'Venue TBD',
        dateLabel: 'xx',
        notes: 'Pre-production plot underway with Nameera, Rushi & Sai.',
        leadCrewIds: [crewNameera, crewRushi, crewSai],
        updatedAt: now,
      },
      {
        id: ahmdId,
        name: 'Ahmedabad',
        city: 'Ahmedabad',
        venue: 'Venue TBD',
        dateLabel: 'xx',
        notes: 'Confirm power drops and lighting plot before dispatch.',
        leadCrewIds: [],
        updatedAt: now,
      },
    ],
    inventory: [
      {
        id: invSharpy,
        name: 'Sharpy Beam 230W Moving Head',
        category: 'Moving Heads',
        totalQty: 24,
        unit: 'units',
        storageLocation: 'Roadcase A1–A6',
        notes: '',
        updatedAt: now,
      },
      {
        id: invWashZoom,
        name: 'LED Wash Zoom Moving Head',
        category: 'Moving Heads',
        totalQty: 16,
        unit: 'units',
        storageLocation: 'Roadcase B1–B4',
        notes: '',
        updatedAt: now,
      },
      {
        id: invParCan,
        name: 'RGBWA+UV LED Par Can',
        category: 'LED Pars & Washes',
        totalQty: 48,
        unit: 'units',
        storageLocation: 'Uplighting crates',
        notes: '',
        updatedAt: now,
      },
      {
        id: invPixelBar,
        name: 'LED Bar Pixel Batten 1m',
        category: 'LED Pars & Washes',
        totalQty: 20,
        unit: 'units',
        storageLocation: 'Rack C',
        notes: '',
        updatedAt: now,
      },
      {
        id: invBlinder,
        name: '2-Lite LED Blinder',
        category: 'Blinders & Strobes',
        totalQty: 12,
        unit: 'units',
        storageLocation: 'Front truss',
        notes: '',
        updatedAt: now,
      },
      {
        id: invStrobe,
        name: 'Atomic LED Strobe',
        category: 'Blinders & Strobes',
        totalQty: 8,
        unit: 'units',
        storageLocation: 'Rack D',
        notes: '',
        updatedAt: now,
      },
      {
        id: invMa3,
        name: 'grandMA3 Command Wing',
        category: 'DMX & Control',
        totalQty: 2,
        unit: 'units',
        storageLocation: 'FOH-1',
        notes: '',
        updatedAt: now,
      },
      {
        id: invSplitter,
        name: 'DMX Splitter 8-Way',
        category: 'DMX & Control',
        totalQty: 6,
        unit: 'units',
        storageLocation: 'Control crate',
        notes: '',
        updatedAt: now,
      },
      {
        id: invTruss,
        name: 'Box Truss 2m Section',
        category: 'Truss & Rigging',
        totalQty: 30,
        unit: 'pcs',
        storageLocation: 'Bay 2',
        notes: '',
        updatedAt: now,
      },
      {
        id: invDistro,
        name: '3-Phase Power Distro Box',
        category: 'Power & Cabling',
        totalQty: 4,
        unit: 'units',
        storageLocation: 'Crate P1',
        notes: '',
        updatedAt: now,
      },
    ],
    crew: [
      {
        id: crewNameera,
        name: 'Nameera',
        role: 'Lead Lighting Designer',
        department: 'Design',
        status: 'Booked',
        assignedEventIds: [jdhpId],
        notes: 'HOD · Site',
        updatedAt: now,
      },
      {
        id: crewRushi,
        name: 'Rushi',
        role: 'DMX & Console Programmer',
        department: 'Console',
        status: 'Booked',
        assignedEventIds: [jdhpId],
        notes: 'FOH Console',
        updatedAt: now,
      },
      {
        id: crewSai,
        name: 'Sai',
        role: 'Site Lighting Technician',
        department: 'Tech',
        status: 'Booked',
        assignedEventIds: [jdhpId],
        notes: 'Rigging / Stage',
        updatedAt: now,
      },
    ],
    links: [
      {
        id: linkDocId(jdhpId, invSharpy),
        eventId: jdhpId,
        inventoryItemId: invSharpy,
        assignedQty: 12,
        packedQty: 0,
        returnedQty: 0,
        isPacked: false,
        isReturned: false,
        notes: 'Roadcase A1–A3',
        updatedAt: now,
      },
      {
        id: linkDocId(jdhpId, invWashZoom),
        eventId: jdhpId,
        inventoryItemId: invWashZoom,
        assignedQty: 8,
        packedQty: 0,
        returnedQty: 0,
        isPacked: false,
        isReturned: false,
        notes: 'Roadcase B1–B2',
        updatedAt: now,
      },
      {
        id: linkDocId(jdhpId, invParCan),
        eventId: jdhpId,
        inventoryItemId: invParCan,
        assignedQty: 20,
        packedQty: 0,
        returnedQty: 0,
        isPacked: false,
        isReturned: false,
        notes: 'Uplighting crates',
        updatedAt: now,
      },
      {
        id: linkDocId(jdhpId, invBlinder),
        eventId: jdhpId,
        inventoryItemId: invBlinder,
        assignedQty: 4,
        packedQty: 0,
        returnedQty: 0,
        isPacked: false,
        isReturned: false,
        notes: 'Front truss',
        updatedAt: now,
      },
      {
        id: linkDocId(jdhpId, invMa3),
        eventId: jdhpId,
        inventoryItemId: invMa3,
        assignedQty: 1,
        packedQty: 0,
        returnedQty: 0,
        isPacked: false,
        isReturned: false,
        notes: 'FOH-1',
        updatedAt: now,
      },
      {
        id: linkDocId(jdhpId, invSplitter),
        eventId: jdhpId,
        inventoryItemId: invSplitter,
        assignedQty: 2,
        packedQty: 0,
        returnedQty: 0,
        isPacked: false,
        isReturned: false,
        notes: 'Control crate',
        updatedAt: now,
      },
      {
        id: linkDocId(jdhpId, invTruss),
        eventId: jdhpId,
        inventoryItemId: invTruss,
        assignedQty: 14,
        packedQty: 0,
        returnedQty: 0,
        isPacked: false,
        isReturned: false,
        notes: 'Bay 2',
        updatedAt: now,
      },
      {
        id: linkDocId(jdhpId, invDistro),
        eventId: jdhpId,
        inventoryItemId: invDistro,
        assignedQty: 2,
        packedQty: 0,
        returnedQty: 0,
        isPacked: false,
        isReturned: false,
        notes: 'Crate P1',
        updatedAt: now,
      },
    ],
    docs: [
      {
        id: 'doc-ahmd-plot',
        title: 'Ahmedabad Lighting Plot',
        fileName: 'Ahmedabad_Plot.pdf',
        fileSize: '1.4 MB',
        docType: 'Plot',
        eventId: ahmdId,
        notes: 'Vectorworks layout and truss positions.',
        updatedAt: now,
      },
      {
        id: 'doc-jdhp-rider',
        title: 'Jodhpur Power & Rigging Rider',
        fileName: 'Jodhpur_Rider.pdf',
        fileSize: '860 KB',
        docType: 'Rider',
        eventId: jdhpId,
        notes: '3-phase distro spec and courtyard rigging notes.',
        updatedAt: now,
      },
    ],
  };
}

export function loadStudioState(): StudioState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createStarterState();
      saveStudioState(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<StudioState>;
    if (
      !parsed ||
      !Array.isArray(parsed.events) ||
      !Array.isArray(parsed.crew) ||
      !Array.isArray(parsed.inventory) ||
      !Array.isArray(parsed.links) ||
      !Array.isArray(parsed.docs)
    ) {
      const seeded = createStarterState();
      saveStudioState(seeded);
      return seeded;
    }
    return {
      studioName:
        typeof parsed.studioName === 'string' && parsed.studioName.trim()
          ? parsed.studioName
          : 'POPAROUND',
      events: parsed.events,
      crew: parsed.crew,
      inventory: parsed.inventory,
      links: parsed.links,
      docs: parsed.docs,
    };
  } catch {
    return createStarterState();
  }
}

export function saveStudioState(state: StudioState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}
