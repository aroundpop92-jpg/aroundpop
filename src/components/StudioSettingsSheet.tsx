import React, { useEffect, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { Sheet, hairlineBtnCls, inputCls, labelCls } from './Sheet';
import { LIMITS, sanitizeText } from '../lib/validation';

interface StudioSettingsSheetProps {
  open: boolean;
  onClose: () => void;
  studioName: string;
  onRenameStudio: (name: string) => void;
  onResetStarter: () => void;
}

export function StudioSettingsSheet({
  open,
  onClose,
  studioName,
  onRenameStudio,
  onResetStarter,
}: StudioSettingsSheetProps) {
  const [name, setName] = useState(studioName);
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (open) {
      setName(studioName);
      setConfirmReset(false);
      setNotice('');
    }
  }, [open, studioName]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeText(name, LIMITS.workspaceName);
    if (!clean) return;
    onRenameStudio(clean);
    setNotice('Studio name updated.');
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Studio Settings"
      subtitle="Saved automatically on this device"
      footer={
        <div className="flex items-center justify-end">
          <button type="button" onClick={onClose} className={hairlineBtnCls}>
            Done
          </button>
        </div>
      }
    >
      <form onSubmit={handleSave} className="pb-4 border-b border-[#E2DFD9]">
        <label htmlFor="studio-rename-input" className={labelCls}>
          Company name
        </label>
        <div className="flex items-end gap-3">
          <input
            id="studio-rename-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={LIMITS.workspaceName}
            placeholder="Your lighting studio"
            className={inputCls}
          />
          <button type="submit" disabled={!name.trim()} className={hairlineBtnCls}>
            Save
          </button>
        </div>
        {notice ? <p className="text-xs text-[#2E6A45] mt-2">{notice}</p> : null}
      </form>

      {typeof window !== 'undefined' && window.location.protocol !== 'file:' ? (
        <div className="space-y-2.5 pb-4 border-b border-[#E2DFD9]">
          <p className="text-xs font-medium text-[#68645D]">Offline copy</p>
          <p className="text-xs text-[#524F49] leading-relaxed">
            Download the app as a single file (rename to index.html inside a folder to drop straight onto Netlify).
          </p>
          <a
            href="/poparound.html"
            download="poparound.html"
            className="min-h-[44px] px-3.5 border border-[#8F5A1B] text-[#8F5A1B] hover:bg-[#8F5A1B]/5 text-xs font-medium inline-flex items-center gap-2"
          >
            <Download className="w-3.5 h-3.5 stroke-[1.7]" />
            <span>Download poparound.html</span>
          </a>
        </div>
      ) : null}

      <div className="space-y-3">
        <p className="text-xs font-medium text-[#68645D]">Starter schedule</p>
        <p className="text-xs text-[#524F49] leading-relaxed">
          Restore the default Jodhpur and Ahmedabad events (date xx), lighting rig,
          crew roster, and attached documents.
        </p>
        {confirmReset ? (
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onResetStarter();
                setConfirmReset(false);
                onClose();
              }}
              className="min-h-[44px] px-4 border border-[#9B342B] text-[#9B342B] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              Confirm reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[44px] px-3 text-xs text-[#68645D] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[44px] px-3.5 border border-[#CCC7BE] hover:border-[#1B1A17] text-xs font-medium text-[#1B1A17] inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 stroke-[1.7]" />
            <span>Reset starter data</span>
          </button>
        )}
      </div>
    </Sheet>
  );
}
