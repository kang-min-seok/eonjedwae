// 화면 아래 토스트 한 줄. useToast().show(문구)로 띄우고 일정 시간 뒤 사라진다(새 토스트가 오면 바꿔 낀다).
// 스크린 리더가 읽도록 role="status" 영역에 그린다.

'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';

const DEFAULT_TOAST_MS = 2600;

interface ToastApi {
  show(text: string, ms?: number): void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [text, setText] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback((next: string, ms = DEFAULT_TOAST_MS) => {
    setText(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setText(null), ms);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(88px+env(safe-area-inset-bottom))] z-40 flex justify-center px-4"
      >
        {text && (
          <p className="max-w-[calc(100vw-32px)] rounded-xl bg-fg px-4 py-3 text-sm leading-relaxed font-semibold text-bg shadow-lg">
            {text}
          </p>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast는 ToastProvider 안에서만 쓸 수 있어요');
  return api;
}
