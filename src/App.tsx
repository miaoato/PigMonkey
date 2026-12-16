import { useMemo, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { MonthlyLedgerView } from './components/MonthlyLedgerView';
import { PetRoomView } from './components/PetRoomView';
import { PetWardrobeView } from './components/PetWardrobeView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { QuickAddSheet } from './components/QuickAddSheet';
import { TopBar } from './components/TopBar';
import {
  AppScreen,
  MONKEY_FORMS,
  PIG_FORMS,
  TransactionItem,
  TransactionType,
  formatMoney,
} from './data/pocketPetsData';
import { usePocketPetsStore } from './hooks/usePocketPetsStore';

export default function App() {
  const {
    user,
    syncing,
    authError,
    transactions,
    equippedPigForm,
    equippedMonkeyForm,
    signInWithGoogle,
    signOutUser,
    addTransaction,
    deleteTransaction,
    equipPetForm,
  } = usePocketPetsStore();

  const [screen, setScreen] = useState<AppScreen>('room');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-12');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddMode, setQuickAddMode] = useState<TransactionType>('income');
  const [lastReaction, setLastReaction] = useState<{
    pet: 'pig' | 'monkey';
    text: string;
  } | null>(null);

  const monthTransactions = useMemo(
    () => transactions.filter((t) => t.monthKey === selectedMonth),
    [transactions, selectedMonth]
  );

  const { totalIncome, totalExpense, netBalance } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    for (const tx of monthTransactions) {
      if (tx.type === 'income') inc += tx.amount;
      else exp += tx.amount;
    }
    return {
      totalIncome: inc,
      totalExpense: exp,
      netBalance: inc - exp,
    };
  }, [monthTransactions]);

  // Calculate unlocked count for Wardrobe badge (e.g. 6/12 or dynamic)
  const unlockedTotalLabel = useMemo(() => {
    const allForms = [...PIG_FORMS, ...MONKEY_FORMS];
    let unlockedCount = 0;
    for (const form of allForms) {
      if (form.baseUnlocked) {
        unlockedCount += 1;
        continue;
      }
      const matching = transactions.filter((t) =>
        form.categoryMatch.includes(t.category)
      );
      const val =
        form.targetType === 'count'
          ? matching.length
          : matching.reduce((s, t) => s + t.amount, 0);
      if (val >= form.targetValue) unlockedCount += 1;
    }
    // Include savings badge if unlocked
    const decTx = transactions.filter((t) => t.monthKey === '2026-12');
    const decInc = decTx
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const decExp = decTx
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    if (decInc > 0 && (decInc - decExp) / decInc >= 0.3) unlockedCount += 1;
    const bobaCount = transactions.filter((t) => t.category === 'Boba').length;
    if (bobaCount >= 5) unlockedCount += 1;

    return `${unlockedCount}/${allForms.length + 2}`;
  }, [transactions]);

  const handleOpenQuickAdd = (mode: TransactionType = 'income') => {
    setQuickAddMode(mode);
    setQuickAddOpen(true);
  };

  const handleSaveTransaction = async (tx: Omit<TransactionItem, 'id'>) => {
    await addTransaction(tx);
    if (tx.type === 'income') {
      setLastReaction({
        pet: 'pig',
        text: `"Oink! ${formatMoney(tx.amount, '+')} from ${tx.category}!"`,
      });
    } else {
      setLastReaction({
        pet: 'monkey',
        text: `"Ooh! ${formatMoney(tx.amount, '-')} for ${tx.category}!"`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body">
      <div
        className={`min-h-screen max-w-[430px] lg:max-w-5xl mx-auto bg-surface flex flex-col relative ${
          screen === 'wardrobe' ? 'pb-gutter-xl' : 'pb-24'
        }`}
      >
        <TopBar
          screen={screen}
          selectedMonth={selectedMonth}
          netBalance={netBalance}
          unlockedTotalLabel={unlockedTotalLabel}
          user={user}
          syncing={syncing}
          onNavigate={setScreen}
          onSignIn={signInWithGoogle}
          onSignOut={signOutUser}
        />

        {authError && (
          <div className="mx-page-margin mb-gutter-md rounded-lg bg-error-container text-on-error-container border-2 border-ink-outline px-gutter-md py-gutter-sm flex items-center justify-between gap-2">
            <span className="font-body text-body-md">{authError}</span>
          </div>
        )}

        {screen === 'room' && (
          <PetRoomView
            allTransactions={transactions}
            monthTransactions={monthTransactions}
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            equippedPigForm={equippedPigForm}
            equippedMonkeyForm={equippedMonkeyForm}
            lastReaction={lastReaction}
            onEquipForm={equipPetForm}
            onOpenWardrobe={() => setScreen('wardrobe')}
            onNavigate={setScreen}
            onOpenQuickAdd={handleOpenQuickAdd}
          />
        )}

        {screen === 'analytics' && (
          <AnalyticsView
            monthTransactions={monthTransactions}
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            equippedPigForm={equippedPigForm}
            equippedMonkeyForm={equippedMonkeyForm}
          />
        )}

        {screen === 'ledger' && (
          <MonthlyLedgerView
            selectedMonth={selectedMonth}
            onSelectMonth={setSelectedMonth}
            allTransactions={transactions}
            onDeleteTransaction={deleteTransaction}
          />
        )}

        {screen === 'wardrobe' && (
          <PetWardrobeView
            allTransactions={transactions}
            equippedPigForm={equippedPigForm}
            equippedMonkeyForm={equippedMonkeyForm}
            onEquipForm={equipPetForm}
          />
        )}

        {/* Mobile PWA Install + Cloud Sync Footer Actions */}
        <div className="sm:hidden px-page-margin pt-gutter-lg flex flex-wrap items-center justify-center gap-gutter-sm">
          <PWAInstallButton />
          {user ? (
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-surface-container-lowest border-2 border-ink-outline border-b-4 font-headline text-label-sm text-tertiary active:translate-y-0.5 active:border-b-2"
            >
              <span className="material-symbols-outlined text-[16px]">
                {syncing ? 'sync' : 'cloud_done'}
              </span>
              <span>Synced ({user.displayName || 'Account'})</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-surface-container-lowest border-2 border-ink-outline border-b-4 font-headline text-label-sm text-on-surface-variant active:translate-y-0.5 active:border-b-2"
            >
              <span className="material-symbols-outlined text-[16px]">
                cloud_upload
              </span>
              <span>Google Sync</span>
            </button>
          )}
        </div>

        <OfflineIndicator />

        {/* Prominent Central "+" Floating Action Button */}
        {screen !== 'wardrobe' && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-20">
            <button
              type="button"
              onClick={() => handleOpenQuickAdd('income')}
              aria-label="Log a transaction"
              className="w-16 h-16 rounded-full bg-primary-container text-on-primary-container border-2 border-ink-outline border-b-4 inline-flex items-center justify-center transition-transform duration-120 hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[32px]">add</span>
            </button>
          </div>
        )}

        <QuickAddSheet
          isOpen={quickAddOpen}
          initialMode={quickAddMode}
          selectedMonth={selectedMonth}
          netBalance={netBalance}
          onClose={() => setQuickAddOpen(false)}
          onSave={handleSaveTransaction}
        />
      </div>
    </div>
  );
}
