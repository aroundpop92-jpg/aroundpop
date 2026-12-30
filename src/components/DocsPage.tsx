import React, { useMemo, useRef, useState } from 'react';
import { Download, ExternalLink, Search, Upload } from 'lucide-react';
import { Sheet, hairlineBtnCls, inkActionBtnCls, inputCls, labelCls } from './Sheet';
import {
  DOC_TYPES,
  isValidUrl,
  LIMITS,
  makeId,
  sanitizeText,
} from '../lib/validation';
import type { DocLink, DocType, StudioEvent } from '../types/models';

interface DocsPageProps {
  docs: DocLink[];
  events: StudioEvent[];
  onSaveDoc: (doc: DocLink) => void;
  onDeleteDoc: (docId: string) => void;
  onOpenEvent: (eventId: string) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocsPage({
  docs,
  events,
  onSaveDoc,
  onDeleteDoc,
  onOpenEvent,
}: DocsPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [eventFilter, setEventFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<'All' | DocType>('All');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<DocLink | null>(null);
  const [formError, setFormError] = useState('');

  // Form state
  const [fTitle, setFTitle] = useState('');
  const [fFileName, setFFileName] = useState('');
  const [fFileSize, setFFileSize] = useState('');
  const [fFileDataUrl, setFFileDataUrl] = useState<string | undefined>(undefined);
  const [fUrl, setFUrl] = useState('');
  const [fType, setFType] = useState<DocType>('Plot');
  const [fEventId, setFEventId] = useState('');
  const [fNotes, setFNotes] = useState('');

  const eventById = useMemo(() => {
    const map = new Map<string, StudioEvent>();
    for (const e of events) map.set(e.id, e);
    return map;
  }, [events]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs
      .filter((d) => {
        if (eventFilter === 'ALL') return true;
        if (eventFilter === 'GENERAL') return !d.eventId;
        return d.eventId === eventFilter;
      })
      .filter((d) => (typeFilter === 'All' ? true : d.docType === typeFilter))
      .filter((d) =>
        q
          ? d.title.toLowerCase().includes(q) ||
            (d.fileName?.toLowerCase().includes(q) ?? false) ||
            d.notes.toLowerCase().includes(q) ||
            d.docType.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [docs, eventFilter, query, typeFilter]);

  const openCreate = () => {
    setEditing(null);
    setFTitle('');
    setFFileName('');
    setFFileSize('');
    setFFileDataUrl(undefined);
    setFUrl('');
    setFType('Plot');
    setFEventId(eventFilter !== 'ALL' && eventFilter !== 'GENERAL' ? eventFilter : '');
    setFNotes('');
    setFormError('');
    setSheetOpen(true);
  };

  const openEdit = (d: DocLink) => {
    setEditing(d);
    setFTitle(d.title);
    setFFileName(d.fileName ?? '');
    setFFileSize(d.fileSize ?? '');
    setFFileDataUrl(d.fileDataUrl);
    setFUrl(d.url ?? '');
    setFType(d.docType);
    setFEventId(d.eventId);
    setFNotes(d.notes);
    setFormError('');
    setSheetOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFFileName(file.name);
    setFFileSize(formatFileSize(file.size));
    if (!fTitle.trim()) {
      setFTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
    if (file.size <= 2 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFFileDataUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setFFileDataUrl(undefined);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const title = sanitizeText(fTitle, LIMITS.docTitle);
    if (!title) {
      setFormError('Document title is required.');
      return;
    }
    const cleanUrl = fUrl.trim();
    if (cleanUrl && !isValidUrl(cleanUrl)) {
      setFormError('Optional link must start with https:// or http://.');
      return;
    }
    onSaveDoc({
      id: editing?.id || makeId('doc'),
      title,
      url: cleanUrl || undefined,
      fileName: fFileName || undefined,
      fileSize: fFileSize || undefined,
      fileDataUrl: fFileDataUrl,
      docType: fType,
      eventId: fEventId,
      notes: sanitizeText(fNotes, LIMITS.docNotes),
      updatedAt: new Date().toISOString(),
    });
    setSheetOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3 border-b border-[#CCC7BE] pb-3.5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1B1A17]">Docs</h1>
          <p className="text-xs text-[#68645D] mt-0.5 font-mono tabular-nums">
            {docs.length} {docs.length === 1 ? 'file' : 'files'}
          </p>
        </div>

        <button type="button" onClick={openCreate} className={hairlineBtnCls}>
          <Upload className="w-4 h-4 stroke-[1.7]" />
          <span>Upload</span>
        </button>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8E8980] absolute left-0 top-1/2 -translate-y-1/2 stroke-[1.6]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search documents"
              aria-label="Search documents"
              className="w-full min-h-[44px] pl-6 bg-transparent border-b border-[#E2DFD9] focus:border-[#8F5A1B] focus:outline-none text-sm text-[#1B1A17] placeholder:text-[#8E8980] rounded-none"
            />
          </div>

          <select
            aria-label="Filter by type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | DocType)}
            className="min-h-[44px] px-2 bg-transparent border-b border-[#E2DFD9] text-xs text-[#1B1A17] cursor-pointer rounded-none"
          >
            <option value="All">All types</option>
            {DOC_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto border-b border-[#E2DFD9]">
          <button
            type="button"
            onClick={() => setEventFilter('ALL')}
            className={`min-h-[44px] text-xs border-b-2 -mb-px whitespace-nowrap shrink-0 cursor-pointer ${
              eventFilter === 'ALL'
                ? 'border-[#8F5A1B] text-[#1B1A17] font-medium'
                : 'border-transparent text-[#68645D]'
            }`}
          >
            All shows
          </button>
          <button
            type="button"
            onClick={() => setEventFilter('GENERAL')}
            className={`min-h-[44px] text-xs border-b-2 -mb-px whitespace-nowrap shrink-0 cursor-pointer ${
              eventFilter === 'GENERAL'
                ? 'border-[#8F5A1B] text-[#1B1A17] font-medium'
                : 'border-transparent text-[#68645D]'
            }`}
          >
            General
          </button>
          {events.map((evt) => (
            <button
              key={evt.id}
              type="button"
              onClick={() => setEventFilter(evt.id)}
              className={`min-h-[44px] text-xs border-b-2 -mb-px whitespace-nowrap shrink-0 cursor-pointer ${
                eventFilter === evt.id
                  ? 'border-[#8F5A1B] text-[#1B1A17] font-medium'
                  : 'border-transparent text-[#68645D]'
              }`}
            >
              {evt.name}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 border-b border-[#E2DFD9]">
          <p className="text-sm text-[#524F49]">
            {docs.length === 0 ? 'No documents uploaded yet.' : 'No documents match your filter.'}
          </p>
        </div>
      ) : (
        <div className="border-t border-[#E2DFD9]">
          {filtered.map((d) => {
            const linkedEvent = d.eventId ? eventById.get(d.eventId) : null;
            return (
              <div
                key={d.id}
                className="py-3.5 border-b border-[#E2DFD9] flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium text-[#1B1A17] truncate">{d.title}</p>
                  <p className="text-xs text-[#68645D] mt-0.5 flex flex-wrap items-center gap-x-1.5">
                    <span>{d.docType}</span>
                    <span aria-hidden="true" className="text-[#CCC7BE]">·</span>
                    {linkedEvent ? (
                      <button
                        type="button"
                        onClick={() => onOpenEvent(linkedEvent.id)}
                        className="text-[#8F5A1B] cursor-pointer"
                      >
                        {linkedEvent.name}
                      </button>
                    ) : (
                      <span>General</span>
                    )}
                    {d.fileSize ? (
                      <>
                        <span aria-hidden="true" className="text-[#CCC7BE]">·</span>
                        <span className="font-mono">{d.fileSize}</span>
                      </>
                    ) : null}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {d.fileDataUrl ? (
                    <a
                      href={d.fileDataUrl}
                      download={d.fileName || d.title}
                      aria-label={`Download ${d.title}`}
                      className="min-h-[44px] min-w-[40px] flex items-center justify-center text-[#8F5A1B]"
                    >
                      <Download className="w-4 h-4 stroke-[1.7]" />
                    </a>
                  ) : d.url ? (
                    <a
                      href={d.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${d.title}`}
                      className="min-h-[44px] min-w-[40px] flex items-center justify-center text-[#8F5A1B]"
                    >
                      <ExternalLink className="w-4 h-4 stroke-[1.7]" />
                    </a>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => openEdit(d)}
                    className="min-h-[44px] px-2 text-xs font-medium text-[#8F5A1B] shrink-0 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editing ? 'Edit Document' : 'Upload Document'}
        footer={
          <div className="flex items-center justify-between gap-3">
            {editing ? (
              <button
                type="button"
                onClick={() => {
                  onDeleteDoc(editing.id);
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
              <button type="submit" form="doc-form" className={inkActionBtnCls}>
                Save
              </button>
            </div>
          </div>
        }
      >
        <form id="doc-form" onSubmit={handleSave} className="space-y-4">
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
                {fFileName ? `${fFileName} (${fFileSize})` : 'Choose file to upload'}
              </span>
            </button>
          </div>
          <div>
            <label htmlFor="doc-title" className={labelCls}>
              Title
            </label>
            <input
              id="doc-title"
              type="text"
              value={fTitle}
              onChange={(e) => setFTitle(e.target.value)}
              maxLength={160}
              placeholder="Ahmedabad Lighting Plot"
              className={inputCls}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="doc-type" className={labelCls}>
                Type
              </label>
              <select
                id="doc-type"
                value={fType}
                onChange={(e) => setFType(e.target.value as DocType)}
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
              <label htmlFor="doc-event" className={labelCls}>
                Event
              </label>
              <select
                id="doc-event"
                value={fEventId}
                onChange={(e) => setFEventId(e.target.value)}
                className={inputCls}
              >
                <option value="">General</option>
                {events.map((evt) => (
                  <option key={evt.id} value={evt.id}>
                    {evt.name} ({evt.dateLabel})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="doc-notes" className={labelCls}>
              Notes (optional)
            </label>
            <textarea
              id="doc-notes"
              rows={2}
              value={fNotes}
              onChange={(e) => setFNotes(e.target.value)}
              maxLength={1500}
              className={`${inputCls} resize-none`}
            />
          </div>
          <div>
            <label htmlFor="doc-url" className={labelCls}>
              External link (optional)
            </label>
            <input
              id="doc-url"
              type="url"
              value={fUrl}
              onChange={(e) => setFUrl(e.target.value)}
              maxLength={1000}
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
    </div>
  );
}
