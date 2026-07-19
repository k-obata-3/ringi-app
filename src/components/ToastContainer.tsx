"use client";

import { Toast, ToastContainer as BsToastContainer } from "react-bootstrap";
import { useToastStore } from "@/store/toastStore";

export function AppToastContainer() {
  const { toasts, dismiss } = useToastStore();

  return (
    <BsToastContainer position="top-end" className="p-3" style={{ zIndex: 1080 }}>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          bg={toast.variant}
          onClose={() => dismiss(toast.id)}
          delay={4000}
          autohide
        >
          <Toast.Body className={toast.variant === "danger" ? "text-white" : ""}>
            {toast.message}
          </Toast.Body>
        </Toast>
      ))}
    </BsToastContainer>
  );
}
