"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { RadialChart } from "@/components/ui/RadialChart";
import { CheckCircle, Home, FileText, TrendingUp, Presentation, AlertTriangle } from "lucide-react";

function FeedbackContent() {
  const params = useParams();
  const trackId = params.trackId as string;
  const router = useRouter();

  const searchParams = useSearchParams();
  const callId = searchParams.get("callId");
  const terminated = searchParams.get("terminated") === "true";

  const [loading, setLoading] = useState(!!callId);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [error, setError] = useState<string | null>(null);
  
  // Default/Mock scores fallback
  const [metrics, setMetrics] = useState({
    communication: 0,
    technical: 0,
    sentiment: 0,
  });
  const [feedback, setFeedback] = useState({
    whatWentWell: "The interview was ended before the AI could gather enough information to evaluate your performance.",
    areasForImprovement: "Try completing a full interview session next time so the AI can provide detailed, constructive feedback."
  });

  useEffect(() => {
    if (!callId) return;

    let isMounted = true;
    let pollCount = 0;
    const maxPolls = 15; // Poll for up to 45 seconds
    let timeoutId: NodeJS.Timeout;
    
    const fetchAnalysis = async () => {
      try {
        const res = await fetch(`/api/evaluate?callId=${callId}`);
        const data = await res.json();

        if (data.analysis) {
          setMetrics({
            communication: data.analysis.communicationScore ?? 85,
            technical: data.analysis.technicalScore ?? 72,
            sentiment: data.analysis.sentimentScore ?? 90,
          });
          setFeedback(prev => ({
            whatWentWell: data.analysis.whatWentWell || prev.whatWentWell,
            areasForImprovement: data.analysis.areasForImprovement || prev.areasForImprovement
          }));
          if (isMounted) setLoading(false);
          return true; // Done
        } else if (data.status === "ended") {
          // Analysis still generating, we will poll again
          return false;
        } else if (data.error) {
          console.error(data.error);
          if (isMounted) setLoading(false);
          return true; // Stop on error
        }
      } catch (err) {
        console.error("Failed to fetch evaluation:", err);
        if (isMounted) {
          setError("Failed to load interview analysis.");
          setLoading(false);
        }
        return true; // Stop on error
      }
      return false;
    };

    const poll = async () => {
      if (!isMounted) return;
      const done = await fetchAnalysis();
      if (!isMounted) return;
      
      if (!done && pollCount < maxPolls) {
        pollCount++;
        timeoutId = setTimeout(poll, 3000);
      } else if (!done && pollCount >= maxPolls) {
        if (isMounted) setLoading(false); // Give up polling, fallback to empty defaults
      }
    };

    poll();

    return () => {
      isMounted = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [callId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-transparent flex flex-col items-center justify-center text-white p-6">
        <div className="w-16 h-16 border-4 border-[#6610f2] border-t-transparent rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-bold mb-2">Analyzing Interview...</h2>
        <p className="text-slate-400 text-center max-w-md">
          The AI is currently evaluating your responses, communication skills, and technical accuracy. This usually takes a few seconds.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-white p-6 relative overflow-y-auto">
      {/* Removed decorative blurs */}

      <div className="max-w-5xl mx-auto space-y-10 relative z-10 pt-10 pb-20">
        
        {/* Header Transition */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-3"
        >
          <div className={`mx-auto w-16 h-16 ${terminated ? 'bg-red-500/10 border-red-500/20' : 'bg-white/10 border-white/20'} rounded-full flex items-center justify-center mb-4 border`}>
            {terminated ? <AlertTriangle className="text-red-500" size={32} /> : <CheckCircle className="text-white" size={32} />}
          </div>
          <h1 className={`text-3xl font-bold ${terminated ? 'text-red-400' : 'text-white'}`}>
            {terminated ? 'Interview Terminated' : 'Interview Complete!'}
          </h1>
          <p className="text-slate-400 max-w-lg mx-auto">
            {terminated 
              ? "Your interview was automatically terminated due to repeated rule violations (switching tabs or exiting full screen)." 
              : `Great job completing the ${trackId?.replace('-', ' ')} track. Here is your detailed performance scorecard.`}
          </p>
        </motion.div>

        {/* Radial Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
            <GlassCard className="p-8 flex flex-col items-center justify-center h-full hover:border-white/30 transition-colors">
              <RadialChart percentage={metrics.communication} label="Communication" color="#F8FAFC" />
            </GlassCard>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
            <GlassCard className="p-8 flex flex-col items-center justify-center h-full hover:border-white/30 transition-colors">
              <RadialChart percentage={metrics.technical} label="Technical Accuracy" color="#CBD5E1" />
            </GlassCard>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
            <GlassCard className="p-8 flex flex-col items-center justify-center h-full hover:border-white/30 transition-colors">
              <RadialChart percentage={metrics.sentiment} label="Confidence & Sentiment" color="#94A3B8" />
            </GlassCard>
          </motion.div>
        </div>

        {/* Detailed Breakdown */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <GlassCard className="p-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <FileText className="text-white" size={24}/> Detailed Breakdown
            </h2>
            
            <div className="space-y-6">
              <div className="bg-[rgba(15,23,42,0.5)] border border-[rgba(255,255,255,0.05)] p-5 rounded-xl flex gap-4 items-start">
                <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg shrink-0">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-200 mb-1">What went well</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {feedback.whatWentWell}
                  </p>
                </div>
              </div>

              <div className="bg-[rgba(15,23,42,0.5)] border border-[rgba(255,255,255,0.05)] p-5 rounded-xl flex gap-4 items-start">
                <div className="p-2 bg-fuchsia-500/10 text-fuchsia-400 rounded-lg shrink-0">
                  <Presentation size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-200 mb-1">Areas for Improvement</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {feedback.areasForImprovement}
                  </p>
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Actions */}
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 0.7 }}
          className="flex flex-col sm:flex-row justify-center gap-4 pt-4"
        >
          <Button variant="outline" className="px-8 h-12 gap-2" onClick={() => router.push(`/interview/${trackId}/ready`)}>
            Retry Interview
          </Button>
          <Button className="px-8 h-12 gap-2" variant="accent" onClick={() => router.push('/dashboard')}>
            <Home size={18} /> Return to Dashboard
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-transparent flex flex-col items-center justify-center text-white p-6">
        <div className="w-16 h-16 border-4 border-[#6610f2] border-t-transparent rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-bold mb-2">Loading...</h2>
      </div>
    }>
      <FeedbackContent />
    </Suspense>
  );
}
