import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Minus,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { Sheet, hairlineBtnCls, inkActionBtnCls, inputCls, labelCls } from './Sheet';
import {
  clampQty,
  DOC_TYPES,
  isValidUrl,
  LIMITS,
  linkDocId,
  makeId,
  sanitizeText,
} from '../lib/validation';
import type {
  CrewMember,
  DocLink,
  DocType,
  EventInventoryLink,
  InventoryItem,
  StudioEvent,
} from '../types/models';

interface EventsPageProps {
  events: StudioEvent[];
  crew: CrewMember[];
  inventory: InventoryItem[];
  links: EventInventoryLink[];
  docs: DocLink[];
  selectedEventId: string | null;
  onSelectEvent: (id: string | null) => void;
  onSaveEvent: (event: StudioEvent) => void;
  onDeleteEvent: (eventId: string) => void;
  onUpsertLink: (link: EventInventoryLink) => void;
  onDeleteLink: (linkId: string) => void;
  onToggleCrewEvent: (crewId: string, eventId: string) => void;
  onSaveDoc: (doc: DocLink) => void;
  onDeleteDoc: (docId: string) => void;
}

type SectionKey = 'gear' | 'crew' | 'docs' | null;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function EventsPage({
  events,
  crew,
  inventory,
  links,
  docs,
  selectedEventId,
  onSelectEvent,
  onSaveEvent,
  onDeleteEvent,
  onUpsertLink,
  onDeleteLink,
  onToggleCrewEvent,
  onSaveDoc,
  onDeleteDoc,
}: EventsPageProps) {
  // Inventory, crew, and docs start COLLAPSED and open only when clicked
  const [openSection, setOpenSection] = useState<SectionKey>(null);

  const [eventSheetOpen, setEventSheetOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<StudioEvent | null>(null);
  const [fName, setFName] = useState('');
  const [fCity, setFCity] = useState('');
  const [fVenue, setFVenue] = useState('');
  const [fDateLabel, setFDateLabel] = useState('xx');
  const [fNotes, setFNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Assign Gear sheet
  const [assignGearOpen, setAssignGearOpen] = useState(false);
  const [assignItemId, setAssignItemId] = useState('');
  const [assignQty, setAssignQty] = useState(1);
  const [assignNotes, setAssignNotes] = useState('');

  // Assign Crew sheet
  const [assignCrewOpen, setAssignCrewOpen] = useState(false);

  // Upload Doc sheet
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [docSheetOpen, setDocSheetOpen] = useState(false);
  const [dTitle, setDTitle] = useState('');
  const [dType, setDType] = useState<DocType>('Plot');
  const [dFileName, setDFileName] = useState('');
  const [dFileSize, setDFileSize] = useState('');
  const [dFileDataUrl, setDFileDataUrl] = useState<string | undefined>(undefined);
  const [dUrl, setDUrl] = useState('');
  const [dNotes, setDNotes] = useState('');

  const sortedEvents = useMemo(() => {
    const rank = (e: StudioEvent) => {
      const n = e.name.trim().toLowerCase();
      if (e.id === 'evt-jodhpur' || n === 'jodhpur') return 0;
      if (e.id === 'evt-ahmedabad' || n === 'ahmedabad') return 1;
      return 2;
    };
    return [...events].sort((a, b) => rank(a) - rank(b));
  }, [events]);

  const activeEvent = useMemo(() => {
    if (selectedEventId) {
      return sortedEvents.find((e) => e.id === selectedEventId) ?? null;
    }
    return sortedEvents[0] ?? null;
  }, [selectedEventId, sortedEvents]);

  const inventoryById = useMemo(() => {
    const map = new Map<string, InventoryItem>();
    for (const item of inventory) map.set(item.id, item);
    return map;
  }, [inventory]);

  const allocatedTotalByItem = useMemo(() => {
    const map = new Map<string, number>();
    for (const l of links) {
      map.set(l.inventoryItemId, (map.get(l.inventoryItemId) ?? 0) + l.assignedQty);
    }
    return map;
  }, [links]);

  const handleSelectEventCard = (eventId: string) => {
    if (eventId !== activeEvent?.id) {
      setOpenSection(null);
    }
    onSelectEvent(eventId);
  };

  const openCreateEvent = () => {
    setEditingEvent(null);
    setFName('');
    setFCity('');
    setFVenue('');
    setFDateLabel('xx');
    setFNotes('');
    setFormError('');
    setEventSheetOpen(true);
  };

  const openEditEvent = (evt: StudioEvent) => {
    setEditingEvent(evt);
    setFName(evt.name);
    setFCity(evt.city);
    setFVenue(evt.venue);
    setFDateLabel(evt.dateLabel);
    setFNotes(evt.notes);
    setFormError('');
    setEventSheetOpen(true);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const name = sanitizeText(fName, LIMITS.eventName);
    const city = sanitizeText(fCity || fName, LIMITS.eventCity);
    if (!name || !city) {
      setFormError('Event name is required.');
      return;
    }
    const id = editingEvent?.id || makeId('evt');
    onSaveEvent({
      id,
      name,
      city,
      venue: sanitizeText(fVenue, LIMITS.eventVenue),
      dateLabel: sanitizeText(fDateLabel || 'xx', LIMITS.eventDateLabel) || 'xx',
      notes: sanitizeText(fNotes, LIMITS.eventNotes),
      leadCrewIds: editingEvent?.leadCrewIds ?? [],
      updatedAt: new Date().toISOString(),
    });
    setEventSheetOpen(false);
    setOpenSection(null);
    onSelectEvent(id);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDFileName(file.name);
    setDFileSize(formatFileSize(file.size));
    if (!dTitle.trim()) {
      setDTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
    if (file.size <= 2 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setDFileDataUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setDFileDataUrl(undefined);
    }
  };

  const eventLinks = activeEvent
    ? links
        .filter((l) => l.eventId === activeEvent.id)
        .sort((a, b) => {
          const na = inventoryById.get(a.inventoryItemId)?.name ?? '';
          const nb = inventoryById.get(b.inventoryItemId)?.name ?? '';
          return na.localeCompare(nb);
        })
    : [];
  const eventCrew = activeEvent
    ? crew
        .filter((c) => c.assignedEventIds.includes(activeEvent.id))
        .sort((a, b) => a.name.localeCompare(b.name))
    : [];
  const eventDocs = activeEvent
    ? docs
        .filter((d) => d.eventId === activeEvent.id)
        .sort((a, b) => a.title.localeCompare(b.title))
    : [];

  const totalAssigned = eventLinks.reduce((s, l) => s + l.assignedQty, 0);
  const totalPacked = eventLinks.reduce((s, l) => s + l.packedQty, 0);
  const totalReturned = eventLinks.reduce((s, l) => s + l.returnedQty, 0);
  const linkedItemIds = new Set(eventLinks.map((l) => l.inventoryItemId));
  const assignableItems = inventory.filter((item) => !linkedItemIds.has(item.id));

  const openAssignGear = () => {
    const first = assignableItems[0] ?? inventory[0];
    setAssignItemId(first?.id ?? '');
    setAssignQty(1);
    setAssignNotes('');
    setFormError('');
    setAssignGearOpen(true);
  };

  const handleAssignGear = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent || !assignItemId) return;
    const existing = eventLinks.find((l) => l.inventoryItemId === assignItemId);
    const assigned = clampQty(assignQty, 0, LIMITS.inventoryQtyMax);
    const packed = existing ? Math.min(existing.packedQty, assigned) : 0;
    const returned = existing ? Math.min(existing.returnedQty, assigned) : 0;
    onUpsertLink({
      id: linkDocId(activeEvent.id, assignItemId),
      eventId: activeEvent.id,
      inventoryItemId: assignItemId,
      assignedQty: assigned,
      packedQty: packed,
      returnedQty: returned,
      isPacked: assigned > 0 && packed >= assigned,
      isReturned: assigned > 0 && returned >= assigned,
      notes: sanitizeText(assignNotes, LIMITS.linkNotes),
      updatedAt: new Date().toISOString(),
    });
    setAssignGearOpen(false);
    setOpenSection('gear');
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;
    const title = sanitizeText(dTitle, LIMITS.docTitle);
    if (!title) {
      setFormError('Document title is required.');
      return;
    }
    const cleanUrl = dUrl.trim();
    if (cleanUrl && !isValidUrl(cleanUrl)) {
      setFormError('Optional link must start with https:// or http://.');
      return;
    }
    onSaveDoc({
      id: makeId('doc'),
      title,
      url: cleanUrl || undefined,
      fileName: dFileName || undefined,
      fileSize: dFileSize || undefined,
      fileDataUrl: dFileDataUrl,
      docType: dType,
      eventId: activeEvent.id,
      notes: sanitizeText(dNotes, LIMITS.docNotes),
      updatedAt: new Date().toISOString(),
    });
    setDocSheetOpen(false);
    setDTitle('');
    setDFileName('');
    setDFileSize('');
    setDFileDataUrl(undefined);
    setDUrl('');
    setDNotes('');
    setOpenSection('docs');
  };

  const toggleSection = (key: Exclude<SectionKey, null>) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  return (
    <div className="space-y-6">
      {/* Page title + Add event */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1B1A17]">Events</h1>
          <p className="text-xs text-[#68645D] mt-0.5 font-mono tabular-nums">
            {sortedEvents.length} {sortedEvents.length === 1 ? 'show' : 'shows'}
          </p>
        </div>
        <button type="button" onClick={openCreateEvent} className={hairlineBtnCls}>
          <Plus className="w-4 h-4 stroke-[1.7]" />
          <span>New</span>
        </button>
      </div>

      {/* Horizontal Events Row (side-by-side) */}
      {sortedEvents.length === 0 ? (
        <div className="py-8 border-y border-[#E2DFD9]">
          <p className="text-sm text-[#68645D]">No events yet. Tap New to add a show.</p>
        </div>
      ) : (
        <div
          className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory -mx-4 px-4"
          role="listbox"
          aria-label="Events list"
        >
          {sortedEvents.map((evt) => {
            const isActive = activeEvent?.id === evt.id;
            const gCount = links.filter((l) => l.eventId === evt.id).length;
            const cCount = crew.filter((c) => c.assignedEventIds.includes(evt.id)).length;
            const dCount = docs.filter((d) => d.eventId === evt.id).length;

            return (
              <button
                key={evt.id}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => handleSelectEventCard(evt.id)}
                className={`snap-start min-w-[172px] flex-1 shrink-0 p-3.5 text-left border transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#8F5A1B] bg-[#FCFBF9]'
                    : 'border-[#DDD9D1] bg-[#F6F5F2] hover:border-[#BBB5AA]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[15px] font-semibold tracking-tight text-[#1B1A17] truncate">
                    {evt.name}
                  </span>
                  <span className="font-mono text-xs text-[#8F5A1B] tabular-nums shrink-0">
                    {evt.dateLabel}
                  </span>
                </div>
                <p className="text-xs text-[#68645D] mt-1 truncate">
                  {evt.venue || evt.city}
                </p>
                <p className="text-[11px] font-mono tabular-nums text-[#524F49] mt-2.5 pt-2 border-t border-[#EAE7E1]">
                  {gCount} gear · {cCount} crew · {dCount} docs
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Event Overview + Collapsed Rows (open ONLY when tapped) */}
      {activeEvent ? (
        <div className="border-t border-[#CCC7BE] pt-4 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl font-semibold tracking-tight text-[#1B1A17]">
                {activeEvent.name}
              </h2>
              <p className="text-xs text-[#68645D] mt-0.5 flex flex-wrap items-center gap-x-1.5">
                <span>{activeEvent.venue || activeEvent.city}</span>
                <span aria-hidden="true" className="text-[#CCC7BE]">·</span>
                <span className="font-mono text-[#1B1A17] tabular-nums">
                  Date: {activeEvent.dateLabel}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => openEditEvent(activeEvent)}
              className="min-h-[44px] px-3 border border-[#CCC7BE] text-xs font-medium text-[#1B1A17] shrink-0 cursor-pointer"
            >
              Edit
            </button>
          </div>

          {activeEvent.notes ? (
            <p className="text-xs text-[#524F49] leading-relaxed">{activeEvent.notes}</p>
          ) : null}

          {/* Accordion hairline rows: Gear, Crew, Docs — all collapsed until clicked */}
          <div className="border-t border-[#E2DFD9]">
            {/* 1. Gear Checklist */}
            <div className="border-b border-[#E2DFD9]">
              <button
                type="button"
                aria-expanded={openSection === 'gear'}
                onClick={() => toggleSection('gear')}
                className="w-full min-h-[54px] py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-[#1B1A17]">Gear Checklist</p>
                  <p className="text-xs text-[#68645D] font-mono tabular-nums mt-0.5">
                    {totalAssigned} assigned · {totalPacked} packed · {totalReturned} returned
                  </p>
                </div>
                {openSection === 'gear' ? (
                  <ChevronDown className="w-4 h-4 text-[#8F5A1B] shrink-0 stroke-[1.7]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#8E8980] shrink-0 stroke-[1.7]" />
                )}
              </button>

              {openSection === 'gear' ? (
                <div className="pb-4 space-y-2 border-t border-[#EAE7E1]">
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      disabled={inventory.length === 0}
                      onClick={openAssignGear}
                      className="min-h-[38px] text-xs font-medium text-[#8F5A1B] inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add gear</span>
                    </button>
                  </div>

                  {eventLinks.length === 0 ? (
                    <p className="text-xs text-[#68645D] py-2">
                      No fixtures linked to {activeEvent.name} yet.
                    </p>
                  ) : (
                    eventLinks.map((link) => {
                      const item = inventoryById.get(link.inventoryItemId);
                      const usedAll = allocatedTotalByItem.get(link.inventoryItemId) ?? 0;
                      const stockLeft = item ? item.totalQty - usedAll : 0;
                      const shortage = item ? stockLeft < 0 : false;
                      return (
                        <div
                          key={link.id}
                          className="py-3 border-t border-[#EAE7E1] space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#1B1A17]">
                                {item?.name ?? 'Removed item'}
                              </p>
                              <p className="text-xs text-[#68645D] font-mono tabular-nums mt-0.5">
                                {link.assignedQty} {item?.unit ?? ''} · Packed {link.packedQty}/{link.assignedQty} · Ret {link.returnedQty}/{link.assignedQty}
                              </p>
                              {shortage ? (
                                <p className="text-xs text-[#9B342B] mt-0.5">
                                  Short {Math.abs(stockLeft)} across shows
                                </p>
                              ) : null}
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${item?.name ?? 'item'}`}
                              onClick={() => onDeleteLink(link.id)}
                              className="min-h-[38px] min-w-[34px] -mr-2 flex items-center justify-center text-[#8E8980] active:text-[#9B342B] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 stroke-[1.6]" />
                            </button>
                          </div>

                          <div className="grid grid-cols-[auto_1fr_1fr] gap-2 items-center">
                            <div className="inline-flex items-center border border-[#CCC7BE]">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => {
                                  const nextAssigned = Math.max(0, link.assignedQty - 1);
                                  const nextPacked = Math.min(link.packedQty, nextAssigned);
                                  const nextReturned = Math.min(link.returnedQty, nextAssigned);
                                  onUpsertLink({
                                    ...link,
                                    assignedQty: nextAssigned,
                                    packedQty: nextPacked,
                                    returnedQty: nextReturned,
                                    isPacked: nextAssigned > 0 && nextPacked >= nextAssigned,
                                    isReturned: nextAssigned > 0 && nextReturned >= nextAssigned,
                                    updatedAt: new Date().toISOString(),
                                  });
                                }}
                                className="min-h-[40px] min-w-[36px] flex items-center justify-center text-[#524F49] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-1.5 font-mono text-xs tabular-nums min-w-[1.6rem] text-center">
                                {link.assignedQty}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => {
                                  const nextAssigned = link.assignedQty + 1;
                                  onUpsertLink({
                                    ...link,
                                    assignedQty: nextAssigned,
                                    isPacked: nextAssigned > 0 && link.packedQty >= nextAssigned,
                                    isReturned: nextAssigned > 0 && link.returnedQty >= nextAssigned,
                                    updatedAt: new Date().toISOString(),
                                  });
                                }}
                                className="min-h-[40px] min-w-[36px] flex items-center justify-center text-[#524F49] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                const nextPacked = link.isPacked ? 0 : link.assignedQty;
                                onUpsertLink({
                                  ...link,
                                  packedQty: nextPacked,
                                  isPacked: link.assignedQty > 0 && nextPacked >= link.assignedQty,
                                  updatedAt: new Date().toISOString(),
                                });
                              }}
                              className={`min-h-[40px] px-2 border text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer ${
                                link.isPacked
                                  ? 'border-[#8F5A1B] text-[#8F5A1B] bg-[#8F5A1B]/5'
                                  : 'border-[#CCC7BE] text-[#524F49]'
                              }`}
                            >
                              {link.isPacked ? <Check className="w-3.5 h-3.5" /> : null}
                              <span>{link.isPacked ? 'Packed' : 'Pack'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                const nextReturned = link.isReturned ? 0 : link.assignedQty;
                                onUpsertLink({
                                  ...link,
                                  returnedQty: nextReturned,
                                  isReturned: link.assignedQty > 0 && nextReturned >= link.assignedQty,
                                  updatedAt: new Date().toISOString(),
                                });
                              }}
                              className={`min-h-[40px] px-2 border text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer ${
                                link.isReturned
                                  ? 'border-[#2E6A45] text-[#2E6A45] bg-[#2E6A45]/5'
                                  : 'border-[#CCC7BE] text-[#524F49]'
                              }`}
                            >
                              {link.isReturned ? <Check className="w-3.5 h-3.5" /> : null}
                              <span>{link.isReturned ? 'Returned' : 'Return'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              ) : null}
            </div>

            {/* 2. Crew on Show */}
            <div className="border-b border-[#E2DFD9]">
              <button
                type="button"
                aria-expanded={openSection === 'crew'}
                onClick={() => toggleSection('crew')}
                className="w-full min-h-[54px] py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-[#1B1A17]">Crew on Show</p>
                  <p className="text-xs text-[#68645D] font-mono tabular-nums mt-0.5">
                    {eventCrew.length} assigned
                  </p>
                </div>
                {openSection === 'crew' ? (
                  <ChevronDown className="w-4 h-4 text-[#8F5A1B] shrink-0 stroke-[1.7]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#8E8980] shrink-0 stroke-[1.7]" />
                )}
              </button>

              {openSection === 'crew' ? (
                <div className="pb-4 border-t border-[#EAE7E1]">
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setAssignCrewOpen(true)}
                      className="min-h-[38px] text-xs font-medium text-[#8F5A1B] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Assign crew</span>
                    </button>
                  </div>

                  {eventCrew.length === 0 ? (
                    <p className="text-xs text-[#68645D] py-2">No crew assigned yet.</p>
                  ) : (
                    eventCrew.map((member) => (
                      <div
                        key={member.id}
                        className="py-2.5 border-t border-[#EAE7E1] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#1B1A17] truncate">
                            {member.name}
                          </p>
                          <p className="text-xs text-[#68645D] truncate">
                            {member.role} · {member.department}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleCrewEvent(member.id, activeEvent.id)}
                          className="min-h-[38px] px-2 text-xs text-[#68645D] active:text-[#9B342B] cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))
                  )}
                </div>
              ) : null}
            </div>

            {/* 3. Documents (uploaded files — collapsed until clicked) */}
            <div className="border-b border-[#E2DFD9]">
              <button
                type="button"
                aria-expanded={openSection === 'docs'}
                onClick={() => toggleSection('docs')}
                className="w-full min-h-[54px] py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-[#1B1A17]">Documents</p>
                  <p className="text-xs text-[#68645D] font-mono tabular-nums mt-0.5">
                    {eventDocs.length} {eventDocs.length === 1 ? 'file' : 'files'}
                  </p>
                </div>
                {openSection === 'docs' ? (
                  <ChevronDown className="w-4 h-4 text-[#8F5A1B] shrink-0 stroke-[1.7]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#8E8980] shrink-0 stroke-[1.7]" />
                )}
              </button>

              {openSection === 'docs' ? (
                <div className="pb-4 border-t border-[#EAE7E1]">
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDTitle('');
                        setDType('Plot');
                        setDFileName('');
                        setDFileSize('');
                        setDFileDataUrl(undefined);
                        setDUrl('');
                        setDNotes('');
                        setFormError('');
                        setDocSheetOpen(true);
                      }}
                      className="min-h-[38px] text-xs font-medium text-[#8F5A1B] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload doc</span>
                    </button>
                  </div>

                  {eventDocs.length === 0 ? (
                    <p className="text-xs text-[#68645D] py-2">No documents attached yet.</p>
                  ) : (
                    eventDocs.map((d) => (
                      <div
                        key={d.id}
                        className="py-2.5 border-t border-[#EAE7E1] flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[#1B1A17] truncate">
                            {d.title}
                          </p>
                          <p className="text-xs text-[#68645D] truncate">
                            {d.docType}
                            {d.fileName ? ` · ${d.fileName}` : ''}
                            {d.fileSize ? ` · ${d.fileSize}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {d.fileDataUrl ? (
                            <a
                              href={d.fileDataUrl}
                              download={d.fileName || d.title}
                              aria-label={`Download ${d.title}`}
                              className="min-h-[38px] min-w-[36px] flex items-center justify-center text-[#8F5A1B]"
                            >
                              <Download className="w-4 h-4 stroke-[1.7]" />
                            </a>
                          ) : d.url ? (
                            <a
                              href={d.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${d.title}`}
                              className="min-h-[38px] min-w-[36px] flex items-center justify-center text-[#8F5A1B]"
                            >
                              <ExternalLink className="w-4 h-4 stroke-[1.7]" />
                            </a>
                          ) : null}
                          <button
                            type="button"
                            aria-label={`Remove ${d.title}`}
                            onClick={() => onDeleteDoc(d.id)}
                            className="min-h-[38px] min-w-[34px] -mr-2 flex items-center justify-center text-[#8E8980] active:text-[#9B342B] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 stroke-[1.6]" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* Assign Gear Sheet */}
      <Sheet
        open={assignGearOpen}
        onClose={() => setAssignGearOpen(false)}
        title={activeEvent ? `Add Gear — ${activeEvent.name}` : 'Add Gear'}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setAssignGearOpen(false)}
              className={hairlineBtnCls}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="assign-gear-form"
              disabled={!assignItemId}
              className={inkActionBtnCls}
            >
              Save
            </button>
          </div>
        }
      >
        <form id="assign-gear-form" onSubmit={handleAssignGear} className="space-y-4">
          <div>
            <label htmlFor="assign-item" className={labelCls}>
              Fixture / Item
            </label>
            <select
              id="assign-item"
              value={assignItemId}
              onChange={(e) => setAssignItemId(e.target.value)}
              className={inputCls}
              required
            >
              {(assignableItems.length > 0 ? assignableItems : inventory).map((item) => {
                const used = allocatedTotalByItem.get(item.id) ?? 0;
                const avail = item.totalQty - used;
                return (
                  <option key={item.id} value={item.id}>
                    {item.name} ({avail} left / {item.totalQty})
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label htmlFor="assign-qty" className={labelCls}>
              Quantity
            </label>
            <input
              id="assign-qty"
              type="number"
              min={0}
              max={100000}
              value={assignQty}
              onChange={(e) => setAssignQty(Number(e.target.value))}
              className={`${inputCls} font-mono tabular-nums`}
              required
            />
          </div>
          <div>
            <label htmlFor="assign-notes" className={labelCls}>
              Note (optional)
            </label>
            <input
              id="assign-notes"
              type="text"
              maxLength={500}
              value={assignNotes}
              onChange={(e) => setAssignNotes(e.target.value)}
              placeholder="Flight cases, clamps"
              className={inputCls}
            />
          </div>
        </form>
      </Sheet>

      {/* Assign Crew Sheet */}
      <Sheet
        open={assignCrewOpen}
        onClose={() => setAssignCrewOpen(false)}
        title={activeEvent ? `Crew — ${activeEvent.name}` : 'Assign Crew'}
        subtitle="Tap to add or remove from this show"
        footer={
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setAssignCrewOpen(false)}
              className={hairlineBtnCls}
            >
              Done
            </button>
          </div>
        }
      >
        {crew.length === 0 ? (
          <p className="text-sm text-[#68645D] py-4">Add crew members on the Crew page first.</p>
        ) : (
          <div className="border-t border-[#E2DFD9]">
            {crew.map((member) => {
              const assigned = activeEvent
                ? member.assignedEventIds.includes(activeEvent.id)
                : false;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => {
                    if (activeEvent) onToggleCrewEvent(member.id, activeEvent.id);
                  }}
                  className="w-full min-h-[48px] py-3 border-b border-[#E2DFD9] flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-[#1B1A17] truncate">
                      {member.name}
                    </p>
                    <p className="text-xs text-[#68645D] truncate">
                      {member.role} · {member.department}
                    </p>
                  </div>
                  {assigned ? (
                    <span className="text-xs font-medium text-[#8F5A1B] inline-flex items-center gap-1 shrink-0">
                      <Check className="w-4 h-4" />
                      On show
                    </span>
                  ) : (
                    <span className="text-xs text-[#68645D] shrink-0">Add</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </Sheet>

      {/* Upload Doc Sheet */}
      <Sheet
        open={docSheetOpen}
        onClose={() => setDocSheetOpen(false)}
        title={activeEvent ? `Upload Doc — ${activeEvent.name}` : 'Upload Document'}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setDocSheetOpen(false)}
              className={hairlineBtnCls}
            >
              Cancel
            </button>
            <button type="submit" form="event-doc-form" className={inkActionBtnCls}>
              Save
            </button>
          </div>
        }
      >
        <form id="event-doc-form" onSubmit={handleSaveDoc} className="space-y-4">
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx,.csv,.txt"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full min-h-[48px] px-4 border border-dashed border-[#BBB5AA] hover:border-[#8F5A1B] text-sm text-[#1B1A17] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#8F5A1B]" />
              <span className="truncate">
                {dFileName ? `${dFileName} (${dFileSize})` : 'Choose file to upload'}
              </span>
            </button>
          </div>
          <div>
            <label htmlFor="ev-doc-title" className={labelCls}>
              Title
            </label>
            <input
              id="ev-doc-title"
              type="text"
              value={dTitle}
              onChange={(e) => setDTitle(e.target.value)}
              maxLength={160}
              placeholder="Lighting Plot"
              className={inputCls}
              required
            />
          </div>
          <div>
            <label htmlFor="ev-doc-type" className={labelCls}>
              Type
            </label>
            <select
              id="ev-doc-type"
              value={dType}
              onChange={(e) => setDType(e.target.value as DocType)}
              className={inputCls}
            >
              {DOC_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ev-doc-notes" className={labelCls}>
              Notes (optional)
            </label>
            <input
              id="ev-doc-notes"
              type="text"
              value={dNotes}
              onChange={(e) => setDNotes(e.target.value)}
              maxLength={1500}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="ev-doc-url" className={labelCls}>
              External link (optional)
            </label>
            <input
              id="ev-doc-url"
              type="url"
              value={dUrl}
              onChange={(e) => setDUrl(e.target.value)}
              placeholder="https://..."
              className={inputCls}
            />
          </div>
          {formError ? (
            <p className="text-xs text-[#9B342B]" role="alert">
              {formError}
            </p>
          ) : null}
        </form>
      </Sheet>

      {/* Create / Edit Event Sheet */}
      <Sheet
        open={eventSheetOpen}
        onClose={() => setEventSheetOpen(false)}
        title={editingEvent ? `Edit ${editingEvent.name}` : 'New Event'}
        footer={
          <div className="flex items-center justify-between gap-3">
            {editingEvent ? (
              <button
                type="button"
                onClick={() => {
                  onDeleteEvent(editingEvent.id);
                  setEventSheetOpen(false);
                  if (selectedEventId === editingEvent.id) onSelectEvent(null);
                }}
                className="min-h-[44px] text-xs text-[#9B342B] cursor-pointer"
              >
                Delete
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setEventSheetOpen(false)} className={hairlineBtnCls}>
                Cancel
              </button>
              <button type="submit" form="event-form" className={inkActionBtnCls}>
                Save
              </button>
            </div>
          </div>
        }
      >
        <form id="event-form" onSubmit={handleSaveEvent} className="space-y-4">
          <div>
            <label htmlFor="evt-name" className={labelCls}>
              Event name
            </label>
            <input
              id="evt-name"
              type="text"
              value={fName}
              onChange={(e) => setFName(e.target.value)}
              maxLength={120}
              placeholder="Ahmedabad"
              className={inputCls}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="evt-city" className={labelCls}>
                City
              </label>
              <input
                id="evt-city"
                type="text"
                value={fCity}
                onChange={(e) => setFCity(e.target.value)}
                maxLength={80}
                placeholder="Ahmedabad"
                className={inputCls}
                required
              />
            </div>
            <div>
              <label htmlFor="evt-date" className={labelCls}>
                Date
              </label>
              <input
                id="evt-date"
                type="text"
                value={fDateLabel}
                onChange={(e) => setFDateLabel(e.target.value)}
                maxLength={40}
                placeholder="xx"
                className={`${inputCls} font-mono`}
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="evt-venue" className={labelCls}>
              Venue
            </label>
            <input
              id="evt-venue"
              type="text"
              value={fVenue}
              onChange={(e) => setFVenue(e.target.value)}
              maxLength={160}
              placeholder="Venue TBD"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="evt-notes" className={labelCls}>
              Notes
            </label>
            <textarea
              id="evt-notes"
              rows={3}
              value={fNotes}
              onChange={(e) => setFNotes(e.target.value)}
              maxLength={2000}
              className={`${inputCls} resize-none`}
            />
          </div>
          {formError ? (
            <p className="text-xs text-[#9B342B]" role="alert">
              {formError}
            </p>
          ) : null}
        </form>
      </Sheet>
    </div>
  );
}
