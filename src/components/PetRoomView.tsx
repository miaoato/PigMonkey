import React, { useState } from 'react';
import {
  AppScreen,
  MONKEY_FORMS,
  MONKEY_SPEECH_LINES,
  PET_IMAGES,
  PIG_FORMS,
  PIG_SPEECH_LINES,
  TransactionItem,
  formatMoney,
} from '../data/pocketPetsData';
import { ResilientImage } from './ResilientImage';

interface PetRoomViewProps {
  allTransactions: TransactionItem[];
  monthTransactions: TransactionItem[];
  totalIncome: number;
  totalExpense: number;
  equippedPigForm: string;
  equippedMonkeyForm: string;
  lastReaction: { pet: 'pig' | 'monkey'; text: string } | null;
  onEquipForm: (pet: 'pig' | 'monkey', formId: string) => void;
  onOpenWardrobe: () => void;
  onNavigate: (screen: AppScreen) => void;
  onOpenQuickAdd: (initialMode?: 'income' | 'expense') => void;
}

export const PetRoomView: React.FC<PetRoomViewProps> = ({
  allTransactions,
  monthTransactions,
  totalIncome,
  totalExpense,
  equippedPigForm,
  equippedMonkeyForm,
  lastReaction,
  onEquipForm,
  onOpenWardrobe,
  onNavigate,
  onOpenQuickAdd,
}) => {
  const [pigIdx, setPigIdx] = useState(0);
  const [monkeyIdx, setMonkeyIdx] = useState(0);
  const [pigBounce, setPigBounce] = useState(false);
  const [monkeyBounce, setMonkeyBounce] = useState(false);

  const pigForm =
    PIG_FORMS.find((f) => f.id === equippedPigForm) ?? PIG_FORMS[0];
  const monkeyForm =
    MONKEY_FORMS.find((f) => f.id === equippedMonkeyForm) ?? MONKEY_FORMS[0];

  const unlockedPigForms = PIG_FORMS.filter((form) => {
    if (form.baseUnlocked) return true;
    const matching = allTransactions.filter((t) =>
      form.categoryMatch.includes(t.category)
    );
    const current =
      form.targetType === 'count'
        ? matching.length
        : matching.reduce((sum, t) => sum + t.amount, 0);
    return current >= form.targetValue;
  });

  const unlockedMonkeyForms = MONKEY_FORMS.filter((form) => {
    if (form.baseUnlocked) return true;
    const matching = allTransactions.filter((t) =>
      form.categoryMatch.includes(t.category)
    );
    const current =
      form.targetType === 'count'
        ? matching.length
        : matching.reduce((sum, t) => sum + t.amount, 0);
    return current >= form.targetValue;
  });

  const cycleUnlockedOutfit = (pet: 'pig' | 'monkey') => {
    const list = pet === 'pig' ? unlockedPigForms : unlockedMonkeyForms;
    if (list.length <= 1) {
      onOpenWardrobe();
      return;
    }
    const currentId = pet === 'pig' ? pigForm.id : monkeyForm.id;
    const idx = list.findIndex((f) => f.id === currentId);
    const next = list[(idx + 1) % list.length];
    onEquipForm(pet, next.id);
    if (pet === 'pig') {
      setPigBounce(true);
      setTimeout(() => setPigBounce(false), 260);
    } else {
      setMonkeyBounce(true);
      setTimeout(() => setMonkeyBounce(false), 260);
    }
  };

  const pigSpeech =
    lastReaction?.pet === 'pig'
      ? lastReaction.text
      : PIG_SPEECH_LINES[pigIdx];
  const monkeySpeech =
    lastReaction?.pet === 'monkey'
      ? lastReaction.text
      : MONKEY_SPEECH_LINES[monkeyIdx];

  const cycleSpeech = (pet: 'pig' | 'monkey') => {
    if (pet === 'pig') {
      setPigIdx((prev) => (prev + 1) % PIG_SPEECH_LINES.length);
      setPigBounce(true);
      setTimeout(() => setPigBounce(false), 260);
    } else {
      setMonkeyIdx((prev) => (prev + 1) % MONKEY_SPEECH_LINES.length);
      setMonkeyBounce(true);
      setTimeout(() => setMonkeyBounce(false), 260);
    }
  };

  // Show the latest day's transactions in Today's Log (sorted by dateKey desc)
  const sorted = [...monthTransactions].sort((a, b) =>
    b.dateKey.localeCompare(a.dateKey)
  );
  const latestDateKey = sorted[0]?.dateKey;
  const todaysEntries = latestDateKey
    ? sorted.filter((t) => t.dateKey === latestDateKey)
    : [];

  return (
    <main className="flex-1 px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-6 items-start">
      {/* Left Column: Dual-Pet Room + Summary Pills */}
      <div className="lg:col-span-7 flex flex-col gap-gutter-md">
        <section className="relative rounded-xl bg-surface-container-low border-2 border-ink-outline border-b-4 overflow-hidden">
          {/* Room Top Quick Strip */}
          <div className="px-gutter-md pt-gutter-md pb-gutter-xs flex items-center justify-between gap-gutter-sm">
            <button
              type="button"
              onClick={onOpenWardrobe}
              title="Tap to switch Pig outfit in Wardrobe"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-piggy-pink-soft text-on-primary-container border-2 border-ink-outline font-headline text-label-sm whitespace-nowrap truncate max-w-[38%] cursor-pointer hover:brightness-95 active:scale-95 transition-transform"
            >
              {pigForm.shortTag}
            </button>

            <button
              type="button"
              onClick={onOpenWardrobe}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-surface-container-lowest text-on-surface border-2 border-ink-outline font-headline text-label-sm hover:bg-surface-container active:translate-y-0.5 transition-all duration-120 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-[14px]"
                aria-hidden="true"
              >
                checkroom
              </span>
              <span>Closet</span>
            </button>

            <button
              type="button"
              onClick={onOpenWardrobe}
              title="Tap to switch Monkey outfit in Wardrobe"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-monkey-yellow-soft text-on-secondary-container border-2 border-ink-outline font-headline text-label-sm whitespace-nowrap truncate max-w-[38%] cursor-pointer hover:brightness-95 active:scale-95 transition-transform"
            >
              {monkeyForm.shortTag}
            </button>
          </div>

          {/* Interactive Speech Bubbles Row */}
          <div className="px-gutter-md py-gutter-xs grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => cycleSpeech('pig')}
              className="text-left p-gutter-sm rounded-md bg-surface-container-lowest border-2 border-ink-outline transition-transform duration-120 active:scale-95 cursor-pointer hover:bg-piggy-pink-soft/40"
            >
              <p className="font-headline text-label-sm text-on-primary-container text-pretty">
                {pigSpeech}
              </p>
            </button>

            <button
              type="button"
              onClick={() => cycleSpeech('monkey')}
              className="text-left p-gutter-sm rounded-md bg-surface-container-lowest border-2 border-ink-outline transition-transform duration-120 active:scale-95 cursor-pointer hover:bg-monkey-yellow-soft/40"
            >
              <p className="font-headline text-label-sm text-on-secondary-container text-pretty">
                {monkeySpeech}
              </p>
            </button>
          </div>

          {/* Interactive Dynamic Living Room Stage */}
          <div className="px-gutter-sm pb-gutter-sm">
            <div className="relative w-full h-56 sm:h-64 lg:h-72 rounded-lg border-2 border-ink-outline overflow-hidden bg-surface-container">
              {/* Cozy Sunlit Room Backdrop */}
              <ResilientImage
                src={PET_IMAGES.petRoomStageBg}
                alt="Cozy sunlit PocketPets living room"
                className="w-full h-full object-cover"
                fallbackIcon="cottage"
                fallbackLabel="Cozy Room"
              />

              {/* Subtle warm vignette at bottom for depth */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink-outline/15 to-transparent"
              />

              {/* Dynamic Equipped Pets positioned over the left & right cozy seats */}
              <div className="absolute inset-0 flex items-end justify-between px-4 sm:px-8 lg:px-10 pb-3 sm:pb-4 pointer-events-none">
                {/* Left Pet: Equipped Income Pig */}
                <div
                  className={`pointer-events-auto flex flex-col items-center gap-1.5 transition-transform duration-200 ${
                    pigBounce ? '-translate-y-2 scale-105' : 'hover:-translate-y-1'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => cycleSpeech('pig')}
                    aria-label={`${pigForm.name} — tap to chat`}
                    className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-2xl border-[3px] border-ink-outline bg-piggy-pink-soft shadow-[0_4px_0_#3A2D2F] overflow-hidden cursor-pointer"
                  >
                    <ResilientImage
                      src={pigForm.imageUrl}
                      alt={pigForm.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => cycleUnlockedOutfit('pig')}
                    title="Tap to swap unlocked Pig outfit"
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-piggy-pink-soft text-on-primary-container border-2 border-ink-outline font-headline text-[11px] leading-tight shadow-[0_2px_0_#3A2D2F] whitespace-nowrap cursor-pointer hover:brightness-95 active:translate-y-0.5"
                  >
                    <span>{pigForm.name}</span>
                    <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                      swap_horiz
                    </span>
                  </button>
                </div>

                {/* Right Pet: Equipped Expense Monkey */}
                <div
                  className={`pointer-events-auto flex flex-col items-center gap-1.5 transition-transform duration-200 ${
                    monkeyBounce ? '-translate-y-2 scale-105' : 'hover:-translate-y-1'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => cycleSpeech('monkey')}
                    aria-label={`${monkeyForm.name} — tap to chat`}
                    className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-2xl border-[3px] border-ink-outline bg-monkey-yellow-soft shadow-[0_4px_0_#3A2D2F] overflow-hidden cursor-pointer"
                  >
                    <ResilientImage
                      src={monkeyForm.imageUrl}
                      alt={monkeyForm.name}
                      className="w-full h-full object-cover"
                      fallbackBgClass="bg-monkey-yellow-soft text-on-secondary-container"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => cycleUnlockedOutfit('monkey')}
                    title="Tap to swap unlocked Monkey outfit"
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-monkey-yellow-soft text-on-secondary-container border-2 border-ink-outline font-headline text-[11px] leading-tight shadow-[0_2px_0_#3A2D2F] whitespace-nowrap cursor-pointer hover:brightness-95 active:translate-y-0.5"
                  >
                    <span>{monkeyForm.name}</span>
                    <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                      swap_horiz
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Summary Pills Row */}
        <section className="grid grid-cols-2 gap-gutter-md">
          <button
            type="button"
            onClick={() => onOpenQuickAdd('income')}
            className="text-left rounded-lg bg-piggy-pink-soft border-2 border-ink-outline border-b-4 p-gutter-md flex items-center gap-gutter-sm active:translate-y-0.5 active:border-b-2 transition-transform duration-120 cursor-pointer hover:brightness-98"
          >
            <div className="w-10 h-10 rounded-full bg-primary-container border-2 border-ink-outline flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px] text-on-primary-container">
                savings
              </span>
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-sm text-on-primary-container">
                Total Income
              </p>
              <p className="font-title text-title-md text-on-primary-container tabular-nums truncate">
                {formatMoney(totalIncome, '+')}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenQuickAdd('expense')}
            className="text-left rounded-lg bg-monkey-yellow-soft border-2 border-ink-outline border-b-4 p-gutter-md flex items-center gap-gutter-sm active:translate-y-0.5 active:border-b-2 transition-transform duration-120 cursor-pointer hover:brightness-98"
          >
            <div className="w-10 h-10 rounded-full bg-secondary-container border-2 border-ink-outline flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px] text-on-secondary-container">
                shopping_bag
              </span>
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-sm text-on-secondary-container">
                Total Expense
              </p>
              <p className="font-title text-title-md text-on-secondary-container tabular-nums truncate">
                {formatMoney(totalExpense, '-')}
              </p>
            </div>
          </button>
        </section>
      </div>

      {/* Right Column: Today's Recent Transactions Card + Quick Companion Card on Desktop */}
      <div className="lg:col-span-5 flex flex-col gap-gutter-md">
        <section className="rounded-xl bg-surface-container-lowest border-2 border-ink-outline border-b-4 p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">
              Today&apos;s Log
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('ledger')}
              className="font-label text-label-sm text-on-surface-variant hover:text-on-surface underline-offset-2 hover:underline cursor-pointer"
            >
              {todaysEntries.length}{' '}
              {todaysEntries.length === 1 ? 'entry' : 'entries'}
            </button>
          </div>

          {todaysEntries.length === 0 ? (
            <div className="py-6 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[28px] text-on-surface-variant">
                receipt_long
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                No transactions logged for this month yet.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-gutter-md">
              {todaysEntries.slice(0, 6).map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <li
                    key={tx.id}
                    className="flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <div
                        className={`w-10 h-10 rounded-DEFAULT border-2 border-ink-outline flex items-center justify-center shrink-0 ${
                          isIncome
                            ? 'bg-piggy-pink-soft text-on-primary-container'
                            : 'bg-monkey-yellow-soft text-on-secondary-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          {tx.icon}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-on-surface truncate">
                          {tx.title}
                        </p>
                        <p className="font-label text-label-sm text-on-surface-variant truncate">
                          {tx.timeLabel} · {tx.petFormLabel}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-title text-title-md tabular-nums shrink-0 ${
                        isIncome ? 'text-primary' : 'text-secondary'
                      }`}
                    >
                      {formatMoney(tx.amount, isIncome ? '+' : '-')}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          {monthTransactions.length > todaysEntries.length && (
            <button
              type="button"
              onClick={() => onNavigate('ledger')}
              className="w-full py-gutter-sm px-gutter-md rounded-full bg-surface-container border-2 border-ink-outline font-headline text-label-sm text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              View All {monthTransactions.length} Monthly Entries
            </button>
          )}
        </section>

        {/* Desktop Companion Wardrobe Spotlight */}
        <section className="hidden lg:flex rounded-xl bg-surface-container-lowest border-2 border-ink-outline border-b-4 p-gutter-lg flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">
              Equipped Duo
            </h2>
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="font-headline text-label-sm text-primary hover:underline cursor-pointer"
            >
              Open Wardrobe
            </button>
          </div>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="text-left rounded-lg bg-piggy-pink-soft border-2 border-ink-outline p-gutter-sm flex items-center gap-gutter-sm cursor-pointer hover:brightness-98"
            >
              <ResilientImage
                src={pigForm.imageUrl}
                alt={pigForm.name}
                className="w-11 h-11 rounded-DEFAULT object-cover border-2 border-ink-outline shrink-0"
              />
              <div className="min-w-0">
                <p className="font-headline text-label-sm text-on-primary-container truncate">
                  {pigForm.name}
                </p>
                <p className="font-label text-label-sm text-on-surface-variant truncate">
                  {pigForm.levelLabel}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="text-left rounded-lg bg-monkey-yellow-soft border-2 border-ink-outline p-gutter-sm flex items-center gap-gutter-sm cursor-pointer hover:brightness-98"
            >
              <ResilientImage
                src={monkeyForm.imageUrl}
                alt={monkeyForm.name}
                className="w-11 h-11 rounded-DEFAULT object-cover border-2 border-ink-outline shrink-0"
              />
              <div className="min-w-0">
                <p className="font-headline text-label-sm text-on-secondary-container truncate">
                  {monkeyForm.name}
                </p>
                <p className="font-label text-label-sm text-on-surface-variant truncate">
                  {monkeyForm.levelLabel}
                </p>
              </div>
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};
