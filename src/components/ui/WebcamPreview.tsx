"use client";

import React, { useRef, useState } from "react";
import Webcam from "react-webcam";
import { Camera, Mic, CameraOff, MicOff } from "lucide-react";


export const WebcamPreview = () => {
  const webcamRef = useRef<Webcam>(null);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);

  return (
    <div className="relative rounded-2xl overflow-hidden bg-black flex flex-col aspect-video border border-[rgba(255,255,255,0.1)] group w-full shadow-2xl">
      {cameraEnabled ? (
        <Webcam
          ref={webcamRef}
          audio={false} // For the preview component, we often disable audio feedback to avoid echo
          mirrored
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-[#0F172A] border-none">
          <CameraOff className="w-12 h-12 text-slate-500" />
        </div>
      )}
      
      {/* Controls Overlay */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity bg-[rgba(30,41,59,0.8)] backdrop-blur-md px-6 py-2 rounded-full border border-[rgba(255,255,255,0.1)]">
        <button 
          onClick={() => setCameraEnabled(!cameraEnabled)}
          className="w-10 h-10 flex items-center justify-center rounded-full text-white hover:bg-[rgba(255,255,255,0.1)] transition"
        >
          {cameraEnabled ? <Camera size={20} /> : <CameraOff size={20} className="text-red-400" />}
        </button>
        <div className="w-px h-6 bg-[rgba(255,255,255,0.2)]"></div>
        <button 
          onClick={() => setMicEnabled(!micEnabled)}
          className="w-10 h-10 flex items-center justify-center rounded-full text-white hover:bg-[rgba(255,255,255,0.1)] transition"
        >
          {micEnabled ? <Mic size={20} /> : <MicOff size={20} className="text-red-400" />}
        </button>
      </div>
    </div>
  );
};
