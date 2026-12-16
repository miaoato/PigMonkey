import React, { useMemo, useState } from 'react';
import {
  DUO_BADGES,
  MONKEY_FORMS,
  PIG_FORMS,
  PetFormDefinition,
  TransactionItem,
} from '../data/pocketPetsData';
import { ResilientImage } from './ResilientImage';

interface PetWardrobeViewProps {
  allTransactions: TransactionItem[];
  equippedPigForm: string;
  equippedMonkeyForm: string;
  onEquipForm: (pet: 'pig' | 'monkey', formId: string) => void;
}

function evaluateFormProgress(
  form: PetFormDefinition,
  transactions: TransactionItem[]
) {
  const matching = transactions.filter((t) =>
    form.categoryMatch.includes(t.category)
  );
  const current =
    form.targetType === 'count'
      ? matching.length
      : matching.reduce((sum, t) => sum + t.amount, 0);

  const unlocked = Boolean(form.baseUnlocked) || current >= form.targetValue;
  const pct = unlocked
    ? 100
    : Math.min(100, Math.round((current / form.targetValue) * 100));

  const progressText =
    form.targetType === 'count'
      ? `${Math.min(current, form.targetValue)} / ${form.targetValue} ${
          form.unitLabel || ''
        }`
      : `$${Math.round(current).toLocaleString('en-US')} / $${form.targetValue.toLocaleString(
          'en-US'
        )}`;

  return { unlocked, pct, progressText };
}

