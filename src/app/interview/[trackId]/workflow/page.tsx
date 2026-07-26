"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { WaveformVisualizer } from "@/components/ui/WaveformVisualizer";
import { PhoneOff, Mic, MicOff, AlertTriangle, Maximize } from "lucide-react";
import Webcam from "react-webcam";
import Vapi from "@vapi-ai/web";

// Initialize Vapi instance
const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || "");

export default function InterviewWorkflowPage() {
  const params = useParams();
  const trackId = params.trackId as string;
  const router = useRouter();
  const searchParams = useSearchParams();
  const difficulty = searchParams.get("difficulty") || "Medium";
  const durationLimit = parseInt(searchParams.get("duration") || "10", 10);

  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [micEnabled, setMicEnabled] = useState(true);
  const [duration, setDuration] = useState(0);
  const [callStatus, setCallStatus] = useState<"inactive" | "loading" | "active">("inactive");
  const [callId, setCallId] = useState<string | null>(null);
  
  // Proctoring state
  const [violations, setViolations] = useState(0);
  const [showViolationWarning, setShowViolationWarning] = useState(false);
  const isMountedRef = useRef(false);

  // Subtitle state
  const [subtitle, setSubtitle] = useState<{ role: string, text: string } | null>(null);
  const subtitleTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    vapi.on("call-start", () => setCallStatus("active"));
    vapi.on("call-end", () => setCallStatus("inactive"));
    vapi.on("speech-start", () => setIsAiSpeaking(true));
    vapi.on("speech-end", () => setIsAiSpeaking(false));
    
    // Listen for messages to update subtitles and capture callId
    vapi.on("message", (message) => {
      if (message.type === "call-update" && message.call?.id) {
        setCallId(message.call.id);
      } else if (message.call?.id) {
        setCallId(message.call.id);
      }
      if (message.type === "transcript" && message.transcriptType === "final") {
        setSubtitle({ role: message.role, text: message.transcript });
        
        // Clear old subtitles after a few seconds
        if (subtitleTimeoutRef.current) clearTimeout(subtitleTimeoutRef.current);
        subtitleTimeoutRef.current = setTimeout(() => setSubtitle(null), 5000);
      }
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vapi.on("error", (e: any) => {
      // Ignore expected errors from Daily.co when ending the call
      if (
        (typeof e === 'string' && (e.includes("Meeting ended due to ejection") || e.includes("Meeting has ended"))) ||
        e?.message?.includes("Meeting ended due to ejection") || 
        e?.message?.includes("Meeting has ended") ||
        e?.errorMsg?.includes("Meeting ended due to ejection")
      ) {
        setCallStatus("inactive");
        return;
      }
      
      console.error(e);
      setCallStatus("inactive");
    });

    // Start the Vapi call automatically or based on user interaction
    // We'll configure a basic assistant tailored to the track
    const startInterview = async () => {
      setCallStatus("loading");
      try {
        const call = await vapi.start({
          name: `${trackId} Interviewer`,
          firstMessage: `Hello! I am your AI interviewer for the ${trackId.replace('-', ' ')} track. Are you ready to begin?`,
          model: {
            provider: "openai",
            model: "gpt-3.5-turbo",
            messages: [
              {
                role: "system",
                content: `You are an expert technical interviewer conducting an interview for the ${trackId.replace('-', ' ')} track. The difficulty level is set to ${difficulty}. Please adjust the complexity of your questions accordingly. The interview duration is roughly ${durationLimit} minutes. Ask relevant technical questions, listen to the candidate's answers, and provide a realistic interview experience. Keep your responses concise.`
              }
            ]
          },
          voice: {
            provider: "11labs",
            voiceId: "bIHbv24MWmeRgasZH58o" // Example voice (Will)
          },
          analysisPlan: {
            structuredDataPlan: {
              schema: {
                type: "object",
                properties: {
                  communicationScore: { type: "number", description: "Score from 0 to 100 representing communication skills." },
                  technicalScore: { type: "number", description: "Score from 0 to 100 representing technical accuracy." },
                  sentimentScore: { type: "number", description: "Score from 0 to 100 representing confidence and positive sentiment." },
                  whatWentWell: { type: "string", description: "A short paragraph describing what the candidate did well." },
                  areasForImprovement: { type: "string", description: "A short paragraph describing where the candidate can improve." }
                },
                required: ["communicationScore", "technicalScore", "sentimentScore", "whatWentWell", "areasForImprovement"]
              }
            }
          }
        });
        
        if (call && call.id) {
          setCallId(call.id);
        }
      } catch (err) {
        console.error("Failed to start Vapi:", err);
        setCallStatus("inactive");
      }
    };

    startInterview();

    return () => {
      // Delay the stop slightly to allow WASM workers to initialize if it was just started
      // This prevents the WASM_OR_WORKER_NOT_READY error during React Strict Mode double mounts
      setTimeout(() => {
        try {
          vapi.stop();
        } catch (e) {
          // Ignore internal daily.co cleanup errors
          console.debug("Vapi cleanup caught:", e);
        }
        vapi.removeAllListeners();
      }, 500);
    };
  }, [trackId, difficulty, durationLimit]);

  // Timer and Auto-End Logic
  useEffect(() => {
    const timer = setInterval(() => {
      // Don't count time if warning is showing
      if (showViolationWarning) return;
      
      setDuration(d => {
        const nextDuration = d + 1;
        // Auto end interview if duration limit is reached
        if (nextDuration >= durationLimit * 60) {
          vapi.stop();
          router.push(`/interview/${trackId}/feedback${callId ? `?callId=${callId}` : ''}`);
        }
        return nextDuration;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [durationLimit, trackId, router, callId, showViolationWarning]);

  // Proctoring Logic (Visibility & Fullscreen)
  useEffect(() => {
    isMountedRef.current = true;
    let warningTimeout: NodeJS.Timeout;

    const handleViolation = () => {
      if (showViolationWarning) return; // Already showing warning
      
      setViolations(prev => {
        const newViolations = prev + 1;
        if (newViolations >= 2) {
          // Second strike: Terminate immediately
          vapi.stop();
          router.push(`/interview/${trackId}/feedback?terminated=true`);
        } else {
          // First strike: Show warning
          setShowViolationWarning(true);
          // Mute user temporarily while warning is up
          if (micEnabled) vapi.setMuted(true);
        }
        return newViolations;
      });
    };

    const handleVisibilityChange = () => {
      if (document.hidden && isMountedRef.current && callStatus !== "inactive") {
        handleViolation();
      }
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && isMountedRef.current && callStatus !== "inactive") {
        // Give a tiny buffer in case it's just transitioning
        warningTimeout = setTimeout(() => {
           if (!document.fullscreenElement && !showViolationWarning) {
              handleViolation();
           }
        }, 500);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      isMountedRef.current = false;
      clearTimeout(warningTimeout);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [callStatus, router, trackId, showViolationWarning, micEnabled]);

  const resumeFromWarning = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (e) {
      console.error(e);
    }
    setShowViolationWarning(false);
    if (micEnabled) vapi.setMuted(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleEndInterview = () => {
    vapi.stop();
    router.push(`/interview/${trackId}/feedback${callId ? `?callId=${callId}` : ''}`);
  };

  const toggleMic = () => {
    const newState = !micEnabled;
    setMicEnabled(newState);
    vapi.setMuted(!newState);
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col p-4 sm:p-6 overflow-hidden relative">
      <div className="absolute inset-0 z-0">
        {/* Removed neon blur */}
      </div>

      {showViolationWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-red-500/30 rounded-2xl p-8 max-w-lg w-full text-center shadow-[0_0_50px_rgba(220,38,38,0.2)]">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="text-red-500" size={40} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Rule Violation Detected</h2>
            <p className="text-slate-300 mb-6">
              You have switched tabs or exited full-screen mode. This is a strict proctored environment. 
              <br/><br/>
              <strong className="text-red-400">This is your final warning.</strong> If you do this again, the interview will be immediately terminated.
            </p>
            <button
              onClick={resumeFromWarning}
              className="w-full py-4 bg-[#6610f2] hover:bg-[#6610f2]/90 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Maximize size={20} />
              I Understand. Return to Fullscreen
            </button>
          </div>
        </div>
      )}

      <header className="relative z-10 flex items-center justify-between p-4 mb-4">
        <div className="flex flex-col">
          <span className="text-white font-medium">Technical Interview</span>
          <span className="text-slate-400 text-sm">Track: {trackId.replace('-', ' ')}</span>
        </div>
        <div className="bg-[rgba(15,23,42,0.8)] border border-[rgba(255,255,255,0.1)] px-4 py-1.5 rounded-full text-slate-200 font-mono text-sm shadow-inner">
          {formatTime(duration)}
        </div>
      </header>

      <main className="relative z-10 flex-1 grid grid-rows-[1fr_auto] md:grid-rows-1 md:grid-cols-[1fr_300px] lg:grid-cols-[1fr_400px] gap-6 max-h-[calc(100vh-120px)]">
        
        {/* Main AI Focus Area */}
        <GlassCard className="flex flex-col items-center justify-center relative shadow-2xl bg-[rgba(15,23,42,0.6)]">
          <motion.div 
            animate={{ scale: isAiSpeaking ? 1.05 : 1 }} 
            transition={{ duration: 0.5 }}
            className={`w-32 h-32 md:w-48 md:h-48 rounded-full flex items-center justify-center mb-8
              border-2 transition-colors duration-500
              ${isAiSpeaking ? 'border-white/50 bg-white/5' : 'border-slate-700 bg-slate-900/50'}
              `}
          >
            <WaveformVisualizer isSpeaking={isAiSpeaking} />
          </motion.div>

          <div className="text-center space-y-2 z-10">
            <h2 className="text-2xl font-semibold text-white">AI Interviewer</h2>
            <p className={`text-sm transition-colors duration-300 font-medium ${isAiSpeaking ? "text-slate-300" : "text-slate-500"}`}>
              {callStatus === "loading" ? "Connecting..." : isAiSpeaking ? "AI is speaking..." : "Listening to you..."}
            </p>
          </div>

          {/* Subtitle Overlay */}
          {subtitle && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-6 left-6 right-6"
            >
              <div className="bg-[rgba(0,0,0,0.6)] backdrop-blur-md p-4 rounded-xl border border-[rgba(255,255,255,0.1)] text-center shadow-lg">
                <span className={`text-xs font-bold uppercase tracking-wider mb-1 block ${subtitle.role === 'assistant' ? 'text-purple-400' : 'text-blue-400'}`}>
                  {subtitle.role === 'assistant' ? 'AI Interviewer' : 'You'}
                </span>
                <p className="text-white text-sm md:text-base font-medium">
                  &quot;{subtitle.text}&quot;
                </p>
              </div>
            </motion.div>
          )}
        </GlassCard>

        {/* Right Sidebar - User feed & Controls */}
        <div className="flex flex-col gap-6">
          <GlassCard className="flex-1 max-h-[300px] md:max-h-none overflow-hidden relative">
            <Webcam 
              audio={false} 
              mirrored 
              className="w-full h-full object-cover" 
            />
            <div className="absolute bottom-3 left-3 bg-[rgba(0,0,0,0.6)] backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              You
            </div>
            {!micEnabled && (
              <div className="absolute top-3 right-3 bg-[rgba(220,38,38,0.8)] p-2 rounded-full text-white">
                <MicOff size={16} />
              </div>
            )}
          </GlassCard>

          <GlassCard className="p-4 flex flex-col gap-4 bg-[rgba(30,41,59,0.5)]">
            <div className="flex justify-center gap-4">
              <button 
                onClick={toggleMic}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors 
                  ${micEnabled ? 'bg-[rgba(255,255,255,0.1)] text-white hover:bg-[rgba(255,255,255,0.2)]' : 'bg-slate-700 text-slate-400'}`}
              >
                {micEnabled ? <Mic size={24} /> : <MicOff size={24} />}
              </button>

              <button 
                onClick={handleEndInterview}
                className="w-14 h-14 rounded-full flex items-center justify-center bg-red-500 text-white hover:bg-red-600 shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-colors"
                title="End Interview"
              >
                <PhoneOff size={24} />
              </button>
            </div>
            <p className="text-center text-xs text-slate-400 font-medium">Interview Controls</p>
          </GlassCard>
        </div>

      </main>
    </div>
  );
}
