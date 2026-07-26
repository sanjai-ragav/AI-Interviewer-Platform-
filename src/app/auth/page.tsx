"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";


export default function AuthPage() {
  const [step, setStep] = useState<"login" | "profile">("login");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const router = useRouter();

  const AVATARS = Array.from({ length: 7 }, (_, i) => `/images/avatar${i + 1}.jpg`);

  const handleFinish = () => {
    const hasLetter = /[a-zA-Z]/.test(username);
    const hasUnderscore = /_/.test(username);
    const hasOnlyValidChars = /^[a-zA-Z0-9_]+$/.test(username);

    if (!username) {
      setUsernameError("Username is required.");
      return;
    }
    if (!hasLetter || !hasUnderscore || !hasOnlyValidChars) {
      setUsernameError("Must contain letters, an underscore (_), and no special symbols.");
      return;
    }

    setUsernameError("");
    localStorage.setItem("interviewer_username", username);
    if (avatar) {
      localStorage.setItem("interviewer_avatar", avatar);
    }
    document.cookie = "mock_logged_in=true; path=/; max-age=86400; SameSite=Lax";
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen w-full flex relative">
      
      {/* 
        GUARANTEED FULL PAGE BACKGROUND
        Placed absolutely to the container. It spans 100% width and 100% height of the auth wrap. 
      */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/images/Authimage.jpg')` }}
      >
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* Left Half - Empty space to reveal the background image perfectly */}
      <div className="hidden lg:flex flex-1" />

      {/* Right Half - Authentic Glass Panel (Blurs whatever is behind it) */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 bg-[rgba(10,15,25,0.4)] backdrop-blur-2xl relative z-10 border-l border-white/5 shadow-2xl">
        
        <div className="w-full max-w-sm relative z-10">
          <AnimatePresence mode="wait">
            {step === "login" && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-6"
              >
                <div className="text-center space-y-2 mb-4">
                  <h2 className="text-3xl font-semibold text-white">Welcome back</h2>
                  <p className="text-slate-300 text-sm">Please enter your details.</p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white tracking-wide uppercase">E-mail</label>
                    <input 
                      type="email" 
                      placeholder="Enter your e-mail" 
                      className="w-full bg-transparent border-b border-white/20 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-white transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white tracking-wide uppercase">Password</label>
                    <input 
                      type="password" 
                      placeholder="••••••••" 
                      className="w-full bg-transparent border-b border-white/20 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-white transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs mt-2">
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer hover:text-white transition-colors">
                    <input type="checkbox" className="rounded border-white/30 bg-transparent text-white focus:ring-0 w-3.5 h-3.5" />
                    Remember me
                  </label>
                  <a href="#" className="font-semibold text-white hover:underline">Forgot your password?</a>
                </div>

                <Button onClick={() => setStep("profile")} className="w-full h-11 mt-4 bg-white text-black hover:bg-slate-200 font-semibold shadow-none rounded-md transition-all">
                  Log in
                </Button>

                <div className="text-center text-xs font-medium mt-1">
                  <span className="text-slate-300">Don&apos;t have an account? </span>
                  <a href="#" className="text-white font-bold hover:underline">Register here</a>
                </div>

                {/* Google Button */}
                <button
                  onClick={() => signIn("google", { redirectTo: "/dashboard" })}
                  className="flex items-center justify-center gap-2 w-full h-11 mt-6 border border-white/20 hover:bg-white/5 rounded-md text-white font-medium transition-colors text-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 48 48">
                    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
                    <path fill="#FF3D00" d="m6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z" />
                    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.222 0-9.649-3.342-11.127-8.118l-6.571 4.819C9.656 39.663 16.318 44 24 44z" />
                    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
                  </svg>
                  Log in with Google
                </button>
              </motion.div>
            )}

            {step === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-6"
              >
                <div className="text-center space-y-2 mb-2">
                  <h2 className="text-2xl font-bold text-white">Complete your profile</h2>
                  <p className="text-slate-300 text-sm">Choose a username and an avatar</p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-white tracking-wide uppercase">Username</label>
                  <input 
                    type="text" 
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); setUsernameError(""); }}
                    placeholder="e.g. dev_user1" 
                    className={`w-full bg-transparent border-b ${usernameError ? 'border-red-500' : 'border-white/20 focus:border-white'} py-2 text-white placeholder-slate-400 focus:outline-none transition-all text-sm`}
                  />
                  {usernameError && (
                    <p className="text-red-400 text-xs mt-1">{usernameError}</p>
                  )}
                </div>

                <div className="flex flex-col items-center gap-4 py-4">
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {AVATARS.map((src, index) => (
                      <button
                        key={index}
                        onClick={() => setAvatar(src)}
                        className={`relative rounded-full overflow-hidden w-16 h-16 border-2 transition-all ${avatar === src ? 'border-emerald-400 scale-110 shadow-lg' : 'border-transparent hover:border-white/30 opacity-70 hover:opacity-100'}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt={`Avatar ${index + 1}`} className="w-full h-full object-cover" />
                        {avatar === src && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <CheckCircle2 className="text-emerald-400" size={24} />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="text-center mt-2">
                    <p className="text-white text-sm font-medium">Select an Avatar</p>
                  </div>
                </div>

                <div className="flex gap-3 mt-4">
                  <Button variant="ghost" onClick={() => setStep("login")} className="flex-1 hover:bg-white/10 hover:text-white border border-white/20">
                    Back
                  </Button>
                  <Button onClick={handleFinish} className="flex-2 w-full gap-2 bg-white text-black hover:bg-slate-200">
                    <CheckCircle2 size={18} className="text-black" /> Finish Setup
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
