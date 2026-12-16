"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import Image from "next/image";

interface OrderStore {
  subscribe: (fn: () => void) => () => void;
  isVisible: (order: number) => boolean;
  markLoaded: (order: number) => void;
}

function createOrderStore(): OrderStore {
  const loaded = new Set<number>();
  const listeners = new Set<() => void>();
  let revealedUntil = -1;
  let timer: ReturnType<typeof setTimeout> | null = null;

  function emit() {
    for (const fn of listeners) fn();
  }

  function advance() {
    if (timer) return;
    if (!loaded.has(revealedUntil + 1)) return;

    revealedUntil += 1;
    emit();

    if (loaded.has(revealedUntil + 1)) {
      timer = setTimeout(() => {
        timer = null;
        advance();
      }, 45);
    }
  }

  return {
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
        if (listeners.size === 0 && timer) {
          clearTimeout(timer);
          timer = null;
        }
      };
    },
    isVisible(order) {
      return order <= revealedUntil;
    },
    markLoaded(order) {
      if (loaded.has(order)) return;
      loaded.add(order);
      advance();
    },
  };
}

const OrderContext = createContext<OrderStore | null>(null);

export function LoadOrderProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createOrderStore);
  return (
    <OrderContext.Provider value={store}>{children}</OrderContext.Provider>
  );
}

const noopSubscribe = () => () => {};

export function OrderedImage({
  order,
  className = "",
  alt,
  ...props
}: ComponentProps<typeof Image> & { order: number }) {
  const store = useContext(OrderContext);
  const imgRef = useRef<HTMLImageElement>(null);

  const isImmediate = props.loading === "eager" || props.priority === true;

  const visible = useSyncExternalStore(
    store && !isImmediate ? store.subscribe : noopSubscribe,
    store && !isImmediate ? () => store.isVisible(order) : () => true,
    () => isImmediate,
  );

  useEffect(() => {
    if (!store) return;
    const done = () => store.markLoaded(order);
    if (imgRef.current?.complete) {
      done();
      return;
    }
    const fallback = setTimeout(done, 2400);
    return () => clearTimeout(fallback);
  }, [store, order]);

  return (
    <Image
      {...props}
      ref={imgRef}
      alt={alt}
      className={`seq-img ${className}`.trim()}
      data-ready={store ? (visible ? "true" : "false") : "true"}
      onLoad={(e) => {
        store?.markLoaded(order);
        props.onLoad?.(e);
      }}
      onError={(e) => {
        store?.markLoaded(order);
        props.onError?.(e);
      }}
    />
  );
}
