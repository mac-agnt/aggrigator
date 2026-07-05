"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useKeyos } from "@/lib/store";
import { CheckIcon } from "./icons";

export function Toast() {
  const { state } = useKeyos();

  return (
    <AnimatePresence>
      {state.toast && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
          style={{
            position: "fixed",
            bottom: 28,
            left: "50%",
            translate: "-50% 0",
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 18px",
            background: "#1F221C",
            color: "#fff",
            borderRadius: 10,
            fontSize: 13.5,
            fontWeight: 500,
            boxShadow: "0 8px 24px rgba(0,0,0,.25)",
            zIndex: 100,
          }}
        >
          <CheckIcon size={16} color="#A9C088" strokeWidth={2.6} />
          {state.toast}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
