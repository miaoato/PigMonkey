import React, { useEffect, useState } from 'react';
import {
  CategoryOption,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  MONTHS,
  TransactionItem,
  TransactionType,
  formatSignedNet,
} from '../data/pocketPetsData';
import { ResilientImage } from './ResilientImage';

interface QuickAddSheetProps {
  isOpen: boolean;
  initialMode: TransactionType;
  selectedMonth: string;
  netBalance: number;
  onClose: () => void;
  onSave: (tx: Omit<TransactionItem, 'id'>) => Promise<void>;
}

export const QuickAddSheet: React.FC<QuickAddSheetProps> = ({
  isOpen,
  initialMode,
  selectedMonth,
  netBalance,
  onClose,
  onSave,
}) => {
  const [mode, setMode] = useState<TransactionType>(initialMode);
  const [rawAmount, setRawAmount] = useState('45.00');
  const [isDefaultAmount, setIsDefaultAmount] = useState(true);
  const [selectedCat, setSelectedCat] = useState<CategoryOption>(
    initialMode === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
  );
  const [customNote, setCustomNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setSelectedCat(
        initialMode === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
      );
      setRawAmount('45.00');
      setIsDefaultAmount(true);
      setCustomNote('');
    }
  }, [isOpen, initialMode]);

  const handleModeSwitch = (nextMode: TransactionType) => {
    setMode(nextMode);
    setSelectedCat(
      nextMode === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
    );
  };

  const pressKey = (k: string) => {
    setRawAmount((prev) => {
      let base = isDefaultAmount ? '' : prev;
      if (isDefaultAmount) setIsDefaultAmount(false);
      if (k === '.' && base.includes('.')) return prev;
      if (k === '.' && base === '') return '0.';
      if (base.length >= 8) return base;
      const parts = base.split('.');
      if (parts[1] && parts[1].length >= 2) return base;
      return base + k;
    });
  };

  const backspace = () => {
    setIsDefaultAmount(false);
    setRawAmount((prev) => prev.slice(0, -1));
  };

  const handleSubmit = async () => {
    const parsed = parseFloat(rawAmount || '0');
    if (!Number.isFinite(parsed) || parsed <= 0 || saving) return;

    setSaving(true);
    try {
      const monthMeta = MONTHS.find((m) => m.key === selectedMonth) ?? MONTHS[2];
      const now = new Date();
      const timeLabel = now.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });

      const dateKey =
        selectedMonth === '2026-12'
          ? '2026-12-15'
          : selectedMonth === '2026-11'
          ? '2026-11-28'
          : '2026-10-30';

      const dateLabel =
        selectedMonth === '2026-12'
          ? 'Today · Dec 15'
          : monthMeta.label;

      await onSave({
        type: mode,
        category: selectedCat.categoryKey,
        title: customNote.trim() || selectedCat.defaultNote,
        amount: Math.round(parsed * 100) / 100,
        monthKey: selectedMonth,
        dateKey,
        dateLabel,
        timeLabel,
        petFormLabel: selectedCat.petFormLabel,
        icon: selectedCat.icon,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  // Physical keyboard shortcuts when open
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) {
        if (e.key === 'Escape') onClose();
        return;
      }
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key >= '0' && e.key <= '9') {
        pressKey(e.key);
      } else if (e.key === '.') {
        pressKey('.');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        backspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  const categories =
    mode === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const monthMeta = MONTHS.find((m) => m.key === selectedMonth) ?? MONTHS[2];
  const displayValue = rawAmount || '0';
  const prefix = mode === 'income' ? '+$' : '-$';
  const numericValid = parseFloat(displayValue) > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-ink-outline/45 backdrop-blur-xs flex flex-col justify-end sm:justify-center items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Add Transaction"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[430px] flex flex-col justify-end">
        {/* Top Peek Header */}
        <div className="px-page-margin pt-gutter-lg pb-gutter-sm flex items-center justify-between">
          <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-surface-container-lowest/90 border-2 border-ink-outline font-headline text-label-sm text-on-surface tabular-nums">
            {monthMeta.label} · Net {formatSignedNet(netBalance)}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close transaction sheet"
            className="w-9 h-9 rounded-full bg-surface-container-lowest text-on-surface border-2 border-ink-outline border-b-4 inline-flex items-center justify-center active:translate-y-0.5 active:border-b-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Bottom Sheet Container */}
        <div className="rounded-t-xl sm:rounded-b-xl bg-surface border-t-2 sm:border-2 border-x-2 border-ink-outline px-page-margin pt-gutter-md pb-gutter-xl flex flex-col gap-gutter-md max-h-[88vh] overflow-y-auto">
          {/* Grabber Handle */}
          <div className="w-12 h-1.5 rounded-full bg-outline-variant mx-auto shrink-0" />

          {/* Segmented Toggle: Feed Pig vs Spoil Monkey */}
          <div
            role="tablist"
            aria-label="Transaction Type"
            className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-full bg-surface-container border-2 border-ink-outline"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'income'}
              onClick={() => handleModeSwitch('income')}
              className={`inline-flex items-center justify-center gap-gutter-xs py-gutter-sm px-gutter-md rounded-full font-headline text-label-lg transition-colors duration-120 cursor-pointer whitespace-nowrap ${
                mode === 'income'
                  ? 'bg-primary-container text-on-primary-container border-2 border-ink-outline'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                savings
              </span>
              <span>Feed Pig</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'expense'}
              onClick={() => handleModeSwitch('expense')}
              className={`inline-flex items-center justify-center gap-gutter-xs py-gutter-sm px-gutter-md rounded-full font-headline text-label-lg transition-colors duration-120 cursor-pointer whitespace-nowrap ${
                mode === 'expense'
                  ? 'bg-secondary-container text-on-secondary-container border-2 border-ink-outline'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                shopping_bag
              </span>
              <span>Spoil Monkey</span>
            </button>
          </div>

          {/* Live Pet Mini-Preview Card */}
          <div
            className={`rounded-lg border-2 border-ink-outline p-gutter-md flex items-center gap-gutter-md ${
              mode === 'income'
                ? 'bg-piggy-pink-soft text-on-primary-container'
                : 'bg-monkey-yellow-soft text-on-secondary-container'
            }`}
          >
            <ResilientImage
              src={selectedCat.imageUrl}
              alt={selectedCat.petTitle}
              className="w-14 h-14 rounded-DEFAULT object-cover border-2 border-ink-outline shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="font-headline text-label-lg truncate">
                {selectedCat.petTitle}
              </p>
              <p className="font-body text-body-md text-pretty">
                {selectedCat.petDesc}
              </p>
            </div>
          </div>

          {/* Amount Display + Optional Note */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="rounded-lg bg-surface-container-lowest border-2 border-ink-outline py-gutter-sm px-gutter-lg flex items-center justify-between">
              <span
                className={`font-headline text-headline-lg ${
                  mode === 'income' ? 'text-primary' : 'text-secondary'
                }`}
              >
                {prefix}
              </span>
              <span className="font-display text-[30px] leading-[36px] font-bold text-on-surface tabular-nums">
                {displayValue}
              </span>
            </div>

            <input
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              maxLength={48}
              placeholder={`Note (e.g. ${selectedCat.defaultNote})`}
              aria-label="Transaction note"
              className="w-full rounded-DEFAULT bg-surface-container-lowest border-2 border-ink-outline px-gutter-md py-gutter-xs font-body text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Horizontal Scrollable Category Grid */}
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-label text-label-sm text-on-surface-variant">
              Choose Category
            </p>
            <div className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs no-scrollbar">
              {categories.map((cat) => {
                const isSelected = selectedCat.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCat(cat)}
                    className={`shrink-0 flex flex-col items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-DEFAULT border-2 border-ink-outline transition-colors cursor-pointer ${
                      isSelected
                        ? mode === 'income'
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-secondary-container text-on-secondary-container'
                        : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {cat.icon}
                    </span>
                    <span className="font-headline text-label-sm whitespace-nowrap">
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Playful Tactile Numeric Keypad */}
          <div className="grid grid-cols-3 gap-gutter-sm">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => pressKey(digit)}
                className="h-12 rounded-DEFAULT bg-surface-container-lowest border-2 border-ink-outline border-b-4 font-headline text-headline-md text-on-surface active:translate-y-0.5 active:border-b-2 cursor-pointer"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => pressKey('.')}
              className="h-12 rounded-DEFAULT bg-surface-container border-2 border-ink-outline border-b-4 font-headline text-headline-md text-on-surface active:translate-y-0.5 active:border-b-2 cursor-pointer"
            >
              .
            </button>
            <button
              type="button"
              onClick={() => pressKey('0')}
              className="h-12 rounded-DEFAULT bg-surface-container-lowest border-2 border-ink-outline border-b-4 font-headline text-headline-md text-on-surface active:translate-y-0.5 active:border-b-2 cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={backspace}
              aria-label="Delete digit"
              className="h-12 rounded-DEFAULT bg-surface-container border-2 border-ink-outline border-b-4 font-headline text-headline-md text-on-surface inline-flex items-center justify-center active:translate-y-0.5 active:border-b-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">
                backspace
              </span>
            </button>
          </div>

          {/* Primary Save CTA */}
          <button
            type="button"
            disabled={!numericValid || saving}
            onClick={handleSubmit}
            className={`w-full py-gutter-md rounded-full border-2 border-ink-outline border-b-4 font-headline text-title-md inline-flex items-center justify-center gap-gutter-sm active:translate-y-0.5 active:border-b-2 transition-transform cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              mode === 'income'
                ? 'bg-primary-container text-on-primary-container'
                : 'bg-secondary-container text-on-secondary-container'
            }`}
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              {mode === 'income' ? 'savings' : 'shopping_bag'}
            </span>
            <span>
              {saving
                ? 'Saving...'
                : `${mode === 'income' ? 'Feed Pig' : 'Spoil Monkey'} ${prefix}${displayValue}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
