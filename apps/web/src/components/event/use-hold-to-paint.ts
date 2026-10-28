// 꾹 눌러 칠하기 입력 훅(시험판 이식). 터치는 280ms 누르고 있어야 칠하기가 시작되고, 그 전에 10px 넘게 움직이면 스크롤로 본다.
// 칠하는 동안은 브라우저 스크롤을 막고 화면 위·아래 끝에서 자동으로 스크롤한다. 마우스는 누르는 즉시 칠한다. 손을 떼면 onCommit.
// 넓은 화면(instantTouch)에서는 터치도 마우스처럼 즉시 칠한다.

import type { SlotPosition, SlotSet } from '@eonjedwae/core';
import { applyPaintRect, encodeSlot, paintModeAt, toggleCode } from '@eonjedwae/core';
import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

export const LONG_PRESS_MS = 280;
const MOVE_TOLERANCE_PX = 10;
const SCROLL_ZONE_BELOW_BAND_PX = 40;
const SCROLL_ZONE_ABOVE_BOTTOM_PX = 56;
const SCROLL_STEP_MIN_PX = 2;
const SCROLL_STEP_MAX_PX = 18;
const SCROLL_STEP_DIVISOR = 4;
const CELL_EDGE_INSET_PX = 2;
const VIBRATE_MS = 12;
const PRIMARY_BUTTON = 0;

export const DATE_INDEX_ATTRIBUTE = 'data-date-index';
export const SLOT_ATTRIBUTE = 'data-slot';

export type PaintInput = 'touch' | 'mouse';

export interface PressRingState {
  x: number;
  y: number;
  phase: 'charging' | 'go';
}

interface Drag {
  pointerId: number;
  input: PaintInput;
  anchor: SlotPosition;
  current: SlotPosition;
  paint: boolean;
  snapshot: SlotSet;
  result: Set<number>;
  x: number;
  y: number;
  raf: number;
  moved: boolean;
  /** 꾹 누르지 않고 누르는 즉시 시작한 드래그 */
  instant: boolean;
}

interface Pending {
  pointerId: number;
  cell: SlotPosition;
  x: number;
  y: number;
  timer: ReturnType<typeof setTimeout>;
}

export interface HoldToPaintOptions {
  enabled: boolean;
  cellsRef: RefObject<HTMLElement | null>;
  bandRef: RefObject<HTMLElement | null>;
  visibleDates: readonly number[];
  slots: SlotSet;
  /** 드래그 중 미리보기 */
  onPreview(next: Set<number>): void;
  /** 손을 뗐을 때 확정 */
  onCommit(next: Set<number>): void;
  /** 실제로 여러 칸을 끌어 칠했을 때 */
  onDragged(input: PaintInput): void;
  /** 짧게 탭해 한 칸만 바꿨을 때 */
  onTap(input: PaintInput): void;
  /** 터치도 꾹 누르지 않고 바로 칠한다(넓은 화면) */
  instantTouch: boolean;
}

function positionOf(element: Element | null, container: HTMLElement | null): SlotPosition | null {
  const cell = element?.closest(`[${SLOT_ATTRIBUTE}]`);
  if (!cell || !container?.contains(cell)) return null;
  return {
    dateIndex: Number(cell.getAttribute(DATE_INDEX_ATTRIBUTE)),
    slot: Number(cell.getAttribute(SLOT_ATTRIBUTE)),
  };
}

function inputOf(pointerType: string): PaintInput {
  return pointerType === 'mouse' ? 'mouse' : 'touch';
}

