import React, { useMemo, useState } from 'react';
import {
  MONTHS,
  TransactionItem,
  formatMoney,
  formatSignedNet,
} from '../data/pocketPetsData';

interface MonthlyLedgerViewProps {
  selectedMonth: string;
  onSelectMonth: (monthKey: string) => void;
  allTransactions: TransactionItem[];
  onDeleteTransaction: (txId: string) => void;
}

export const MonthlyLedgerView: React.FC<MonthlyLedgerViewProps> = ({
  selectedMonth,
  onSelectMonth,
  allTransactions,
  onDeleteTransaction,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>(
    'all'
  );

  const monthEntries = useMemo(
    () => allTransactions.filter((t) => t.monthKey === selectedMonth),
    [allTransactions, selectedMonth]
  );

  const filteredEntries = useMemo(() => {
    if (filterType === 'all') return monthEntries;
    return monthEntries.filter((t) => t.type === filterType);
  }, [monthEntries, filterType]);

  const groupedByDate = useMemo(() => {
    const groups = new Map<
      string,
      { dateKey: string; dateLabel: string; items: TransactionItem[]; net: number }
    >();
    const sorted = [...filteredEntries].sort((a, b) =>
      b.dateKey.localeCompare(a.dateKey)
    );
    for (const tx of sorted) {
      const existing = groups.get(tx.dateKey);
      const signed = tx.type === 'income' ? tx.amount : -tx.amount;
      if (existing) {
        existing.items.push(tx);
        existing.net += signed;
      } else {
        groups.set(tx.dateKey, {
          dateKey: tx.dateKey,
          dateLabel: tx.dateLabel,
          items: [tx],
          net: signed,
        });
      }
    }
    return Array.from(groups.values());
  }, [filteredEntries]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Month Selector Strip */}
      <div className="px-page-margin pb-gutter-md flex items-center gap-gutter-sm overflow-x-auto no-scrollbar">
        {MONTHS.map((m) => {
          const active = m.key === selectedMonth;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => onSelectMonth(m.key)}
              className={`shrink-0 px-gutter-md py-gutter-xs rounded-full border-2 border-ink-outline font-headline text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Filter Pills (All / Feed Pig / Spoil Monkey) */}
      <div className="px-page-margin pb-gutter-md max-w-md w-full">
        <div
          role="tablist"
          aria-label="Ledger Filter"
          className="grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-full bg-surface-container border-2 border-ink-outline"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filterType === 'all'}
            onClick={() => setFilterType('all')}
            className={`py-gutter-xs px-gutter-sm rounded-full font-headline text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
              filterType === 'all'
                ? 'bg-surface-container-lowest text-on-surface border-2 border-ink-outline'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            All ({monthEntries.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterType === 'income'}
            onClick={() => setFilterType('income')}
            className={`py-gutter-xs px-gutter-sm rounded-full font-headline text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
              filterType === 'income'
                ? 'bg-primary-container text-on-primary-container border-2 border-ink-outline'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Feed Pig
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterType === 'expense'}
            onClick={() => setFilterType('expense')}
            className={`py-gutter-xs px-gutter-sm rounded-full font-headline text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
              filterType === 'expense'
                ? 'bg-secondary-container text-on-secondary-container border-2 border-ink-outline'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Spoil Monkey
          </button>
        </div>
      </div>

      {/* Grouped Daily Ledger */}
      <main className="px-page-margin flex-1 grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-start">
        {groupedByDate.length === 0 ? (
          <section className="lg:col-span-2 rounded-xl bg-surface-container-lowest border-2 border-ink-outline border-b-4 p-8 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] text-on-surface-variant">
              receipt_long
            </span>
            <p className="font-headline text-title-md text-on-surface">
              No matching entries
            </p>
            <p className="font-body text-body-md text-on-surface-variant">
              Tap the + button below to feed Pig or spoil Monkey!
            </p>
          </section>
        ) : (
          groupedByDate.map((group) => (
            <section
              key={group.dateKey}
              className="rounded-xl bg-surface-container-lowest border-2 border-ink-outline border-b-4 p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-on-surface">
                  {group.dateLabel}
                </h2>
                <span
                  className={`font-label text-label-sm tabular-nums ${
                    group.net >= 0 ? 'text-primary' : 'text-secondary'
                  }`}
                >
                  {formatSignedNet(group.net)}
                </span>
              </div>

              <ul className="flex flex-col gap-gutter-md">
                {group.items.map((tx) => {
                  const isIncome = tx.type === 'income';
                  return (
                    <li
                      key={tx.id}
                      className="group flex items-center justify-between gap-gutter-sm"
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

                      <div className="flex items-center gap-gutter-xs shrink-0">
                        <span
                          className={`font-title text-title-md tabular-nums ${
                            isIncome ? 'text-primary' : 'text-secondary'
                          }`}
                        >
                          {formatMoney(tx.amount, isIncome ? '+' : '-')}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(tx.id)}
                          aria-label={`Delete ${tx.title}`}
                          title="Delete transaction"
                          className="w-8 h-8 rounded-full text-on-surface-variant hover:text-error hover:bg-error-container/50 inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            delete_outline
                          </span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </main>
    </div>
  );
};
