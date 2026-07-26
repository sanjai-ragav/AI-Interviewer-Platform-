"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { WebcamPreview } from "@/components/ui/WebcamPreview";
import { ChevronLeft, CheckCircle, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

export default function ReadyRoomPage() {
  const params = useParams();
  const trackId = params.trackId as string;
  const router = useRouter();


  const [difficulty, setDifficulty] = useState("Medium");
  const [duration, setDuration] = useState("10");

  const formatTrackName = (id: string) => {
    return id.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const handleStart = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      console.error("Error attempting to enable fullscreen:", err);
    }
    router.push(`/interview/${trackId}/workflow?difficulty=${difficulty}&duration=${duration}`);
  };

  return (
    <div className="min-h-screen bg-transparent text-white p-6 relative overflow-hidden flex flex-col items-center justify-center">

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-4xl"
      >
        <button 
          onClick={() => router.push("/dashboard")}
          className="flex items-center text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <ChevronLeft size={20} className="mr-1" /> Back to Dashboard
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Summary & Hardware Checks */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">Ready Room</h1>
              <p className="text-slate-400">
                You selected the <span className="text-white font-medium">{formatTrackName(trackId)}</span> track. Let&apos;s ensure your setup is ready before we begin.
              </p>
            </div>

            <GlassCard className="p-6 space-y-6">
              <h2 className="text-lg font-semibold text-slate-200">Hardware Test</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-[rgba(15,23,42,0.5)] rounded-lg border border-[rgba(255,255,255,0.05)]">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="text-[#10B981]" size={20} />
                    <span className="text-sm font-medium">Camera</span>
                  </div>
                  <span className="text-xs text-[#10B981] bg-[rgba(16,185,129,0.1)] px-2 py-1 rounded-md">Connected</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-[rgba(15,23,42,0.5)] rounded-lg border border-[rgba(255,255,255,0.05)]">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="text-[#10B981]" size={20} />
                    <span className="text-sm font-medium">Microphone</span>
                  </div>
                  <span className="text-xs text-[#10B981] bg-[rgba(16,185,129,0.1)] px-2 py-1 rounded-md">Connected</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-[rgba(15,23,42,0.5)] rounded-lg border border-[rgba(255,255,255,0.05)]">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="text-yellow-500" size={20} />
                    <span className="text-sm font-medium">Network</span>
                  </div>
                  <span className="text-xs text-yellow-500 bg-[rgba(234,179,8,0.1)] px-2 py-1 rounded-md">Fair</span>
                </div>
              </div>

              {/* Interview Settings */}
              <div className="space-y-4 pt-2 border-t border-[rgba(255,255,255,0.1)]">
                <div>
                  <h3 className="text-sm font-medium text-slate-300 mb-2">Difficulty Level</h3>
                  <div className="flex gap-2">
                    {["Easy", "Medium", "Hard"].map((level) => (
                      <button
                        key={level}
                        onClick={() => setDifficulty(level)}
                        className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors border ${
                          difficulty === level
                            ? "bg-[#6610f2] border-[#6610f2] text-white"
                            : "bg-[rgba(15,23,42,0.5)] border-[rgba(255,255,255,0.1)] text-slate-400 hover:text-white hover:border-[rgba(255,255,255,0.2)]"
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-slate-300 mb-2">Duration (Minutes)</h3>
                  <div className="flex gap-2">
                    {["5", "10", "15"].map((mins) => (
                      <button
                        key={mins}
                        onClick={() => setDuration(mins)}
                        className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors border ${
                          duration === mins
                            ? "bg-[#6610f2] border-[#6610f2] text-white"
                            : "bg-[rgba(15,23,42,0.5)] border-[rgba(255,255,255,0.1)] text-slate-400 hover:text-white hover:border-[rgba(255,255,255,0.2)]"
                        }`}
                      >
                        {mins} min
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <Button 
                className="w-full text-md py-6 mt-4 gap-2 bg-[#6610f2] hover:bg-[#6610f2]/90 shadow-[0_0_20px_rgba(102,16,242,0.2)]"
                onClick={handleStart}
              >
                Start Interview Now
              </Button>
            </GlassCard>
            
            <div className="bg-[rgba(220,38,38,0.1)] border border-[rgba(220,38,38,0.2)] p-4 rounded-lg flex gap-3 text-red-200">
              <AlertTriangle className="text-red-500 shrink-0" size={20} />
              <div className="text-sm">
                <p className="font-semibold text-red-400 mb-1">Strict Proctoring Enabled</p>
                <p>The interview will be conducted in full screen. You are <strong>not allowed to switch tabs, minimize the window, or exit full screen</strong>. Doing so will result in immediate termination of your interview.</p>
              </div>
            </div>
          </div>

          {/* Webcam Preview */}
          <div className="flex items-center justify-center">
            <WebcamPreview />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
