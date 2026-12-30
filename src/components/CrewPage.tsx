import React, { useMemo, useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';
import { Sheet, hairlineBtnCls, inkActionBtnCls, inputCls, labelCls } from './Sheet';
import {
  CREW_DEPARTMENTS,
  CREW_STATUSES,
  LIMITS,
  makeId,
  sanitizeText,
} from '../lib/validation';
import type { CrewDepartment, CrewMember, CrewStatus, StudioEvent } from '../types/models';

interface CrewPageProps {
  crew: CrewMember[];
  events: StudioEvent[];
  onSaveCrew: (member: CrewMember) => void;
  onDeleteCrew: (crewId: string) => void;
  onOpenEvent: (eventId: string) => void;
}

export function CrewPage({
  crew,
  events,
  onSaveCrew,
  onDeleteCrew,
  onOpenEvent,
}: CrewPageProps) {
  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState<'All' | CrewDepartment>('All');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<CrewMember | null>(null);
  const [formError, setFormError] = useState('');

  // Form state
  const [fName, setFName] = useState('');
  const [fRole, setFRole] = useState('');
  const [fDept, setFDept] = useState<CrewDepartment>('Tech');
  const [fStatus, setFStatus] = useState<CrewStatus>('Available');
  const [fEventIds, setFEventIds] = useState<string[]>([]);
  const [fPhone, setFPhone] = useState('');
  const [fEmail, setFEmail] = useState('');
  const [fNotes, setFNotes] = useState('');

  const eventById = useMemo(() => {
    const map = new Map<string, StudioEvent>();
    for (const e of events) map.set(e.id, e);
    return map;
  }, [events]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return crew
      .filter((m) => (deptFilter === 'All' ? true : m.department === deptFilter))
      .filter((m) =>
        q
          ? m.name.toLowerCase().includes(q) ||
            m.role.toLowerCase().includes(q) ||
            m.department.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [crew, deptFilter, query]);

  const openCreate = () => {
    setEditing(null);
    setFName('');
    setFRole('');
    setFDept('Tech');
    setFStatus('Available');
    setFEventIds([]);
    setFPhone('');
    setFEmail('');
    setFNotes('');
    setFormError('');
    setSheetOpen(true);
  };

  const openEdit = (member: CrewMember) => {
    setEditing(member);
    setFName(member.name);
    setFRole(member.role);
    setFDept(member.department);
    setFStatus(member.status);
    setFEventIds(member.assignedEventIds);
    setFPhone(member.contact?.phone ?? '');
    setFEmail(member.contact?.email ?? '');
    setFNotes(member.notes);
    setFormError('');
    setSheetOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const name = sanitizeText(fName, LIMITS.crewName);
    const role = sanitizeText(fRole, LIMITS.crewRole);
    if (!name || !role) {
      setFormError('Name and role are required.');
      return;
    }
    onSaveCrew({
      id: editing?.id || makeId('crew'),
      name,
      role,
      department: fDept,
      status: fStatus,
      assignedEventIds: fEventIds.slice(0, LIMITS.crewAssignedEventIds),
      notes: sanitizeText(fNotes, LIMITS.crewNotes),
      contact: {
        phone: sanitizeText(fPhone, LIMITS.crewPhone),
        email: sanitizeText(fEmail, LIMITS.crewEmail),
        emergencyNote: editing?.contact?.emergencyNote ?? '',
      },
      updatedAt: new Date().toISOString(),
    });
    setSheetOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3 border-b border-[#CCC7BE] pb-3.5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1B1A17]">Crew</h1>
          <p className="text-xs text-[#68645D] mt-0.5 font-mono tabular-nums">
            {crew.length} members · {crew.filter((c) => c.status === 'Booked').length} booked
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
            placeholder="Search name or role"
            aria-label="Search crew"
            className="w-full min-h-[44px] pl-6 bg-transparent border-b border-[#E2DFD9] focus:border-[#8F5A1B] focus:outline-none text-sm text-[#1B1A17] placeholder:text-[#8E8980] rounded-none"
          />
        </div>

        <div className="flex items-center gap-4 overflow-x-auto border-b border-[#E2DFD9]">
          {(['All', ...CREW_DEPARTMENTS] as const).map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setDeptFilter(dept)}
              className={`min-h-[44px] text-xs border-b-2 -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                deptFilter === dept
                  ? 'border-[#8F5A1B] text-[#1B1A17] font-medium'
                  : 'border-transparent text-[#68645D]'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 border-b border-[#E2DFD9]">
          <p className="text-sm text-[#524F49]">
            {crew.length === 0 ? 'No crew members yet.' : 'No crew members match your filter.'}
          </p>
        </div>
      ) : (
        <div className="border-t border-[#E2DFD9]">
          {filtered.map((member) => {
            const assignedEvents = member.assignedEventIds
              .map((id) => eventById.get(id))
              .filter((e): e is StudioEvent => Boolean(e));

            return (
              <div
                key={member.id}
                className="py-3.5 border-b border-[#E2DFD9] flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => openEdit(member)}
                    className="text-[15px] font-semibold text-[#1B1A17] active:text-[#8F5A1B] text-left cursor-pointer"
                  >
                    {member.name}
                  </button>
                  <p className="text-xs text-[#68645D] mt-0.5">
                    {member.role} · {member.department} ·{' '}
                    <span
                      className={
                        member.status === 'Booked'
                          ? 'text-[#8F5A1B] font-medium'
                          : member.status === 'Available'
                          ? 'text-[#2E6A45]'
                          : 'text-[#68645D]'
                      }
                    >
                      {member.status}
                    </span>
                  </p>

                  {assignedEvents.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-[#524F49] mt-1">
                      {assignedEvents.map((evt, idx) => (
                        <React.Fragment key={evt.id}>
                          {idx > 0 ? (
                            <span aria-hidden="true" className="text-[#CCC7BE]">
                              ·
                            </span>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => onOpenEvent(evt.id)}
                            className="text-[#8F5A1B] hover:underline cursor-pointer"
                          >
                            {evt.name}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  ) : null}

                  {member.contact?.phone ? (
                    <a
                      href={`tel:${member.contact.phone}`}
                      className="inline-block font-mono text-xs text-[#524F49] mt-1 hover:underline"
                    >
                      {member.contact.phone}
                    </a>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => openEdit(member)}
                  className="min-h-[44px] px-2 text-xs font-medium text-[#8F5A1B] shrink-0 cursor-pointer"
                >
                  Edit
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add Crew Member'}
        footer={
          <div className="flex items-center justify-between gap-3">
            {editing ? (
              <button
                type="button"
                onClick={() => {
                  onDeleteCrew(editing.id);
                  setSheetOpen(false);
                }}
                className="min-h-[44px] text-xs text-[#9B342B] cursor-pointer"
              >
                Remove
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setSheetOpen(false)} className={hairlineBtnCls}>
                Cancel
              </button>
              <button type="submit" form="crew-form" className={inkActionBtnCls}>
                Save
              </button>
            </div>
          </div>
        }
      >
        <form id="crew-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="crew-name" className={labelCls}>
              Full name
            </label>
            <input
              id="crew-name"
              type="text"
              value={fName}
              onChange={(e) => setFName(e.target.value)}
              maxLength={120}
              className={inputCls}
              required
            />
          </div>
          <div>
            <label htmlFor="crew-role" className={labelCls}>
              Role
            </label>
            <input
              id="crew-role"
              type="text"
              value={fRole}
              onChange={(e) => setFRole(e.target.value)}
              maxLength={80}
              placeholder="Console Operator, Rigger"
              className={inputCls}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="crew-dept" className={labelCls}>
                Department
              </label>
              <select
                id="crew-dept"
                value={fDept}
                onChange={(e) => setFDept(e.target.value as CrewDepartment)}
                className={inputCls}
              >
                {CREW_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="crew-status" className={labelCls}>
                Status
              </label>
              <select
                id="crew-status"
                value={fStatus}
                onChange={(e) => setFStatus(e.target.value as CrewStatus)}
                className={inputCls}
              >
                {CREW_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="crew-phone" className={labelCls}>
                Phone (optional)
              </label>
              <input
                id="crew-phone"
                type="tel"
                value={fPhone}
                onChange={(e) => setFPhone(e.target.value)}
                maxLength={40}
                placeholder="+91 ..."
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label htmlFor="crew-email" className={labelCls}>
                Email (optional)
              </label>
              <input
                id="crew-email"
                type="email"
                value={fEmail}
                onChange={(e) => setCEmailSafe(setFEmail, e.target.value)}
                maxLength={160}
                className={inputCls}
              />
            </div>
          </div>

          {events.length > 0 ? (
            <div>
              <p className={labelCls}>Assigned events</p>
              <div className="border-t border-[#E2DFD9]">
                {events.map((evt) => {
                  const checked = fEventIds.includes(evt.id);
                  return (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() =>
                        setFEventIds((prev) =>
                          checked ? prev.filter((id) => id !== evt.id) : [...prev, evt.id]
                        )
                      }
                      className="w-full min-h-[44px] py-2 border-b border-[#E2DFD9] flex items-center justify-between text-sm text-left cursor-pointer"
                    >
                      <span>
                        {evt.name}{' '}
                        <span className="font-mono text-xs text-[#68645D]">({evt.dateLabel})</span>
                      </span>
                      {checked ? <Check className="w-4 h-4 text-[#8F5A1B]" /> : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div>
            <label htmlFor="crew-notes" className={labelCls}>
              Notes
            </label>
            <textarea
              id="crew-notes"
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

function setCEmailSafe(setter: (v: string) => void, val: string) {
  setter(val);
}
