"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useOrders } from "@/hooks/useOrders";
import type { Database } from "@/lib/types/database";

type Order = Database["public"]["Tables"]["orders"]["Row"];

const SOUND_KEY = "menu-platform:sound-enabled";
const DEFAULT_TITLE = "Menu Platform";

export function useNewOrderAlert(restaurantId: string) {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const soundEnabledRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const enabled = localStorage.getItem(SOUND_KEY) === "1";
    setSoundEnabled(enabled);
    soundEnabledRef.current = enabled;
    audioRef.current = new Audio("/sounds/new-order.mp3");
  }, []);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const onNewOrder = useCallback((order: Order) => {
    toast.message(`Nuevo pedido de ${order.customer_name}`);
    if (soundEnabledRef.current && audioRef.current) {
      void audioRef.current.play().catch(() => {
        /* autoplay may still fail */
      });
    }
    if (typeof document !== "undefined" && document.hidden) {
      document.title = `🔔 Nuevo pedido — ${DEFAULT_TITLE}`;
    }
  }, []);

  const orders = useOrders(restaurantId, { onNewOrder });

  useEffect(() => {
    function onVisibility() {
      if (!document.hidden) {
        document.title = DEFAULT_TITLE;
      }
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const enableSound = useCallback(async () => {
    const audio = audioRef.current ?? new Audio("/sounds/new-order.mp3");
    audioRef.current = audio;
    try {
      audio.volume = 0.01;
      await audio.play();
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 1;
    } catch {
      /* ignore unlock failure */
    }
    localStorage.setItem(SOUND_KEY, "1");
    setSoundEnabled(true);
  }, []);

  const disableSound = useCallback(() => {
    localStorage.removeItem(SOUND_KEY);
    setSoundEnabled(false);
  }, []);

  return { orders, soundEnabled, enableSound, disableSound };
}
