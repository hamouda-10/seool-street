import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DROP_BUILD_SECTIONS } from '../data/menuData';
import type { AppView } from '../types';

interface HeaderProps {
  view: AppView;
  onChangeView: (view: AppView) => void;
  activeSection: number;
  onSelectSection: (idx: number) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export default function Header({
  view,
  onChangeView,
  activeSection,
  onSelectSection,
  cartCount,
  onOpenCart,
}: HeaderProps) {
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const tabBtnsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const [lineStyle, setLineStyle] = useState<{ width: number; x: number }>({
    width: 0,
    x: 0,
  });

  const recomputeLine = () => {
    const container = tabsRef.current;
    const activeBtn = tabBtnsRef.current[activeSection];
    if (!container || !activeBtn) return;
    const containerRect = container.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    setLineStyle({
      width: btnRect.width,
      x: btnRect.left - containerRect.left,
    });
  };

  useLayoutEffect(() => {
    if (view !== 'menu') return;
    recomputeLine();
  }, [activeSection, view]);

  useEffect(() => {
    if (view !== 'menu') return;
    const handleResize = () => recomputeLine();
    window.addEventListener('resize', handleResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        recomputeLine();
      });
    }
    const raf = requestAnimationFrame(recomputeLine);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', handleResize);
    };
  }, [activeSection, view]);

  const navItems: { id: AppView; label: string; hideXs?: boolean }[] = [
    { id: 'menu', label: 'القائمة' },
    { id: 'shop', label: 'المتجر' },
    { id: 'kitchen', label: 'مطبخنا', hideXs: true },
    { id: 'visit', label: 'فروعنا', hideXs: true },
  ];

  return (
    <header
      className={`ss-nav ${view !== 'menu' ? 'compact-header' : ''}`}
      role="banner"
    >
      <div className="ss-bar">
        <button
          type="button"
          className="ss-wordmark"
          onClick={() => onChangeView('menu')}
          aria-label="شارع سيول — الصفحة الرئيسية"
        >
          شارع سيول
        </button>

        <nav className="ss-links" aria-label="التنقل الرئيسي">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeView(item.id)}
              className={`ss-link ${view === item.id ? 'active' : ''} ${
                item.hideXs ? 'hide-xs' : ''
              }`}
              aria-current={view === item.id ? 'page' : undefined}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="ss-bag-btn"
          onClick={onOpenCart}
          aria-label="سلة الطلبات"
        >
          <svg
            viewBox="0 0 36 38"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 12h28l-2 23H6z" />
            <path d="M12 15V9a6 6 0 0 1 12 0v6" />
          </svg>
          {cartCount > 0 && (
            <span className="ss-bag-count" aria-label={`${cartCount} أصناف في السلة`}>
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {view === 'menu' && (
        <div
          ref={tabsRef}
          className="ss-tabs"
          role="tablist"
          aria-label="أطباق القائمة التفاعلية"
        >
          {DROP_BUILD_SECTIONS.map((sec, idx) => (
            <div key={sec.id} className="contents">
              {idx > 0 && <i aria-hidden="true" />}
              <button
                ref={(el) => {
                  tabBtnsRef.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={activeSection === idx}
                className={`ss-tab ${activeSection === idx ? 'on' : ''}`}
                onClick={() => onSelectSection(idx)}
              >
                {sec.tabLabelAr}
              </button>
            </div>
          ))}
          <div
            className="ss-tab-line"
            aria-hidden="true"
            style={{
              width: `${lineStyle.width}px`,
              transform: `translateX(${lineStyle.x}px)`,
            }}
          />
        </div>
      )}
    </header>
  );
}
