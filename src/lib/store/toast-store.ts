"use client";

import { create } from "zustand";

export interface Toast {
  id: number;
  message: string;
  tone: "ok" | "info" | "warn";
}

interface ToastState {
  toasts: Toast[];
  push: (message: string, tone?: Toast["tone"], ms?: number) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (message, tone = "ok", ms = 2800) => {
    const id = nextId++;
    // keep at most two on screen; the oldest makes way
    set((s) => ({ toasts: [...s.toasts.slice(-1), { id, message, tone }] }));
    setTimeout(() => get().dismiss(id), ms);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
