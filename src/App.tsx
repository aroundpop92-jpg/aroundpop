/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  FileText,
  Package,
  Settings2,
  Users,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StudioSettingsSheet } from './components/StudioSettingsSheet';
import { EventsPage } from './components/EventsPage';
import { CrewPage } from './components/CrewPage';
import { InventoryPage } from './components/InventoryPage';
import { DocsPage } from './components/DocsPage';
import { createStarterState, loadStudioState, saveStudioState } from './lib/localStore';
import type {
  CrewMember,
  DocLink,
  EventInventoryLink,
  InventoryItem,
  NavTab,
  StudioEvent,
  StudioState,
} from './types/models';

const NAV_ITEMS: Array<{ id: NavTab; label: string; Icon: React.FC<{ className?: string }> }> = [
  { id: 'events', label: 'Events', Icon: CalendarDays },
  { id: 'crew', label: 'Crew', Icon: Users },
  { id: 'inventory', label: 'Inventory', Icon: Package },
  { id: 'docs', label: 'Docs', Icon: FileText },
];

function upsertById<T extends { id: string }>(list: T[], item: T): T[] {
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx === -1) return [...list, item];
  const next = [...list];
  next[idx] = item;
  return next;
}

function MobileStudioApp() {
  const [state, setState] = useState<StudioState>(() => loadStudioState());
  const [activeTab, setActiveTab] = useState<NavTab>('events');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    saveStudioState(state);
  }, [state]);

  const handleSaveEvent = (evt: StudioEvent) => {
    setState((prev) => ({ ...prev, events: upsertById(prev.events, evt) }));
  };

  const handleDeleteEvent = (eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== eventId),
      links: prev.links.filter((l) => l.eventId !== eventId),
      crew: prev.crew.map((c) => ({
        ...c,
        assignedEventIds: c.assignedEventIds.filter((id) => id !== eventId),
      })),
      docs: prev.docs.map((d) => (d.eventId === eventId ? { ...d, eventId: '' } : d)),
    }));
  };

  const handleSaveCrew = (member: CrewMember) => {
    setState((prev) => ({ ...prev, crew: upsertById(prev.crew, member) }));
  };

  const handleDeleteCrew = (crewId: string) => {
    setState((prev) => ({
      ...prev,
      crew: prev.crew.filter((c) => c.id !== crewId),
    }));
  };

  const handleToggleCrewEvent = (crewId: string, eventId: string) => {
    setState((prev) => ({
      ...prev,
      crew: prev.crew.map((c) => {
        if (c.id !== crewId) return c;
        const has = c.assignedEventIds.includes(eventId);
        return {
          ...c,
          assignedEventIds: has
            ? c.assignedEventIds.filter((id) => id !== eventId)
            : [...c.assignedEventIds, eventId],
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  };

  const handleSaveItem = (item: InventoryItem) => {
    setState((prev) => ({ ...prev, inventory: upsertById(prev.inventory, item) }));
  };

  const handleDeleteItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((i) => i.id !== itemId),
      links: prev.links.filter((l) => l.inventoryItemId !== itemId),
    }));
  };

  const handleUpsertLink = (link: EventInventoryLink) => {
    setState((prev) => ({ ...prev, links: upsertById(prev.links, link) }));
  };

  const handleDeleteLink = (linkId: string) => {
    setState((prev) => ({ ...prev, links: prev.links.filter((l) => l.id !== linkId) }));
  };

  const handleSaveDoc = (doc: DocLink) => {
    setState((prev) => ({ ...prev, docs: upsertById(prev.docs, doc) }));
  };

  const handleDeleteDoc = (docId: string) => {
    setState((prev) => ({ ...prev, docs: prev.docs.filter((d) => d.id !== docId) }));
  };

  const handleOpenEvent = (eventId: string) => {
    setSelectedEventId(eventId);
    setActiveTab('events');
  };

  return (
    <div className="min-h-dvh bg-[#EDEBE6] flex justify-center">
      {/* True mobile-first app shell (max 430px centered with quiet hairline frame on larger screens) */}
      <div className="relative w-full max-w-[430px] min-h-dvh bg-[#F6F5F2] text-[#1B1A17] sm:border-x sm:border-[#DDD9D1] flex flex-col">
        {/* Compact sticky header with unmistakable top page navigation */}
        <header className="sticky top-0 z-30 pt-safe bg-[#FCFBF9] border-b border-[#CCC7BE] shrink-0">
          <div className="h-11 px-4 flex items-center justify-between gap-3 border-b border-[#EAE7E1]">
            <button
              type="button"
              onClick={() => setActiveTab('events')}
              className="font-display text-[15px] font-semibold tracking-tight text-[#1B1A17] truncate whitespace-nowrap cursor-pointer"
            >
              {state.studioName}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Studio settings"
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#524F49] active:text-[#1B1A17] cursor-pointer shrink-0"
            >
              <Settings2 className="w-4 h-4 stroke-[1.7]" />
            </button>
          </div>

          <nav aria-label="Primary" className="grid grid-cols-4 h-11 px-1">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[44px] px-1 flex items-center justify-center gap-1.5 text-[13px] border-b-2 -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'border-[#8F5A1B] text-[#1B1A17] font-semibold'
                      : 'border-transparent text-[#524F49] hover:text-[#1B1A17]'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 stroke-[1.8] shrink-0 ${
                      active ? 'text-[#8F5A1B]' : 'text-[#68645D]'
                    }`}
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Scrollable mobile content area */}
        <main className="flex-1 px-4 pt-5 pb-12">
          {activeTab === 'events' ? (
            <EventsPage
              events={state.events}
              crew={state.crew}
              inventory={state.inventory}
              links={state.links}
              docs={state.docs}
              selectedEventId={selectedEventId}
              onSelectEvent={setSelectedEventId}
              onSaveEvent={handleSaveEvent}
              onDeleteEvent={handleDeleteEvent}
              onUpsertLink={handleUpsertLink}
              onDeleteLink={handleDeleteLink}
              onToggleCrewEvent={handleToggleCrewEvent}
              onSaveDoc={handleSaveDoc}
              onDeleteDoc={handleDeleteDoc}
            />
          ) : null}

          {activeTab === 'crew' ? (
            <CrewPage
              crew={state.crew}
              events={state.events}
              onSaveCrew={handleSaveCrew}
              onDeleteCrew={handleDeleteCrew}
              onOpenEvent={handleOpenEvent}
            />
          ) : null}

          {activeTab === 'inventory' ? (
            <InventoryPage
              inventory={state.inventory}
              events={state.events}
              links={state.links}
              onSaveItem={handleSaveItem}
              onDeleteItem={handleDeleteItem}
              onOpenEvent={handleOpenEvent}
            />
          ) : null}

          {activeTab === 'docs' ? (
            <DocsPage
              docs={state.docs}
              events={state.events}
              onSaveDoc={handleSaveDoc}
              onDeleteDoc={handleDeleteDoc}
              onOpenEvent={handleOpenEvent}
            />
          ) : null}
        </main>

        <StudioSettingsSheet
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          studioName={state.studioName}
          onRenameStudio={(name) => setState((prev) => ({ ...prev, studioName: name }))}
          onResetStarter={() => {
            setSelectedEventId(null);
            setState(createStarterState());
          }}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MobileStudioApp />
    </ErrorBoundary>
  );
}
