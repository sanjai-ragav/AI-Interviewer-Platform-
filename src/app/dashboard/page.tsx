"use client";

import React from "react";
import { motion } from "framer-motion";
import { Code2, Database, BrainCircuit, ChevronRight, User, Layout, Server, Cloud, Shield, Users, MessageSquare, Clock, FileText, Play } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";


const TRACKS = [
  {
    id: "web-dev",
    title: "Web Development",
    icon: Code2,
    difficulty: "Intermediate",
    color: "from-slate-600 to-slate-400",
    description: "Focuses on React, modern CSS, and performance optimization.",
    duration: "15 mins",
    questions: 10,
    tags: ["React", "CSS", "Next.js"],
  },
  {
    id: "data-analysis",
    title: "Data Analysis",
    icon: Database,
    difficulty: "Beginner",
    color: "from-zinc-600 to-zinc-400",
    description: "Covers SQL, basic statistics, and data cleaning techniques.",
    duration: "20 mins",
    questions: 12,
    tags: ["SQL", "Stats", "Cleaning"],
  },
  {
    id: "machine-learning",
    title: "Machine Learning",
    icon: BrainCircuit,
    difficulty: "Advanced",
    color: "from-gray-600 to-gray-400",
    description: "Deep dive into model training, evaluation, and AI concepts.",
    duration: "25 mins",
    questions: 15,
    tags: ["Models", "AI", "Eval"],
  },
  {
    id: "interface-designing",
    title: "Interface Designing",
    icon: Layout,
    difficulty: "Intermediate",
    color: "from-fuchsia-600 to-fuchsia-400",
    description: "UI/UX principles, prototyping, and modern design systems.",
    duration: "15 mins",
    questions: 8,
    tags: ["UI/UX", "Figma", "Design"],
  },
  {
    id: "dev-ops",
    title: "DevOps",
    icon: Server,
    difficulty: "Advanced",
    color: "from-amber-600 to-amber-400",
    description: "CI/CD pipelines, containerization, and infrastructure as code.",
    duration: "20 mins",
    questions: 12,
    tags: ["CI/CD", "Docker", "AWS"],
  },
  {
    id: "cloud-computing",
    title: "Cloud Computing",
    icon: Cloud,
    difficulty: "Intermediate",
    color: "from-sky-600 to-sky-400",
    description: "AWS, Azure, serverless architectures, and scalable cloud solutions.",
    duration: "20 mins",
    questions: 10,
    tags: ["Cloud", "Serverless", "Scale"],
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    icon: Shield,
    difficulty: "Advanced",
    color: "from-emerald-600 to-emerald-400",
    description: "Network security, ethical hacking, and threat mitigation.",
    duration: "30 mins",
    questions: 15,
    tags: ["Security", "Network", "Threats"],
  },
  {
    id: "hr-management",
    title: "HR Management",
    icon: Users,
    difficulty: "Beginner",
    color: "from-rose-600 to-rose-400",
    description: "Talent acquisition, employee relations, and organizational behavior.",
    duration: "15 mins",
    questions: 10,
    tags: ["Talent", "Relations", "Org"],
  },
  {
    id: "softskill-management",
    title: "Softskill Management",
    icon: MessageSquare,
    difficulty: "Beginner",
    color: "from-indigo-600 to-indigo-400",
    description: "Communication, leadership, conflict resolution, and teamwork.",
    duration: "15 mins",
    questions: 8,
    tags: ["Comms", "Leader", "Team"],
  },
];

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [username, setUsername] = React.useState("Developer");
  const [avatar, setAvatar] = React.useState<string | null>(null);
  const [recentTrackId, setRecentTrackId] = React.useState<string | null>(null);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    
    if (session?.user) {
      setUsername(session.user.name || "Developer");
      setAvatar(session.user.image || null);
    } else {
      const storedName = localStorage.getItem("interviewer_username");
      if (storedName) setUsername(storedName);

      const storedAvatar = localStorage.getItem("interviewer_avatar");
      if (storedAvatar) setAvatar(storedAvatar);
    }

    const storedRecent = localStorage.getItem("interviewer_recent_track");
    if (storedRecent) setRecentTrackId(storedRecent);
  }, [session]);

  const handleSelectTrack = (trackId: string) => {
    localStorage.setItem("interviewer_recent_track", trackId);
    router.push(`/interview/${trackId}/ready`);
  };

  if (!mounted) return null; // Avoid hydration mismatch

  return (
    <div className="min-h-screen text-white p-6 relative overflow-hidden bg-transparent">
      <div className="max-w-6xl mx-auto space-y-8 relative z-10 pt-10">
        <header className="flex justify-between items-center bg-[rgba(30,41,59,0.3)] backdrop-blur-md p-4 rounded-2xl border border-[rgba(255,255,255,0.05)]">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, <span className="text-white bg-white/10 px-2 py-0.5 rounded-md">{username}</span></h1>
            <p className="text-slate-400 text-sm">Select a track to start your next practice session.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full border border-[rgba(255,255,255,0.1)] flex items-center justify-center overflow-hidden bg-slate-800">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatar} alt="User Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="text-slate-400" />
              )}
            </div>
            <button 
              onClick={() => {
                document.cookie = "mock_logged_in=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax";
                signOut({ callbackUrl: "/auth" });
              }}
              className="px-3.5 py-2 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all text-xs font-semibold cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </header>

        {recentTrackId && TRACKS.find(t => t.id === recentTrackId) && (
          <section className="mb-10">
            <h2 className="text-xl font-semibold mb-6 text-slate-200">Continue Practice</h2>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <GlassCard 
                className="p-6 cursor-pointer group hover:border-white/20 transition-all hover:bg-white/5 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between"
                onClick={() => handleSelectTrack(recentTrackId)}
              >
                {(() => {
                  const recentTrack = TRACKS.find(t => t.id === recentTrackId)!;
                  return (
                    <>
                      <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${recentTrack.color} blur-[80px] opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none`} />
                      <div className="flex items-center gap-6 z-10 w-full">
                        <div className="w-16 h-16 rounded-2xl bg-[rgba(255,255,255,0.05)] flex items-center justify-center shrink-0">
                          <recentTrack.icon size={32} className="text-slate-200" />
                        </div>
                        <div className="flex-grow">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-2xl font-bold">{recentTrack.title}</h3>
                            <span className="text-xs font-medium px-2 py-1 rounded-full bg-[rgba(255,255,255,0.1)] text-slate-300">
                              {recentTrack.difficulty}
                            </span>
                          </div>
                          <p className="text-slate-400 text-sm mb-3">{recentTrack.description}</p>
                          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                            <div className="flex items-center gap-1.5 bg-black/20 px-2.5 py-1 rounded-md">
                              <Clock size={14} className="text-slate-400" />
                              {recentTrack.duration}
                            </div>
                            <div className="flex items-center gap-1.5 bg-black/20 px-2.5 py-1 rounded-md">
                              <FileText size={14} className="text-slate-400" />
                              {recentTrack.questions} Questions
                            </div>
                          </div>
                        </div>
                        <div className="hidden md:flex items-center justify-center w-12 h-12 rounded-full bg-white text-black group-hover:scale-110 transition-transform shrink-0">
                          <Play size={20} className="ml-1" />
                        </div>
                      </div>
                    </>
                  );
                })()}
              </GlassCard>
            </motion.div>
          </section>
        )}

        <section>
          <h2 className="text-xl font-semibold mb-6 text-slate-200">Interview Tracks</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TRACKS.map((track, i) => (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="flex"
              >
                <GlassCard 
                  className="p-6 cursor-pointer group hover:border-white/20 transition-all hover:bg-white/5 flex flex-col w-full relative overflow-hidden"
                  onClick={() => handleSelectTrack(track.id)}
                >
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${track.color} blur-[50px] opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none`} />
                  
                  <div className="flex items-start justify-between mb-4 relative z-10">
                    <div className="w-12 h-12 rounded-xl bg-[rgba(255,255,255,0.05)] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <track.icon size={24} className="text-slate-200" />
                    </div>
                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-[rgba(255,255,255,0.1)] text-slate-300">
                      {track.difficulty}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-semibold mb-2 relative z-10">{track.title}</h3>
                  <div className="flex flex-wrap gap-2 mb-3 relative z-10">
                    {track.tags.map(tag => (
                      <span key={tag} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/5">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="text-slate-400 text-sm flex-grow mb-6 relative z-10">{track.description}</p>
                  
                  <div className="flex items-center justify-between relative z-10 mt-auto pt-4 border-t border-white/5">
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        <span>{track.duration}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FileText size={12} />
                        <span>{track.questions} Qs</span>
                      </div>
                    </div>
                    <div className="flex items-center text-slate-300 font-medium text-xs group-hover:translate-x-1 transition-transform">
                      Select <ChevronRight size={14} className="ml-1" />
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
