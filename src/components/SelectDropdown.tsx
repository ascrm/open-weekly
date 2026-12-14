'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  count?: number;
  dotClassName?: string;
}

interface SelectDropdownProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  leadingIcon?: React.ReactNode;
  align?: 'left' | 'right';
  fullWidth?: boolean;
  className?: string;
  triggerClassName?: string;
}

export function SelectDropdown({
  id,
  ariaLabel,
  value,
  options,
  onChange,
  leadingIcon,
  align = 'left',
  fullWidth = false,
  className = '',
  triggerClassName = '',
}: SelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : options[0];

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  useEffect(() => {
    if (!open || highlightedIndex < 0 || !listRef.current) {
      return;
    }
    const item = listRef.current.children[highlightedIndex] as HTMLElement | undefined;
    item?.scrollIntoView({ block: 'nearest' });
  }, [open, highlightedIndex]);

  function openMenu(initialIndex?: number) {
    if (options.length === 0) {
      return;
    }
    const fallbackIndex = selectedIndex >= 0 ? selectedIndex : 0;
    setHighlightedIndex(initialIndex ?? fallbackIndex);
    setOpen(true);
  }

  function commitSelection(nextValue: string) {
    onChange(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (!open) {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'Enter' ||
        e.key === ' '
      ) {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < options.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : options.length - 1
      );
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHighlightedIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setHighlightedIndex(options.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const target = options[highlightedIndex];
      if (target) {
        commitSelection(target.value);
      }
    }
  }

  return (
    <div
      ref={rootRef}
      className={`relative ${fullWidth ? 'w-full' : 'inline-block'} ${className}`}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`cursor-pointer inline-flex items-center justify-between gap-2 rounded-lg border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#151B23] px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-white/20 transition-colors ${
          fullWidth ? 'w-full' : ''
        } ${triggerClassName}`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {leadingIcon && (
            <span className="text-slate-400 dark:text-zinc-500 shrink-0" aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          {selectedOption?.dotClassName && (
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${selectedOption.dotClassName}`}
              aria-hidden="true"
            />
          )}
          <span className="truncate">{selectedOption?.label ?? ''}</span>
          {selectedOption?.count !== undefined && (
            <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-zinc-500 shrink-0">
              {selectedOption.count}
            </span>
          )}
        </span>

        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 dark:text-zinc-500 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute top-full mt-1.5 z-30 min-w-full w-max max-w-[260px] max-h-64 overflow-y-auto overscroll-contain rounded-xl border border-zinc-200 dark:border-white/[0.12] bg-white dark:bg-[#151B23] p-1 shadow-lg shadow-black/10 dark:shadow-black/45 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onMouseDown={(e) => {
                  // Prevent trigger blur before selection commits
                  e.preventDefault();
                }}
                onClick={() => commitSelection(opt.value)}
                className={`cursor-pointer flex items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                  isHighlighted
                    ? 'bg-zinc-100 dark:bg-white/[0.08] text-slate-900 dark:text-white'
                    : isSelected
                      ? 'text-slate-900 dark:text-zinc-100 font-medium'
                      : 'text-slate-600 dark:text-zinc-300'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {opt.dotClassName && (
                    <span
                      className={`h-2 w-2 rounded-full shrink-0 ${opt.dotClassName}`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{opt.label}</span>
                </span>

                <span className="flex items-center gap-2 shrink-0">
                  {opt.count !== undefined && (
                    <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-zinc-500">
                      {opt.count}
                    </span>
                  )}
                  <Check
                    className={`h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 ${
                      isSelected ? 'opacity-100' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