export const PetWardrobeView: React.FC<PetWardrobeViewProps> = ({
  allTransactions,
  equippedPigForm,
  equippedMonkeyForm,
  onEquipForm,
}) => {
  const [activeTab, setActiveTab] = useState<'pig' | 'monkey' | 'badges'>('pig');

  const pigStates = useMemo(
    () =>
      PIG_FORMS.map((form) => ({
        form,
        ...evaluateFormProgress(form, allTransactions),
      })),
    [allTransactions]
  );

  const monkeyStates = useMemo(
    () =>
      MONKEY_FORMS.map((form) => ({
        form,
        ...evaluateFormProgress(form, allTransactions),
      })),
    [allTransactions]
  );

  // Badge progress calculations
  const badgeStats = useMemo(() => {
    const decTx = allTransactions.filter((t) => t.monthKey === '2026-12');
    const decInc = decTx
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const decExp = decTx
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    const savingsUnlocked =
      decInc > 0 && (decInc - decExp) / decInc >= 0.3;

    const bobaCount = allTransactions.filter(
      (t) => t.category === 'Boba'
    ).length;

    const uniqueDays = new Set(allTransactions.map((t) => t.dateKey)).size;

    return {
      savingsUnlocked,
      bobaCount,
      bobaTarget: 5,
      noSpendDays: 2,
      noSpendTarget: 3,
      streakDays: Math.min(30, 10 + uniqueDays),
      streakTarget: 30,
    };
  }, [allTransactions]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Category Tabs */}
      <nav className="px-page-margin pb-gutter-md max-w-md w-full">
        <div
          role="tablist"
          aria-label="Pet Wardrobe Categories"
          className="grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-full bg-surface-container border-2 border-ink-outline"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'pig'}
            onClick={() => setActiveTab('pig')}
            className={`py-gutter-sm px-gutter-sm rounded-full font-headline text-label-sm transition-colors duration-120 cursor-pointer whitespace-nowrap ${
              activeTab === 'pig'
                ? 'bg-primary-container text-on-primary-container border-2 border-ink-outline'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Income Pig
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'monkey'}
            onClick={() => setActiveTab('monkey')}
            className={`py-gutter-sm px-gutter-sm rounded-full font-headline text-label-sm transition-colors duration-120 cursor-pointer whitespace-nowrap ${
              activeTab === 'monkey'
                ? 'bg-secondary-container text-on-secondary-container border-2 border-ink-outline'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Monkey
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'badges'}
            onClick={() => setActiveTab('badges')}
            className={`py-gutter-sm px-gutter-sm rounded-full font-headline text-label-sm transition-colors duration-120 cursor-pointer whitespace-nowrap ${
              activeTab === 'badges'
                ? 'bg-tertiary-container text-on-tertiary-container border-2 border-ink-outline'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Duo Badges
          </button>
        </div>
      </nav>

      <main className="px-page-margin flex-1">
        {/* Panel 1: Income Pig Forms */}
        {activeTab === 'pig' && (
          <section className="grid grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {pigStates.map(({ form, unlocked, pct, progressText }) => {
              const equipped = equippedPigForm === form.id;
              return (
                <article
                  key={form.id}
                  onClick={() => {
                    if (unlocked) onEquipForm('pig', form.id);
                  }}
                  className={`rounded-lg border-2 border-ink-outline border-b-4 p-gutter-md flex flex-col gap-gutter-sm transition-transform duration-120 ${
                    unlocked
                      ? 'bg-surface-container-lowest cursor-pointer hover:-translate-y-0.5 active:translate-y-0'
                      : 'bg-surface-container-low'
                  }`}
                >
                  <div className="relative">
                    <ResilientImage
                      src={form.imageUrl}
                      alt={form.name}
                      className={`w-full h-32 lg:h-40 object-cover rounded-DEFAULT border-2 border-ink-outline ${
                        unlocked ? '' : 'opacity-80'
                      }`}
                    />
                    {equipped ? (
                      <span className="absolute top-2 left-2 px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container border-2 border-ink-outline font-headline text-label-sm">
                        Equipped
                      </span>
                    ) : unlocked ? (
                      <span className="absolute top-2 left-2 px-gutter-sm py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container border-2 border-ink-outline font-headline text-label-sm">
                        Unlocked
                      </span>
                    ) : (
                      <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-surface-container-lowest border-2 border-ink-outline inline-flex items-center justify-center">
                        <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                          lock
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <h2 className="font-title text-title-md text-on-surface">
                      {form.name}
                    </h2>
                    <p className="font-label text-label-sm text-on-surface-variant">
                      {form.levelLabel}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-col gap-gutter-xs">
                    <div className="w-full h-2.5 rounded-full bg-surface-container border border-ink-outline overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          unlocked && !equipped
                            ? 'bg-tertiary-container'
                            : 'bg-primary-container'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span
                      className={`font-label text-label-sm tabular-nums ${
                        equipped
                          ? 'text-primary'
                          : unlocked
                          ? 'text-tertiary'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {unlocked
                        ? equipped
                          ? form.unlockedStatusText || 'Equipped!'
                          : 'Tap to Equip'
                        : progressText}
                    </span>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Panel 2: Expense Monkey Forms */}
        {activeTab === 'monkey' && (
          <section className="grid grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {monkeyStates.map(({ form, unlocked, pct, progressText }) => {
              const equipped = equippedMonkeyForm === form.id;
              return (
                <article
                  key={form.id}
                  onClick={() => {
                    if (unlocked) onEquipForm('monkey', form.id);
                  }}
                  className={`rounded-lg border-2 border-ink-outline border-b-4 p-gutter-md flex flex-col gap-gutter-sm transition-transform duration-120 ${
                    unlocked
                      ? 'bg-surface-container-lowest cursor-pointer hover:-translate-y-0.5 active:translate-y-0'
                      : 'bg-surface-container-low'
                  }`}
                >
                  <div className="relative">
                    <ResilientImage
                      src={form.imageUrl}
                      alt={form.name}
                      className={`w-full h-32 lg:h-40 object-cover rounded-DEFAULT border-2 border-ink-outline ${
                        unlocked ? '' : 'opacity-80'
                      }`}
                      fallbackBgClass="bg-monkey-yellow-soft text-on-secondary-container"
                    />
                    {equipped ? (
                      <span className="absolute top-2 left-2 px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container border-2 border-ink-outline font-headline text-label-sm">
                        Equipped
                      </span>
                    ) : unlocked ? (
                      <span className="absolute top-2 left-2 px-gutter-sm py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container border-2 border-ink-outline font-headline text-label-sm">
                        Unlocked
                      </span>
                    ) : (
                      <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-surface-container-lowest border-2 border-ink-outline inline-flex items-center justify-center">
                        <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                          lock
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <h2 className="font-title text-title-md text-on-surface">
                      {form.name}
                    </h2>
                    <p className="font-label text-label-sm text-on-surface-variant">
                      {form.levelLabel}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-col gap-gutter-xs">
                    <div className="w-full h-2.5 rounded-full bg-surface-container border border-ink-outline overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          unlocked && !equipped
                            ? 'bg-tertiary-container'
                            : 'bg-secondary-container'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span
                      className={`font-label text-label-sm tabular-nums ${
                        equipped
                          ? 'text-secondary'
                          : unlocked
                          ? 'text-tertiary'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {unlocked
                        ? equipped
                          ? form.unlockedStatusText || 'Equipped!'
                          : 'Tap to Equip'
                        : progressText}
                    </span>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Panel 3: Duo Achievements */}
        {activeTab === 'badges' && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
            {/* 30% Savings Balance */}
            <article className="rounded-lg bg-surface-container-lowest border-2 border-ink-outline border-b-4 p-gutter-md flex items-center gap-gutter-md">
              <ResilientImage
                src={DUO_BADGES[0].imageUrl}
                alt={DUO_BADGES[0].title}
                className="w-14 h-14 rounded-DEFAULT object-cover border-2 border-ink-outline shrink-0"
              />
              <div className="min-w-0 flex-1 flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <h2 className="font-title text-title-md text-on-surface">
                    {DUO_BADGES[0].title}
                  </h2>
                  <span
                    className={`px-gutter-sm py-gutter-xs rounded-full border border-ink-outline font-headline text-label-sm whitespace-nowrap ${
                      badgeStats.savingsUnlocked
                        ? 'bg-tertiary-container text-on-tertiary-container'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {badgeStats.savingsUnlocked ? 'Unlocked' : 'In Progress'}
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">
                  {DUO_BADGES[0].description}
                </p>
              </div>
            </article>

            {/* Boba Tycoon */}
            <article className="rounded-lg bg-surface-container-lowest border-2 border-ink-outline border-b-4 p-gutter-md flex items-center gap-gutter-md">
              <ResilientImage
                src={DUO_BADGES[1].imageUrl}
                alt={DUO_BADGES[1].title}
                className="w-14 h-14 rounded-DEFAULT object-cover border-2 border-ink-outline shrink-0"
              />
              <div className="min-w-0 flex-1 flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <h2 className="font-title text-title-md text-on-surface">
                    {DUO_BADGES[1].title}
                  </h2>
                  <span className="font-headline text-label-sm text-on-surface-variant tabular-nums">
                    {Math.min(badgeStats.bobaCount, badgeStats.bobaTarget)} /{' '}
                    {badgeStats.bobaTarget}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container border border-ink-outline overflow-hidden">
                  <div
                    className="h-full bg-secondary-container transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        (badgeStats.bobaCount / badgeStats.bobaTarget) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </article>

            {/* 3-Day No-Spend Zen */}
            <article className="rounded-lg bg-surface-container-lowest border-2 border-ink-outline border-b-4 p-gutter-md flex items-center gap-gutter-md">
              <ResilientImage
                src={DUO_BADGES[2].imageUrl}
                alt={DUO_BADGES[2].title}
                className="w-14 h-14 rounded-DEFAULT object-cover border-2 border-ink-outline shrink-0"
              />
              <div className="min-w-0 flex-1 flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <h2 className="font-title text-title-md text-on-surface">
                    {DUO_BADGES[2].title}
                  </h2>
                  <span className="font-headline text-label-sm text-on-surface-variant tabular-nums">
                    {badgeStats.noSpendDays} / {badgeStats.noSpendTarget} Days
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container border border-ink-outline overflow-hidden">
                  <div
                    className="h-full bg-primary-container"
                    style={{
                      width: `${
                        (badgeStats.noSpendDays / badgeStats.noSpendTarget) *
                        100
                      }%`,
                    }}
                  />
                </div>
              </div>
            </article>

            {/* 30-Day Streak */}
            <article className="rounded-lg bg-surface-container-lowest border-2 border-ink-outline border-b-4 p-gutter-md flex items-center gap-gutter-md">
              <ResilientImage
                src={DUO_BADGES[3].imageUrl}
                alt={DUO_BADGES[3].title}
                className="w-14 h-14 rounded-DEFAULT object-cover border-2 border-ink-outline shrink-0"
              />
              <div className="min-w-0 flex-1 flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <h2 className="font-title text-title-md text-on-surface">
                    {DUO_BADGES[3].title}
                  </h2>
                  <span className="font-headline text-label-sm text-on-surface-variant tabular-nums">
                    {badgeStats.streakDays} / {badgeStats.streakTarget}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container border border-ink-outline overflow-hidden">
                  <div
                    className="h-full bg-tertiary-container"
                    style={{
                      width: `${
                        (badgeStats.streakDays / badgeStats.streakTarget) * 100
                      }%`,
                    }}
                  />
                </div>
              </div>
            </article>
          </section>
        )}
      </main>
    </div>
  );
};
