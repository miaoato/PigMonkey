import React, { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="安裝 PocketPets 手機 App"
        className={
          compact
            ? 'inline-flex items-center gap-1.5 px-gutter-sm py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container border-2 border-ink-outline font-headline text-label-sm cursor-pointer hover:brightness-95 active:translate-y-0.5 transition-all whitespace-nowrap shrink-0'
            : 'inline-flex items-center justify-center gap-2 px-gutter-md py-gutter-sm rounded-full bg-tertiary-container text-on-tertiary-container border-2 border-ink-outline border-b-4 font-headline text-label-lg cursor-pointer hover:brightness-95 active:translate-y-0.5 active:border-b-2 transition-all whitespace-nowrap'
        }
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          install_mobile
        </span>
        <span>{isIOS ? '安裝到主畫面' : '安裝 App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink-outline/45 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="安裝 PocketPets PWA"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full max-w-sm rounded-xl bg-surface border-2 border-ink-outline border-b-4 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-DEFAULT bg-tertiary-container text-on-tertiary-container border-2 border-ink-outline flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">
                    install_mobile
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  安裝 PocketPets
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="關閉安裝說明"
                className="w-9 h-9 rounded-full bg-surface-container-lowest border-2 border-ink-outline inline-flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  close
                </span>
              </button>
            </div>

            {isIOS ? (
              <ol className="flex flex-col gap-3 font-body text-body-md text-on-surface">
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-piggy-pink-soft border-2 border-ink-outline font-headline text-label-sm flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    點擊 Safari 底部工具列的{' '}
                    <strong className="font-headline">分享</strong> 圖示（方框向上箭頭）。
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-monkey-yellow-soft border-2 border-ink-outline font-headline text-label-sm flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    往下滑動並選擇{' '}
                    <strong className="font-headline">加入主畫面</strong>，即可像原生 App 一樣使用。
                  </span>
                </li>
              </ol>
            ) : (
              <div className="flex flex-col gap-3 font-body text-body-md text-on-surface">
                <p>
                  若瀏覽器未自動彈出安裝視窗（例如目前在預覽框架中），請用手機瀏覽器開啟此網址並依下方步驟安裝：
                </p>
                <ol className="flex flex-col gap-2.5">
                  <li className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-piggy-pink-soft border-2 border-ink-outline font-headline text-label-sm flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span>
                      <strong>Android Chrome</strong>：點擊右上角「⋮」選單，選擇{' '}
                      <strong className="font-headline">安裝應用程式</strong> 或「加到主畫面」。
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-monkey-yellow-soft border-2 border-ink-outline font-headline text-label-sm flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span>
                      <strong>iPhone Safari</strong>：點擊下方「分享」按鈕，選擇{' '}
                      <strong className="font-headline">加入主畫面</strong>。
                    </span>
                  </li>
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-gutter-sm px-gutter-md rounded-full bg-primary-container text-on-primary-container border-2 border-ink-outline border-b-4 font-headline text-label-lg active:translate-y-0.5 active:border-b-2 cursor-pointer"
            >
              知道了
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-monkey-yellow-soft text-on-secondary-container border-2 border-ink-outline px-4 py-1.5 font-headline text-label-sm shadow-[0_2px_0_#3A2D2F] whitespace-nowrap"
    >
      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
        cloud_off
      </span>
      <span>離線模式 — 使用快取資料中</span>
    </div>
  );
};
