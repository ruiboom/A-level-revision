"use client";

import { useEffect, useRef, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const VIDEO_ID = "FvHA3t6hnQM";
const STORAGE_KEY = "studyVideoTimestamp";

interface StudyVideoModalProps {
  open: boolean;
  onClose: () => void;
}

export function StudyVideoModal({ open, onClose }: StudyVideoModalProps) {
  const playerRef = useRef<YT.Player | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const apiReadyRef = useRef(false);

  const saveTimestamp = useCallback(() => {
    try {
      const time = playerRef.current?.getCurrentTime?.();
      if (time != null && time > 0) {
        localStorage.setItem(STORAGE_KEY, String(Math.floor(time)));
      }
    } catch {
      // player may not be ready
    }
  }, []);

  const destroyPlayer = useCallback(() => {
    saveTimestamp();
    try {
      playerRef.current?.destroy();
    } catch {
      // ignore
    }
    playerRef.current = null;
  }, [saveTimestamp]);

  const createPlayer = useCallback(() => {
    if (!containerRef.current || !apiReadyRef.current) return;

    // Clear any existing player
    if (playerRef.current) {
      destroyPlayer();
    }

    // Create a fresh div for the player
    const el = document.createElement("div");
    el.id = "study-video-player";
    containerRef.current.innerHTML = "";
    containerRef.current.appendChild(el);

    const savedTime = parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10);

    playerRef.current = new YT.Player("study-video-player", {
      videoId: VIDEO_ID,
      width: "100%",
      height: "100%",
      playerVars: {
        autoplay: 1,
        start: savedTime || 0,
        rel: 0,
        modestbranding: 1,
      },
      events: {
        onStateChange: (event: YT.OnStateChangeEvent) => {
          // Video ended → loop from beginning
          if (event.data === YT.PlayerState.ENDED) {
            localStorage.removeItem(STORAGE_KEY);
            event.target.seekTo(0, true);
            event.target.playVideo();
          }
        },
      },
    });
  }, [destroyPlayer]);

  // Load YouTube IFrame API once
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (window.YT && window.YT.Player) {
      apiReadyRef.current = true;
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }

    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      apiReadyRef.current = true;
      prev?.();
    };
  }, []);

  // Create/destroy player when modal opens/closes
  useEffect(() => {
    if (open) {
      // Wait for API to be ready, then create
      const interval = setInterval(() => {
        if (apiReadyRef.current) {
          clearInterval(interval);
          createPlayer();
        }
      }, 100);
      return () => clearInterval(interval);
    } else {
      destroyPlayer();
    }
  }, [open, createPlayer, destroyPlayer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      destroyPlayer();
    };
  }, [destroyPlayer]);

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen, event) => {
        // Block user-initiated closes (escape, outside click, close button)
        // Only allow programmatic close when open prop becomes false
        if (!isOpen) return;
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-2xl p-0 overflow-hidden glass-card border-slate-200 dark:border-slate-700/50"
      >
        <DialogHeader className="p-4 pb-2">
          <DialogTitle className="text-sm text-muted-foreground font-normal">
            While you wait...
          </DialogTitle>
          <DialogDescription className="sr-only">
            Study video playing while content is being generated
          </DialogDescription>
        </DialogHeader>
        <div
          ref={containerRef}
          className="aspect-video w-full bg-black"
        />
      </DialogContent>
    </Dialog>
  );
}