export function useHoldToPaint(options: HoldToPaintOptions) {
  const latest = useRef(options);
  const drag = useRef<Drag | null>(null);
  const pending = useRef<Pending | null>(null);
  const [ring, setRing] = useState<PressRingState | null>(null);
  const [armedCode, setArmedCode] = useState<number | null>(null);

  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    function cellAt(x: number, y: number): SlotPosition | null {
      const container = latest.current.cellsRef.current;
      if (!container) return null;
      const rect = container.getBoundingClientRect();
      const bandBottom = latest.current.bandRef.current?.getBoundingClientRect().bottom ?? 0;
      const clampedX = Math.min(
        Math.max(x, rect.left + CELL_EDGE_INSET_PX),
        rect.right - CELL_EDGE_INSET_PX,
      );
      const clampedY = Math.min(
        Math.max(y, Math.max(rect.top, bandBottom) + CELL_EDGE_INSET_PX),
        Math.min(rect.bottom, window.innerHeight) - CELL_EDGE_INSET_PX,
      );
      return positionOf(document.elementFromPoint(clampedX, clampedY), container);
    }

    function applyRect(current: Drag) {
      current.result = applyPaintRect({
        snapshot: current.snapshot,
        anchor: current.anchor,
        current: current.current,
        visibleDates: latest.current.visibleDates,
        paint: current.paint,
      });
      latest.current.onPreview(current.result);
    }

    function moveDrag(current: Drag, x: number, y: number) {
      current.x = x;
      current.y = y;
      const cell = cellAt(x, y);
      if (!cell) return;
      if (cell.dateIndex === current.current.dateIndex && cell.slot === current.current.slot)
        return;
      current.current = cell;
      current.moved = true;
      applyRect(current);
    }

    function autoScroll() {
      const current = drag.current;
      if (!current) return;
      const bandBottom = latest.current.bandRef.current?.getBoundingClientRect().bottom ?? 0;
      const top = bandBottom + SCROLL_ZONE_BELOW_BAND_PX;
      const bottom = window.innerHeight - SCROLL_ZONE_ABOVE_BOTTOM_PX;
      const step = (distance: number) =>
        Math.min(
          SCROLL_STEP_MAX_PX,
          SCROLL_STEP_MIN_PX + Math.ceil(distance / SCROLL_STEP_DIVISOR),
        );
      const dy =
        current.y < top
          ? -step(top - current.y)
          : current.y > bottom
            ? step(current.y - bottom)
            : 0;
      if (dy) {
        window.scrollBy(0, dy);
        moveDrag(current, current.x, current.y);
      }
      current.raf = requestAnimationFrame(autoScroll);
    }

    function clearPending() {
      if (!pending.current) return;
      clearTimeout(pending.current.timer);
      pending.current = null;
      setArmedCode(null);
    }

    function startDrag(
      pointerId: number,
      input: PaintInput,
      cell: SlotPosition,
      x: number,
      y: number,
      instant: boolean,
    ) {
      const snapshot = latest.current.slots;
      const current: Drag = {
        pointerId,
        input,
        anchor: cell,
        current: cell,
        paint: paintModeAt(snapshot, encodeSlot(cell)),
        snapshot,
        result: new Set(snapshot),
        x,
        y,
        raf: 0,
        moved: false,
        instant,
      };
      drag.current = current;
      applyRect(current);
      current.raf = requestAnimationFrame(autoScroll);
    }

    function endDrag() {
      const current = drag.current;
      if (!current) return;
      cancelAnimationFrame(current.raf);
      drag.current = null;
      latest.current.onCommit(current.result);
      if (current.moved) latest.current.onDragged(current.input);
    }

    function onPointerDown(event: PointerEvent) {
      if (!latest.current.enabled || drag.current) return;
      if (event.pointerType === 'mouse' && event.button !== PRIMARY_BUTTON) return;
      const cell = positionOf(event.target as Element, latest.current.cellsRef.current);
      if (!cell) return;
      if (event.pointerType === 'mouse' || latest.current.instantTouch) {
        event.preventDefault();
        startDrag(
          event.pointerId,
          inputOf(event.pointerType),
          cell,
          event.clientX,
          event.clientY,
          true,
        );
        return;
      }
      clearPending();
      setArmedCode(encodeSlot(cell));
      setRing({ x: event.clientX, y: event.clientY, phase: 'charging' });
      const { pointerId, clientX, clientY } = event;
      pending.current = {
        pointerId,
        cell,
        x: clientX,
        y: clientY,
        timer: setTimeout(() => {
          clearPending();
          setRing({ x: clientX, y: clientY, phase: 'go' });
          navigator.vibrate?.(VIBRATE_MS);
          startDrag(pointerId, 'touch', cell, clientX, clientY, false);
        }, LONG_PRESS_MS),
      };
    }

    function onPointerMove(event: PointerEvent) {
      const waiting = pending.current;
      if (
        waiting &&
        event.pointerId === waiting.pointerId &&
        Math.hypot(event.clientX - waiting.x, event.clientY - waiting.y) > MOVE_TOLERANCE_PX
      ) {
        clearPending();
        setRing(null);
      }
      if (drag.current && event.pointerId === drag.current.pointerId) {
        moveDrag(drag.current, event.clientX, event.clientY);
      }
    }

    function onPointerUp(event: PointerEvent) {
      const waiting = pending.current;
      if (waiting && event.pointerId === waiting.pointerId) {
        clearPending();
        setRing(null);
        latest.current.onCommit(toggleCode(latest.current.slots, encodeSlot(waiting.cell)));
        latest.current.onTap(inputOf(event.pointerType));
      }
      if (drag.current && event.pointerId === drag.current.pointerId) {
        if (drag.current.instant && !drag.current.moved) {
          latest.current.onTap(drag.current.input);
        }
        endDrag();
      }
    }

    function onPointerCancel(event: PointerEvent) {
      if (pending.current?.pointerId === event.pointerId) {
        clearPending();
        setRing(null);
      }
      if (drag.current?.pointerId === event.pointerId) endDrag();
    }

    /** 칠하는 동안만 브라우저 스크롤을 막는다. passive: false여야 preventDefault가 먹는다. */
    function onTouchMove(event: TouchEvent) {
      if (drag.current) event.preventDefault();
    }

    function onContextMenu(event: Event) {
      event.preventDefault();
    }

    const cells = latest.current.cellsRef.current;
    cells?.addEventListener('pointerdown', onPointerDown);
    cells?.addEventListener('touchmove', onTouchMove, { passive: false });
    cells?.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    return () => {
      clearPending();
      if (drag.current) cancelAnimationFrame(drag.current.raf);
      drag.current = null;
      cells?.removeEventListener('pointerdown', onPointerDown);
      cells?.removeEventListener('touchmove', onTouchMove);
      cells?.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    };
  }, []);

  return { ring, armedCode, clearRing: () => setRing(null) };
}
