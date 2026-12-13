import { useCallback, useEffect, useRef, useState } from 'react';
import { DROP_BUILD_SECTIONS, SIGNATURE_SAUCES } from '../data/menuData';
import type { ProductCategory } from '../types';

declare global {
  interface Window {
    __menu?: {
      goTo: (i: number) => void;
      step: (dir: number) => void;
      build: (i: number) => void;
      idx: () => number;
    };
  }
}

interface DropBuildMenuProps {
  activeSection: number;
  onActiveSectionChange: (idx: number) => void;
  isOverlayOpen: boolean;
  onAddSignatureDish: (
    productId: string,
    quantity: number,
    selectedSauce?: string
  ) => void;
  onBrowseCategory: (cat: ProductCategory) => void;
  registerGoTo: (fn: (i: number) => void) => void;
}

type MediaStage = 'idle' | 'playing' | 'done';

export default function DropBuildMenu({
  activeSection,
  onActiveSectionChange,
  isOverlayOpen,
  onAddSignatureDish,
  onBrowseCategory,
  registerGoTo,
}: DropBuildMenuProps) {
  const [mediaStages, setMediaStages] = useState<MediaStage[]>([
    'idle',
    'idle',
    'idle',
  ]);
  const [shownSections, setShownSections] = useState<boolean[]>([
    false,
    false,
    false,
  ]);
  const [bibimbapQty, setBibimbapQty] = useState<number>(1);
  const [chickenSauce, setChickenSauce] = useState<string>(SIGNATURE_SAUCES[0]);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const builtRef = useRef<boolean[]>([false, false, false]);
  const idxRef = useRef<number>(activeSection);
  const busyRef = useRef<boolean>(false);
  const isOverlayOpenRef = useRef<boolean>(isOverlayOpen);

  // Wheel & step state refs
  const lastStepTimeRef = useRef<number>(0);
  const queuedDirRef = useRef<number>(0);
  const queueTimerRef = useRef<number | null>(null);
  const slideTimerRef = useRef<number | null>(null);

  const wheelStateRef = useRef({
    deltas: [] as number[],
    lastTime: 0,
    armed: true,
  });

  const touchStateRef = useRef({
    startX: 0,
    startY: 0,
    stepped: false,
  });

  useEffect(() => {
    isOverlayOpenRef.current = isOverlayOpen;
  }, [isOverlayOpen]);

  useEffect(() => {
    idxRef.current = activeSection;
  }, [activeSection]);

  const finishSection = useCallback((i: number) => {
    setMediaStages((prev) => {
      if (prev[i] === 'done') return prev;
      const next = [...prev];
      next[i] = 'done';
      return next;
    });
    setShownSections((prev) => {
      if (prev[i]) return prev;
      const next = [...prev];
      next[i] = true;
      return next;
    });
  }, []);

  const build = useCallback(
    (i: number) => {
      if (i < 0 || i >= DROP_BUILD_SECTIONS.length) return;
      if (builtRef.current[i]) return;
      builtRef.current[i] = true;

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion) {
        finishSection(i);
        return;
      }

      const video = videoRefs.current[i];
      const revealTime = DROP_BUILD_SECTIONS[i].revealTime;

      if (!video) {
        finishSection(i);
        return;
      }

      let started = false;
      let revealed = false;
      let rafId: number | null = null;

      const failsafeTimer = window.setTimeout(() => {
        if (!started) {
          if (rafId !== null) cancelAnimationFrame(rafId);
          finishSection(i);
        }
      }, 9000);

      const watchReveal = () => {
        if (revealed) return;
        if (video.currentTime >= revealTime || video.ended) {
          revealed = true;
          setShownSections((prev) => {
            if (prev[i]) return prev;
            const next = [...prev];
            next[i] = true;
            return next;
          });
          return;
        }
        rafId = requestAnimationFrame(watchReveal);
      };

      const onEnded = () => {
        window.clearTimeout(failsafeTimer);
        if (rafId !== null) cancelAnimationFrame(rafId);
        video.removeEventListener('ended', onEnded);
        finishSection(i);
      };

      video.addEventListener('ended', onEnded);
      video.playbackRate = 1;
      try {
        video.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata loads
      }

      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            started = true;
            setMediaStages((prev) => {
              if (prev[i] === 'done') return prev;
              const next = [...prev];
              next[i] = 'playing';
              return next;
            });
            rafId = requestAnimationFrame(watchReveal);
          })
          .catch(() => {
            window.clearTimeout(failsafeTimer);
            video.removeEventListener('ended', onEnded);
            finishSection(i);
          });
      } else {
        started = true;
        setMediaStages((prev) => {
          const next = [...prev];
          next[i] = 'playing';
          return next;
        });
        rafId = requestAnimationFrame(watchReveal);
      }
    },
    [finishSection]
  );

  const goTo = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(
        0,
        Math.min(DROP_BUILD_SECTIONS.length - 1, targetIdx)
      );
      if (clamped === idxRef.current || busyRef.current) return;

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      busyRef.current = true;
      idxRef.current = clamped;
      onActiveSectionChange(clamped);

      if (slideTimerRef.current !== null) {
        window.clearTimeout(slideTimerRef.current);
      }

      const delay = reducedMotion ? 0 : 800;
      slideTimerRef.current = window.setTimeout(() => {
        busyRef.current = false;
        build(clamped);
      }, delay);
    },
    [build, onActiveSectionChange]
  );

  const step = useCallback(
    (dir: number) => {
      const target = idxRef.current + dir;
      if (target < 0 || target >= DROP_BUILD_SECTIONS.length) return;

      const now = performance.now();
      const elapsed = now - lastStepTimeRef.current;

      if (elapsed < 1100) {
        queuedDirRef.current = dir;
        if (queueTimerRef.current === null) {
          queueTimerRef.current = window.setTimeout(() => {
            queueTimerRef.current = null;
            const pending = queuedDirRef.current;
            queuedDirRef.current = 0;
            if (pending !== 0) {
              step(pending);
            }
          }, 1100 - elapsed);
        }
        return;
      }

      lastStepTimeRef.current = now;
      goTo(target);
    },
    [goTo]
  );

  useEffect(() => {
    registerGoTo(goTo);
  }, [goTo, registerGoTo]);

  // Expose window.__menu for automated verification
  useEffect(() => {
    window.__menu = {
      goTo,
      step,
      build,
      idx: () => idxRef.current,
    };
    return () => {
      delete window.__menu;
    };
  }, [goTo, step, build]);

  // Section 1 auto-builds on canplaythrough or after 4s fallback
  useEffect(() => {
    const v0 = videoRefs.current[0];
    let triggered = false;
    const triggerFirst = () => {
      if (triggered) return;
      triggered = true;
      build(0);
    };

    const fallback = window.setTimeout(triggerFirst, 4000);

    if (v0) {
      if (v0.readyState >= 4) {
        triggerFirst();
      } else {
        v0.addEventListener('canplaythrough', triggerFirst, { once: true });
      }
    }

    return () => {
      window.clearTimeout(fallback);
      if (v0) v0.removeEventListener('canplaythrough', triggerFirst);
    };
  }, [build]);

  // Wheel, Touch, and Keyboard stepping listeners
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (isOverlayOpenRef.current) return;
      e.preventDefault();

      let dx = e.deltaX;
      let dy = e.deltaY;
      if (e.deltaMode === 1) {
        dx *= 33;
        dy *= 33;
      } else if (e.deltaMode === 2) {
        dx *= window.innerHeight;
        dy *= window.innerHeight;
      }

      const raw = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      const absDelta = Math.abs(raw);
      if (absDelta === 0) return;

      const dir = raw > 0 ? 1 : -1;
      const now = performance.now();
      const ws = wheelStateRef.current;

      const isNewRun = now - ws.lastTime > 180;
      if (isNewRun) {
        ws.deltas = [];
        ws.armed = true;
      }

      const prevCount = ws.deltas.length;
      const prevDelta = prevCount > 0 ? ws.deltas[prevCount - 1] : 0;

      if (prevCount > 0 && absDelta < 0.97 * prevDelta) {
        ws.armed = true;
      }

      const recent4 = ws.deltas.slice(-4);
      const avg4 =
        recent4.length > 0
          ? recent4.reduce((a, b) => a + b, 0) / recent4.length
          : 0;

      const isImpulse =
        ws.armed && (isNewRun || absDelta > 1.35 * avg4 + 2);
      const isSustained =
        prevCount >= 2 &&
        absDelta >= 0.98 * avg4 &&
        absDelta >= 8 &&
        now - lastStepTimeRef.current >= 1100;

      ws.deltas.push(absDelta);
      if (ws.deltas.length > 8) ws.deltas.shift();
      ws.lastTime = now;

      if (isImpulse) {
        ws.armed = false;
        step(dir);
      } else if (isSustained) {
        step(dir);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (isOverlayOpenRef.current || e.touches.length === 0) return;
      touchStateRef.current = {
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        stepped: false,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      if (
        isOverlayOpenRef.current ||
        touchStateRef.current.stepped ||
        e.touches.length === 0
      ) {
        return;
      }
      const dx = e.touches[0].clientX - touchStateRef.current.startX;
      const dy = e.touches[0].clientY - touchStateRef.current.startY;
      if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx)) {
        touchStateRef.current.stepped = true;
        step(dy < 0 ? 1 : -1);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isOverlayOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        step(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        step(-1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
      if (queueTimerRef.current !== null) {
        window.clearTimeout(queueTimerRef.current);
      }
      if (slideTimerRef.current !== null) {
        window.clearTimeout(slideTimerRef.current);
      }
    };
  }, [step]);

  const handleAdd = (
    productId: string,
    quantity: number,
    sauce?: string
  ) => {
    onAddSignatureDish(productId, quantity, sauce);
    setJustAddedId(productId);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === productId ? null : curr));
    }, 1400);
  };

  const categoryBySection: ProductCategory[] = [
    'bibimbap',
    'dumplings',
    'chicken',
  ];

  return (
    <main
      className="ss-track"
      style={{ transform: `translateY(${-activeSection * 100}vh)` }}
    >
      {DROP_BUILD_SECTIONS.map((sec, idx) => {
        const HeadingTag = idx === 0 ? 'h1' : 'h2';
        const stage = mediaStages[idx];
        const isShown = shownSections[idx];
        const isAdded = justAddedId === sec.productId;

        return (
          <section
            key={sec.id}
            className={`ss-sec ${sec.hasLeftScrim ? 'sec-with-scrim' : ''} ${
              isShown ? 'shown' : ''
            }`}
            data-reveal={sec.revealTime}
            aria-label={sec.titleLines.join(' ')}
          >
            <div
              className={`ss-media ${
                stage === 'playing'
                  ? 'playing'
                  : stage === 'done'
                  ? 'done'
                  : ''
              }`}
            >
              <img
                className="ss-start"
                src={sec.startStillUrl}
                alt=""
                referrerPolicy="no-referrer"
              />
              <video
                ref={(el) => {
                  videoRefs.current[idx] = el;
                }}
                className="ss-video"
                src={sec.videoUrl}
                muted
                playsInline
                preload="auto"
              />
              <img
                className="ss-end"
                src={sec.finishedPlateUrl}
                alt={sec.plateAltAr}
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="ss-copy">
              <HeadingTag className="ss-title">
                {sec.titleLines[0]}
                <br />
                {sec.titleLines[1]}
              </HeadingTag>

              <p className="ss-desc">{sec.descriptionAr}</p>

              {sec.sizeAr && <p className="ss-size">{sec.sizeAr}</p>}

              <p className={`ss-price ${sec.sizeAr ? 'after-size' : ''}`}>
                {sec.priceEgp}
                <span className="ss-price-unit">ج.م</span>
              </p>

              {sec.sauces && (
                <div
                  className="ss-opts"
                  role="radiogroup"
                  aria-label="اختر الصلصة"
                >
                  {sec.sauces.map((sauce) => (
                    <button
                      key={sauce}
                      type="button"
                      role="radio"
                      aria-checked={chickenSauce === sauce}
                      className={`ss-opt ${
                        chickenSauce === sauce ? 'selected' : ''
                      }`}
                      onClick={() => setChickenSauce(sauce)}
                    >
                      {sauce}
                    </button>
                  ))}
                </div>
              )}

              {sec.hasStepper ? (
                <div className="ss-row">
                  <div className="ss-step" aria-label="الكمية">
                    <button
                      type="button"
                      className="ss-step-btn"
                      aria-label="أقل"
                      onClick={() =>
                        setBibimbapQty((q) => Math.max(1, q - 1))
                      }
                    >
                      <svg
                        viewBox="0 0 18 18"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <path d="M3 9h12" />
                      </svg>
                    </button>
                    <span className="ss-step-val">{bibimbapQty}</span>
                    <button
                      type="button"
                      className="ss-step-btn"
                      aria-label="أكثر"
                      onClick={() =>
                        setBibimbapQty((q) => Math.min(9, q + 1))
                      }
                    >
                      <svg
                        viewBox="0 0 18 18"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <path d="M3 9h12M9 3v12" />
                      </svg>
                    </button>
                  </div>

                  <button
                    type="button"
                    className="ss-add"
                    onClick={() => handleAdd(sec.productId, bibimbapQty)}
                  >
                    {isAdded ? 'تمت الإضافة ✓' : 'أضف إلى الطلب'}
                  </button>
                </div>
              ) : sec.sauces ? (
                <div className="ss-add-after-opts">
                  <button
                    type="button"
                    className="ss-add"
                    onClick={() => handleAdd(sec.productId, 1, chickenSauce)}
                  >
                    {isAdded ? 'تمت الإضافة ✓' : 'أضف إلى الطلب'}
                  </button>
                </div>
              ) : (
                <div className="ss-row">
                  <button
                    type="button"
                    className="ss-add"
                    onClick={() => handleAdd(sec.productId, 1)}
                  >
                    {isAdded ? 'تمت الإضافة ✓' : 'أضف إلى الطلب'}
                  </button>
                </div>
              )}

              <div>
                <button
                  type="button"
                  className="ss-shop-shortcut"
                  onClick={() => onBrowseCategory(categoryBySection[idx])}
                >
                  <span>تصفح المزيد من أصناف {sec.tabLabelAr} في المتجر</span>
                  <span aria-hidden="true">←</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              className="ss-chev"
              aria-label={idx === 2 ? 'العودة للأعلى' : 'الطبق التالي'}
              onClick={() => (idx === 2 ? goTo(0) : step(1))}
            >
              <svg
                viewBox="0 0 34 20"
                fill="none"
                stroke="#efe3cf"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={idx === 2 ? { transform: 'rotate(180deg)' } : undefined}
                aria-hidden="true"
              >
                <path d="M2 2l15 15L32 2" />
              </svg>
            </button>
          </section>
        );
      })}
    </main>
  );
}
