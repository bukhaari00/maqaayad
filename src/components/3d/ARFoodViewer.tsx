"use client";

import React, { useEffect, useState } from "react";
import { Camera, Box, X, AlertCircle, RotateCw } from "lucide-react";
import { Food3DViewer } from "@/components/3d/Food3DViewer";

interface ARFoodViewerProps {
  itemName: string;
  imageUrl?: string;
  glbUrl?: string;
  modelType?: "plate" | "bowl" | "cup" | "burger" | "steak" | "platter";
  scale?: number;
  arEnabled?: boolean;
  onClose?: () => void;
}

export function ARFoodViewer({
  itemName,
  imageUrl,
  glbUrl,
  modelType = "platter",
  scale = 1,
  arEnabled = true,
  onClose,
}: ARFoodViewerProps) {
  const [viewerReady, setViewerReady] = useState(false);

  useEffect(() => {
    import("@google/model-viewer").then(() => setViewerReady(true)).catch(() => {});
  }, []);

  if (!glbUrl && !modelType) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 text-center space-y-3">
        {imageUrl && (
          <img
            src={imageUrl}
            alt={itemName}
            className="mx-auto h-48 w-full rounded-xl object-cover"
          />
        )}
        <div className="flex items-center justify-center gap-2 text-xs text-zinc-400">
          <AlertCircle className="h-4 w-4 text-amber-500" />
          <span>3D / AR model is not available for this dish yet.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <Box className="h-4 w-4 text-amber-500" />
          <span className="text-sm font-bold text-zinc-100">{itemName}</span>
          {arEnabled && (
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
              AR Ready
            </span>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
          >
            <X className="h-3.5 w-3.5" />
            Close AR
          </button>
        )}
      </div>

      {/* 3D / AR Viewport */}
      {glbUrl && viewerReady ? (
        <div className="relative h-72 w-full bg-zinc-950">
          {/* @ts-expect-error model-viewer custom element */}
          <model-viewer
            src={glbUrl}
            alt={itemName}
            poster={imageUrl}
            ar={arEnabled ? "" : undefined}
            ar-modes="webxr scene-viewer quick-look"
            ar-scale="auto"
            camera-controls=""
            touch-action="pan-y"
            shadow-intensity="1"
            scale={`${scale} ${scale} ${scale}`}
            style={{ width: "100%", height: "100%" }}
          >
            {arEnabled && (
              <button
                slot="ar-button"
                className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-zinc-950 shadow-lg hover:bg-amber-400"
              >
                <Camera className="h-4 w-4" />
                Place on Your Table (AR)
              </button>
            )}
          {/* @ts-expect-error model-viewer custom element */}
          </model-viewer>
        </div>
      ) : (
        <div className="relative">
          <Food3DViewer
            modelType={modelType}
            imageUrl={imageUrl}
            className="h-72 w-full bg-zinc-950"
          />
          <div className="border-t border-zinc-800 bg-zinc-900/70 px-4 py-2.5 flex items-center justify-between text-[11px] text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <RotateCw className="h-3.5 w-3.5 text-amber-500" />
              Drag to rotate • Pinch/Scroll to zoom
            </span>
            {arEnabled && (
              <span className="text-amber-400 font-medium">
                Upload a .glb/.gltf model in Admin for mobile camera AR
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
