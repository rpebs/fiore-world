import { useEffect, useRef } from 'react';
import { AppMode } from '../types';

interface GamepadActions {
  enabled: boolean;
  mode: AppMode;
  onPrev: () => void;
  onNext: () => void;
  onInteract: () => void;
  onFeed: () => void;
  onWaveFiore: () => void;
  onPrevMode: () => void;
  onNextMode: () => void;
  onSelectFindSlot: (slotIndex: number) => void;
}

export function useGamepadAndKeys(actions: GamepadActions): void {
  const actionsRef = useRef(actions);
  actionsRef.current = actions;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const a = actionsRef.current;
      if (!a.enabled) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (a.mode === 'find' || a.mode === 'count' || a.mode === 'shadow' || a.mode === 'compare')
          a.onSelectFindSlot(0);
        else a.onPrev();
      } else if (e.key === 'ArrowUp') {
        if (a.mode === 'find' || a.mode === 'count' || a.mode === 'shadow') {
          e.preventDefault();
          a.onSelectFindSlot(1);
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (a.mode === 'compare') a.onSelectFindSlot(1);
        else if (a.mode === 'find' || a.mode === 'count' || a.mode === 'shadow') a.onSelectFindSlot(2);
        else a.onNext();
      } else if (e.key === ' ' || e.key === 'Enter') {
        if ((e.target as HTMLElement)?.tagName === 'BUTTON') return;
        e.preventDefault();
        a.onInteract();
      } else if (e.key.toLowerCase() === 'f') {
        a.onFeed();
      } else if (e.key.toLowerCase() === 'h') {
        a.onWaveFiore();
      } else if (
        e.key === '1' &&
        (a.mode === 'find' || a.mode === 'count' || a.mode === 'shadow' || a.mode === 'compare')
      ) {
        a.onSelectFindSlot(0);
      } else if (
        e.key === '2' &&
        (a.mode === 'find' || a.mode === 'count' || a.mode === 'shadow' || a.mode === 'compare')
      ) {
        a.onSelectFindSlot(1);
      } else if (e.key === '3' && (a.mode === 'find' || a.mode === 'count' || a.mode === 'shadow')) {
        a.onSelectFindSlot(2);
      } else if (e.key === '[') {
        a.onPrevMode();
      } else if (e.key === ']') {
        a.onNextMode();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const prevButtons: Record<number, boolean> = {};
    let prevAxisDir = 0;

    const poll = () => {
      const a = actionsRef.current;
      if (a.enabled && typeof navigator.getGamepads === 'function') {
        const pads = navigator.getGamepads();
        const pad = pads ? Array.from(pads).find((p) => p && p.connected) : undefined;
        if (pad) {
          const isPressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
          const edge = (idx: number) => {
            const now = isPressed(idx);
            const was = Boolean(prevButtons[idx]);
            prevButtons[idx] = now;
            return now && !was;
          };

          // A (0), X (2), Y (3), LB (4), RB (5), D-pad Up/Left/Right (12, 14, 15)
          if (edge(0)) a.onInteract();
          if (edge(2)) a.onFeed();
          if (edge(3)) a.onWaveFiore();
          if (edge(4)) a.onPrevMode();
          if (edge(5)) a.onNextMode();

          if (edge(14)) {
            if (a.mode === 'find' || a.mode === 'count' || a.mode === 'shadow' || a.mode === 'compare')
              a.onSelectFindSlot(0);
            else a.onPrev();
          }
          if (edge(12) && (a.mode === 'find' || a.mode === 'count' || a.mode === 'shadow')) {
            a.onSelectFindSlot(1);
          }
          if (edge(15)) {
            if (a.mode === 'compare') a.onSelectFindSlot(1);
            else if (a.mode === 'find' || a.mode === 'count' || a.mode === 'shadow')
              a.onSelectFindSlot(2);
            else a.onNext();
          }

          const ax = pad.axes[0] ?? 0;
          const dir = ax < -0.58 ? -1 : ax > 0.58 ? 1 : 0;
          if (dir !== 0 && dir !== prevAxisDir) {
            if (dir < 0) {
              if (a.mode === 'find' || a.mode === 'count' || a.mode === 'shadow' || a.mode === 'compare')
                a.onSelectFindSlot(0);
              else a.onPrev();
            } else {
              if (a.mode === 'compare') a.onSelectFindSlot(1);
              else if (a.mode === 'find' || a.mode === 'count' || a.mode === 'shadow')
                a.onSelectFindSlot(2);
              else a.onNext();
            }
          }
          prevAxisDir = dir;
        }
      }
      rafId = requestAnimationFrame(poll);
    };

    rafId = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(rafId);
  }, []);
}
