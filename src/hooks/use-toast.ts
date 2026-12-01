"use client";

import * as React from "react";

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 4000;

type ToastVariant = "default" | "success" | "destructive";

interface ToastItem {
  id: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  action?: React.ReactNode;
  duration?: number;
  open: boolean;
}

type Action =
  | { type: "ADD"; toast: Omit<ToastItem, "id" | "open"> }
  | { type: "DISMISS"; id: string }
  | { type: "REMOVE"; id: string };

let count = 0;
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

const listeners: Array<(state: ToastItem[]) => void> = [];
let memoryState: ToastItem[] = [];

function dispatch(action: Action) {
  memoryState = reducer(memoryState, action);
  listeners.forEach((l) => l(memoryState));
}

function reducer(state: ToastItem[], action: Action): ToastItem[] {
  switch (action.type) {
    case "ADD":
      return [{ ...action.toast, id: genId(), open: true }, ...state].slice(0, TOAST_LIMIT);
    case "DISMISS":
      return state.map((t) => (t.id === action.id ? { ...t, open: false } : t));
    case "REMOVE":
      return state.filter((t) => t.id !== action.id);
  }
}

export function toast(props: Omit<ToastItem, "id" | "open">) {
  dispatch({ type: "ADD", toast: props });
}

export function useToast() {
  const [state, setState] = React.useState<ToastItem[]>(memoryState);

  React.useEffect(() => {
    listeners.push(setState);
    return () => {
      const idx = listeners.indexOf(setState);
      if (idx > -1) listeners.splice(idx, 1);
    };
  }, []);

  return {
    toasts: state,
    toast,
    dismiss: (id: string) => {
      dispatch({ type: "DISMISS", id });
      setTimeout(() => dispatch({ type: "REMOVE", id }), TOAST_REMOVE_DELAY);
    },
  };
}
