import React from 'react';
import { User } from 'firebase/auth';
import {
  AppScreen,
  MONTHS,
  formatSignedNet,
} from '../data/pocketPetsData';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  screen: AppScreen;
  selectedMonth: string;
  netBalance: number;
  unlockedTotalLabel: string;
  user: User | null;
  syncing: boolean;
  onNavigate: (screen: AppScreen) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  screen,
  selectedMonth,
  netBalance,
  unlockedTotalLabel,
  user,
  syncing,
  onNavigate,
  onSignIn,
  onSignOut,
}) => {
  const monthMeta = MONTHS.find((m) => m.key === selectedMonth) ?? MONTHS[2];

  if (screen === 'ledger' || screen === 'wardrobe') {
    const title = screen === 'ledger' ? 'Monthly Ledger' : 'Pet Wardrobe';
    return (
      <header className="px-page-margin pt-gutter-lg pb-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate('room')}
            aria-label="Back to Pet Room"
            className="w-10 h-10 rounded-full bg-surface-container-lowest text-on-surface border-2 border-ink-outline border-b-4 inline-flex items-center justify-center active:translate-y-0.5 active:border-b-2 transition-transform duration-120 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <h1 className="font-headline text-headline-md text-on-surface whitespace-nowrap">
            {title}
          </h1>
        </div>

        {/* Desktop quick nav */}
        <nav className="hidden lg:flex items-center gap-6 text-label-lg font-headline text-on-surface-variant" aria-label="Primary Navigation">
          <button
            type="button"
            onClick={() => onNavigate('room')}
            className="hover:text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Pet Room
          </button>
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="hover:text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Analytics
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ledger')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              screen === 'ledger' ? 'text-on-surface underline decoration-2 underline-offset-4' : 'hover:text-on-surface'
            }`}
          >
            Ledger
          </button>
          <button
            type="button"
            onClick={() => onNavigate('wardrobe')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              screen === 'wardrobe' ? 'text-on-surface underline decoration-2 underline-offset-4' : 'hover:text-on-surface'
            }`}
          >
            Wardrobe
          </button>
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {screen === 'ledger' ? (
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container border-2 border-ink-outline font-headline text-label-sm tabular-nums whitespace-nowrap">
              {formatSignedNet(netBalance)}
            </span>
          ) : (
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container border-2 border-ink-outline font-headline text-label-sm tabular-nums whitespace-nowrap">
              {unlockedTotalLabel}
            </span>
          )}
        </div>
      </header>
    );
  }

  return (
    <header className="px-page-margin pt-gutter-lg pb-gutter-md flex items-center justify-between gap-gutter-sm">
      {/* Month selector pill -> navigates to Monthly Ledger */}
      <div className="flex items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={() => onNavigate('ledger')}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container-lowest border-2 border-ink-outline border-b-4 font-headline text-label-lg text-on-surface active:translate-y-0.5 active:border-b-2 transition-transform duration-120 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{monthMeta.label}</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            expand_more
          </span>
        </button>
      </div>

      {/* Desktop Navigation Links */}
      <nav className="hidden lg:flex items-center gap-6 text-label-lg font-headline text-on-surface-variant" aria-label="Primary Navigation">
        <button
          type="button"
          onClick={() => onNavigate('room')}
          className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            screen === 'room' ? 'text-on-surface underline decoration-2 underline-offset-4' : 'hover:text-on-surface'
          }`}
        >
          Pet Room
        </button>
        <button
          type="button"
          onClick={() => onNavigate('analytics')}
          className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            screen === 'analytics' ? 'text-on-surface underline decoration-2 underline-offset-4' : 'hover:text-on-surface'
          }`}
        >
          Analytics
        </button>
        <button
          type="button"
          onClick={() => onNavigate('ledger')}
          className="hover:text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Ledger
        </button>
        <button
          type="button"
          onClick={() => onNavigate('wardrobe')}
          className="hover:text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Wardrobe
        </button>
      </nav>

      <div className="flex items-center gap-gutter-sm shrink-0">
        {/* Net Balance Pill Badge */}
        <div className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container border-2 border-ink-outline font-headline text-label-lg tabular-nums whitespace-nowrap shrink-0">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            account_balance_wallet
          </span>
          <span>{formatSignedNet(netBalance)}</span>
        </div>

        {/* View Toggle (Pet Room vs Analytics) */}
        <div
          className="inline-flex items-center p-gutter-xs rounded-full bg-surface-container border-2 border-ink-outline shrink-0"
          role="tablist"
          aria-label="Home View Mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={screen === 'room'}
            aria-label="Pet Room View"
            onClick={() => onNavigate('room')}
            className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors duration-120 cursor-pointer ${
              screen === 'room'
                ? 'bg-primary-container text-on-primary-container border-2 border-ink-outline'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">pets</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={screen === 'analytics'}
            aria-label="Analytics View"
            onClick={() => onNavigate('analytics')}
            className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors duration-120 cursor-pointer ${
              screen === 'analytics'
                ? 'bg-secondary-container text-on-secondary-container border-2 border-ink-outline'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">bar_chart</span>
          </button>
        </div>

        {/* Compact Cloud Sync + PWA Install (Desktop & Tablet) */}
        <div className="hidden sm:inline-flex items-center gap-gutter-xs">
          <PWAInstallButton compact />
          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              title={`Signed in as ${user.displayName || 'User'} — click to sign out`}
              aria-label="Cloud synced — sign out"
              className="inline-flex items-center gap-1.5 px-gutter-sm py-gutter-xs rounded-full bg-surface-container-lowest border-2 border-ink-outline font-headline text-label-sm text-tertiary cursor-pointer hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-[16px]">
                {syncing ? 'sync' : 'cloud_done'}
              </span>
              <span className="whitespace-nowrap">Synced</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              title="Sign in with Google to sync PocketPets to Cloud Firestore"
              aria-label="Sign in to sync"
              className="inline-flex items-center gap-1.5 px-gutter-sm py-gutter-xs rounded-full bg-surface-container-lowest border-2 border-ink-outline font-headline text-label-sm text-on-surface-variant cursor-pointer hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-[16px]">cloud_upload</span>
              <span className="whitespace-nowrap">Sync</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
