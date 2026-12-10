import React, { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";

export interface CartLine {
  id: string;
  name: string;
  price: number;
  qty: number;
  image?: string;
  customDetails?: string;
}

interface CartState {
  lines: CartLine[];
}

type CartAction =
  | { type: "ADD"; line: Omit<CartLine, "qty">; qty?: number }
  | { type: "SET_QTY"; id: string; qty: number }
  | { type: "HYDRATE"; lines: CartLine[] };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "HYDRATE":
      return { lines: action.lines };
    case "ADD": {
      const qty = action.qty ?? 1;
      const existing = state.lines.find((l) => l.id === action.line.id);
      if (existing && !action.line.customDetails) {
        return {
          lines: state.lines.map((l) =>
            l.id === action.line.id ? { ...l, qty: l.qty + qty } : l
          ),
        };
      }
      return { lines: [...state.lines, { ...action.line, qty }] };
    }
    case "SET_QTY": {
      const qty = Math.max(0, action.qty);
      if (qty === 0) {
        return { lines: state.lines.filter((l) => l.id !== action.id) };
      }
      return {
        lines: state.lines.map((l) => (l.id === action.id ? { ...l, qty } : l)),
      };
    }
    default:
      return state;
  }
}

const STORAGE_KEY = "bluero_cart";

interface CartContextValue {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  addItem: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadSavedLines(): CartLine[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Read the saved bag synchronously so a refresh never starts empty (and never overwrites the saved copy).
  const [state, dispatch] = useReducer(cartReducer, undefined, () => ({ lines: loadSavedLines() }));
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.lines));
    } catch {
      // storage full or blocked (private mode) — the bag still works for this session
    }
  }, [state.lines]);

  // keep the bag in sync across open tabs
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) dispatch({ type: "HYDRATE", lines: loadSavedLines() });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const itemCount = useMemo(() => state.lines.reduce((n, l) => n + l.qty, 0), [state.lines]);
  const subtotal = useMemo(
    () => state.lines.reduce((n, l) => n + l.qty * l.price, 0),
    [state.lines]
  );

  const value: CartContextValue = {
    lines: state.lines,
    itemCount,
    subtotal,
    addItem: (line, qty) => {
      dispatch({ type: "ADD", line, qty });
      setIsOpen(true);
    },
    setQty: (id, qty) => dispatch({ type: "SET_QTY", id, qty }),
    isOpen,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
