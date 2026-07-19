import { create } from "zustand";

export interface Toast {
  id: string;
  variant: "success" | "danger";
  message: string;
}

interface ToastState {
  toasts: Toast[];
  push: (variant: Toast["variant"], message: string) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (variant, message) =>
    set((state) => ({
      toasts: [
        ...state.toasts,
        { id: `${Date.now()}-${Math.random()}`, variant, message },
      ],
    })),
  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
