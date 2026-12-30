import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Search } from 'lucide-react';
import { Sheet, hairlineBtnCls, inkActionBtnCls, inputCls, labelCls } from './Sheet';
import {
  clampQty,
  INVENTORY_CATEGORIES,
  LIMITS,
  makeId,
  sanitizeText,
} from '../lib/validation';
import type {
  EventInventoryLink,
  InventoryCategory,
  InventoryItem,
  StudioEvent,
} from '../types/models';

interface InventoryPageProps {
  inventory: InventoryItem[];
  events: StudioEvent[];
  links: EventInventoryLink[];
  onSaveItem: (item: InventoryItem) => void;
  onDeleteItem: (itemId: string) => void;
  onOpenEvent: (eventId: string) => void;
}

export function InventoryPage({
  inventory,
  events,
  links,
  onSaveItem,
  onDeleteItem,
  onOpenEvent,
}: InventoryPageProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | InventoryCategory>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [formError, setFormError] = useState('');

  // Form state
  const [fName, setFName] = useState('');
  const [fCategory, setFCategory] = useState<InventoryCategory>('Moving Heads');
  const [fTotalQty, setFTotalQty] = useState(1);
  const [fUnit, setFUnit] = useState('units');
  const [fLocation, setFLocation] = useState('');
  const [fNotes, setFNotes] = useState('');

  const eventById = useMemo(() => {
    const map = new Map<string, StudioEvent>();
    for (const e of events) map.set(e.id, e);
    return map;
  }, [events]);

  const linksByItem = useMemo(() => {
    const map = new Map<string, EventInventoryLink[]>();
    for (const l of links) {
      const list = map.get(l.inventoryItemId) ?? [];
      list.push(l);
      map.set(l.inventoryItemId, list);
    }
    return map;
  }, [links]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inventory
      .filter((item) => (categoryFilter === 'All' ? true : item.category === categoryFilter))
      .filter((item) =>
        q
          ? item.name.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            item.storageLocation.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [categoryFilter, inventory, query]);

  const groupedSections = useMemo(() => {
    const groups: Array<{ category: string; items: InventoryItem[] }> = [];
    const seen = new Set<string>();
    for (const cat of INVENTORY_CATEGORIES) {
      const items = filtered.filter((item) => item.category === cat);
      if (items.length > 0) {
        groups.push({ category: cat, items });
        seen.add(cat);
      }
    }
    const leftovers = filtered.filter((item) => !seen.has(item.category));
    if (leftovers.length > 0) {
      groups.push({ category: 'Other', items: leftovers });
    }
    return groups;
  }, [filtered]);

  const openCreate = () => {
    setEditing(null);
    setFName('');
    setFCategory('Moving Heads');
    setFTotalQty(1);
    setFUnit('units');
    setFLocation('');
    setFNotes('');
    setFormError('');
    setSheetOpen(true);
  };

  const openEdit = (item: InventoryItem) => {
    setEditing(item);
    setFName(item.name);
    setFCategory(item.category);
    setFTotalQty(item.totalQty);
    setFUnit(item.unit);
    setFLocation(item.storageLocation);
    setFNotes(item.notes);
    setFormError('');
    setSheetOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const name = sanitizeText(fName, LIMITS.inventoryName);
    if (!name) {
      setFormError('Item name is required.');
      return;
    }
    onSaveItem({
      id: editing?.id || makeId('inv'),
      name,
      category: fCategory,
      totalQty: clampQty(fTotalQty, 0, LIMITS.inventoryQtyMax),
      unit: sanitizeText(fUnit || 'units', LIMITS.inventoryUnit) || 'units',
      storageLocation: sanitizeText(fLocation, LIMITS.inventoryStorage),
      notes: sanitizeText(fNotes, LIMITS.inventoryNotes),
      updatedAt: new Date().toISOString(),
    });
    setSheetOpen(false);
  };

  const totalCatalogUnits = inventory.reduce((s, i) => s + i.totalQty, 0);
  const totalAllocatedUnits = links.reduce((s, l) => s + l.assignedQty, 0);

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3 border-b border-[#CCC7BE] pb-3.5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1B1A17]">Inventory</h1>
          <p className="text-xs text-[#68645D] mt-0.5 font-mono tabular-nums">
            {inventory.length} items · {totalAllocatedUnits}/{totalCatalogUnits} allocated
          </p>
        </div>

        <button type="button" onClick={openCreate} className={hairlineBtnCls}>
          <Plus className="w-4 h-4 stroke-[1.7]" />
          <span>Add</span>
        </button>
      </div>

      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8E8980] absolute left-0 top-1/2 -translate-y-1/2 stroke-[1.6]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search fixture, console, or bay"
            aria-label="Search inventory"
            className="w-full min-h-[44px] pl-6 bg-transparent border-b border-[#E2DFD9] focus:border-[#8F5A1B] focus:outline-none text-sm text-[#1B1A17] placeholder:text-[#8E8980] rounded-none"
          />
        </div>

        <div className="flex items-center gap-4 overflow-x-auto border-b border-[#E2DFD9]">
          {(['All', ...INVENTORY_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[44px] text-xs border-b-2 -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                categoryFilter === cat
                  ? 'border-[#8F5A1B] text-[#1B1A17] font-medium'
                  : 'border-transparent text-[#68645D]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 border-b border-[#E2DFD9]">
          <p className="text-sm text-[#524F49]">
            {inventory.length === 0 ? 'Catalog is empty.' : 'No inventory items match your filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedSections.map(({ category, items }) => (
            <section key={category}>
              <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[#CCC7BE]">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#524F49]">
                  {category}
                </h2>
                <span className="text-[11px] font-mono tabular-nums text-[#68645D]">
                  {items.length} {items.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div>
                {items.map((item) => {
                  const itemLinks = linksByItem.get(item.id) ?? [];
                  const allocated = itemLinks.reduce((s, l) => s + l.assignedQty, 0);
                  const available = item.totalQty - allocated;
                  const isExpanded = expandedId === item.id;

                  return (
                    <div key={item.id} className="border-b border-[#E2DFD9]">
                      <div className="py-3.5 flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          className="min-w-0 flex-1 text-left flex items-start gap-1.5 cursor-pointer"
                        >
                          <span className="mt-0.5 text-[#8E8980] shrink-0">
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 stroke-[1.6]" />
                            ) : (
                              <ChevronRight className="w-4 h-4 stroke-[1.6]" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[15px] font-medium text-[#1B1A17] truncate">
                              {item.name}
                            </p>
                            {item.storageLocation ? (
                              <p className="text-xs text-[#68645D] mt-0.5 truncate">
                                {item.storageLocation}
                              </p>
                            ) : null}
                            <p className="text-xs font-mono tabular-nums text-[#524F49] mt-1">
                              Total {item.totalQty} · Alloc {allocated} ·{' '}
                              <span
                                className={
                                  available < 0
                                    ? 'text-[#9B342B] font-medium'
                                    : available === 0
                                    ? 'text-[#8F5A1B] font-medium'
                                    : 'text-[#2E6A45]'
                                }
                              >
                                Avail {available}
                              </span>
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="min-h-[44px] px-2 text-xs font-medium text-[#8F5A1B] shrink-0 cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>

                      {isExpanded ? (
                        <div className="pl-5 pb-3.5 space-y-2">
                          {item.notes ? (
                            <p className="text-xs text-[#524F49] leading-relaxed">{item.notes}</p>
                          ) : null}
                          {itemLinks.length === 0 ? (
                            <p className="text-xs text-[#68645D]">Not assigned to any event yet.</p>
                          ) : (
                            <div className="space-y-1">
                              {itemLinks.map((l) => {
                                const evt = eventById.get(l.eventId);
                                return (
                                  <div
                                    key={l.id}
                                    className="flex items-center justify-between gap-2 text-xs py-1 border-t border-[#EAE7E1]"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => onOpenEvent(l.eventId)}
                                      className="min-h-[36px] text-[#8F5A1B] font-medium cursor-pointer"
                                    >
                                      {evt?.name ?? 'Event'} ({evt?.dateLabel ?? 'xx'})
                                    </button>
                                    <span className="font-mono tabular-nums text-[#524F49]">
                                      {l.assignedQty} · {l.packedQty} packed · {l.returnedQty} ret
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add Item'}
        footer={
          <div className="flex items-center justify-between gap-3">
            {editing ? (
              <button
                type="button"
                onClick={() => {
                  onDeleteItem(editing.id);
                  setSheetOpen(false);
                }}
                className="min-h-[44px] text-xs text-[#9B342B] cursor-pointer"
              >
                Delete
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setSheetOpen(false)} className={hairlineBtnCls}>
                Cancel
              </button>
              <button type="submit" form="inv-form" className={inkActionBtnCls}>
                Save
              </button>
            </div>
          </div>
        }
      >
        <form id="inv-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="inv-name" className={labelCls}>
              Fixture / Item name
            </label>
            <input
              id="inv-name"
              type="text"
              value={fName}
              onChange={(e) => setFName(e.target.value)}
              maxLength={140}
              placeholder="Robe MegaPointe"
              className={inputCls}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="inv-cat" className={labelCls}>
                Category
              </label>
              <select
                id="inv-cat"
                value={fCategory}
                onChange={(e) => setFCategory(e.target.value as InventoryCategory)}
                className={inputCls}
              >
                {INVENTORY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="inv-qty" className={labelCls}>
                Total stock
              </label>
              <input
                id="inv-qty"
                type="number"
                min={0}
                max={100000}
                value={fTotalQty}
                onChange={(e) => setFTotalQty(Number(e.target.value))}
                className={`${inputCls} font-mono tabular-nums`}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="inv-unit" className={labelCls}>
                Unit
              </label>
              <input
                id="inv-unit"
                type="text"
                value={fUnit}
                onChange={(e) => setFUnit(e.target.value)}
                maxLength={24}
                placeholder="units, kits"
                className={inputCls}
                required
              />
            </div>
            <div>
              <label htmlFor="inv-loc" className={labelCls}>
                Warehouse bay
              </label>
              <input
                id="inv-loc"
                type="text"
                value={fLocation}
                onChange={(e) => setFLocation(e.target.value)}
                maxLength={120}
                placeholder="Rack A"
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label htmlFor="inv-notes" className={labelCls}>
              Notes
            </label>
            <textarea
              id="inv-notes"
              rows={2}
              value={fNotes}
              onChange={(e) => setFNotes(e.target.value)}
              maxLength={1000}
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
