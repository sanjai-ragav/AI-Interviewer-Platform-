"use client";

import { motion } from "framer-motion";

export const WaveformVisualizer = ({ isSpeaking = false }: { isSpeaking?: boolean }) => {
  return (
    <div className="flex items-center justify-center gap-1 h-12 min-w-16">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="w-1.5 bg-white rounded-full"
          animate={{
            height: isSpeaking ? ["20%", "100%", "30%", "80%", "20%"] : "20%",
          }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};
