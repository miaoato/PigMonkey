import React, { useMemo } from 'react';
import {
  MONKEY_FORMS,
  PIG_FORMS,
  TransactionItem,
  formatMoney,
} from '../data/pocketPetsData';
import { ResilientImage } from './ResilientImage';

interface AnalyticsViewProps {
  monthTransactions: TransactionItem[];
  totalIncome: number;
  totalExpense: number;
  equippedPigForm: string;
  equippedMonkeyForm: string;
}

interface GroupedSource {
  label: string;
  amount: number;
  pct: number;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  monthTransactions,
  totalIncome,
  totalExpense,
  equippedPigForm,
  equippedMonkeyForm,
}) => {
  const pigForm =
    PIG_FORMS.find((f) => f.id === equippedPigForm) ?? PIG_FORMS[0];
  const monkeyForm =
    MONKEY_FORMS.find((f) => f.id === equippedMonkeyForm) ?? MONKEY_FORMS[0];

  const savingsRate =
    totalIncome > 0
      ? Math.max(
          0,
          Math.round(((totalIncome - totalExpense) / totalIncome) * 100)
        )
      : 0;

  const combinedTotal = totalIncome + totalExpense;
  const incomeRatioPct =
    combinedTotal > 0 ? Math.round((totalIncome / combinedTotal) * 100) : 50;
  const expenseRatioPct = 100 - incomeRatioPct;

  const incomeSources: GroupedSource[] = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of monthTransactions) {
      if (tx.type !== 'income') continue;
      let groupName = tx.category;
      if (tx.category === 'Salary') groupName = 'Salary (Office Pig)';
      else if (tx.category === 'Side Hustle')
        groupName = 'Side Hustle (Artist Pig)';
      else if (tx.category === 'Investment' || tx.category === 'Bank Interest')
        groupName = 'Stocks & Interest';
      else if (tx.category === 'Bonus') groupName = 'Bonuses (Lucky Koi)';
      else if (tx.category === 'Rental') groupName = 'Rental (Landlord Pig)';
      map.set(groupName, (map.get(groupName) || 0) + tx.amount);
    }
    const entries = Array.from(map.entries())
      .map(([label, amount]) => ({
        label,
        amount,
        pct:
          totalIncome > 0
            ? Math.max(8, Math.round((amount / totalIncome) * 100))
            : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
    return entries;
  }, [monthTransactions, totalIncome]);

  const spendingSources: GroupedSource[] = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of monthTransactions) {
      if (tx.type !== 'expense') continue;
      let groupName = tx.category;
      if (tx.category === '3C/Tech') groupName = '3C & Tech (Cyber Geek)';
      else if (tx.category === 'Boba' || tx.category === 'Food')
        groupName = 'Food & Boba (Foodie)';
      else if (
        tx.category === 'Shopping' ||
        tx.category === 'Travel' ||
        tx.category === 'Books' ||
        tx.category === 'Fitness' ||
        tx.category === 'Home/Pets'
      ) {
        groupName = 'Shopping, Travel & Lifestyle';
      }
      map.set(groupName, (map.get(groupName) || 0) + tx.amount);
    }
    const entries = Array.from(map.entries())
      .map(([label, amount]) => ({
        label,
        amount,
        pct:
          totalExpense > 0
            ? Math.max(8, Math.round((amount / totalExpense) * 100))
            : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
    return entries;
  }, [monthTransactions, totalExpense]);

  return (
    <main className="flex-1 flex flex-col gap-gutter-md px-page-margin">
      {/* Pig vs Monkey Tug-of-War Balance Card */}
      <section className="rounded-xl bg-surface-container-lowest border-2 border-ink-outline border-b-4 p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h1 className="font-headline text-headline-md text-on-surface">
            Pet Balance
          </h1>
          <span className="px-gutter-sm py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container border border-ink-outline font-headline text-label-sm tabular-nums whitespace-nowrap">
            {savingsRate}% Saved
          </span>
        </div>

        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <ResilientImage
              src={pigForm.imageUrl}
              alt="Income Pig"
              className="w-12 h-12 rounded-DEFAULT object-cover border-2 border-ink-outline shrink-0"
              fallbackIcon="savings"
            />
            <div className="min-w-0">
              <p className="font-label text-label-sm text-on-surface-variant">
                Income Pig
              </p>
              <p className="font-title text-title-md text-primary tabular-nums truncate">
                {formatMoney(totalIncome, '+')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm text-right min-w-0">
            <div className="min-w-0">
              <p className="font-label text-label-sm text-on-surface-variant">
                Monkey
              </p>
              <p className="font-title text-title-md text-secondary tabular-nums truncate">
                {formatMoney(totalExpense, '-')}
              </p>
            </div>
            <ResilientImage
              src={monkeyForm.imageUrl}
              alt="Expense Monkey"
              className="w-12 h-12 rounded-DEFAULT object-cover border-2 border-ink-outline shrink-0"
              fallbackIcon="shopping_bag"
              fallbackBgClass="bg-monkey-yellow-soft text-on-secondary-container"
            />
          </div>
        </div>

        {/* Combined Ratio Bar */}
        <div
          className="w-full h-5 rounded-full bg-monkey-yellow-soft border-2 border-ink-outline overflow-hidden flex"
          aria-label={`Income ${incomeRatioPct}% vs Expense ${expenseRatioPct}%`}
        >
          <div
            className="h-full bg-primary-container border-r-2 border-ink-outline transition-all duration-300"
            style={{ width: `${incomeRatioPct}%` }}
          />
          <div
            className="h-full bg-secondary-container transition-all duration-300"
            style={{ width: `${expenseRatioPct}%` }}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
        {/* Top Income Sources (Feeding the Pig) */}
        <section className="rounded-xl bg-surface-container-lowest border-2 border-ink-outline border-b-4 p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">
              Top Income Sources
            </h2>
            <span className="font-label text-label-sm text-primary">
              Pig Boosts
            </span>
          </div>

          {incomeSources.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant py-4 text-center">
              No income logged for this month yet.
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {incomeSources.map((src) => (
                <div key={src.label} className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-md text-on-surface truncate">
                      {src.label}
                    </span>
                    <span className="font-headline text-label-lg text-primary tabular-nums shrink-0">
                      {formatMoney(src.amount)}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-surface-container border border-ink-outline overflow-hidden">
                    <div
                      className="h-full bg-primary-container transition-all duration-300"
                      style={{ width: `${Math.min(100, src.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Top Spending Categories (Spoiling the Monkey) */}
        <section className="rounded-xl bg-surface-container-lowest border-2 border-ink-outline border-b-4 p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">
              Top Monkey Treats
            </h2>
            <span className="font-label text-label-sm text-secondary">
              Spending
            </span>
          </div>

          {spendingSources.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant py-4 text-center">
              No expenses logged for this month yet.
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {spendingSources.map((src) => (
                <div key={src.label} className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-md text-on-surface truncate">
                      {src.label}
                    </span>
                    <span className="font-headline text-label-lg text-secondary tabular-nums shrink-0">
                      {formatMoney(src.amount)}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-surface-container border border-ink-outline overflow-hidden">
                    <div
                      className="h-full bg-secondary-container transition-all duration-300"
                      style={{ width: `${Math.min(100, src.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
