"use client";

import { useCallback } from 'react';

type HapticStyle = 'light' | 'medium' | 'heavy' | 'success';

export function useHapticFeedback() {
  const trigger = useCallback((style: HapticStyle = 'light') => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        switch (style) {
          case 'light':
            navigator.vibrate(20);
            break;
          case 'medium':
            navigator.vibrate(40);
            break;
          case 'heavy':
            navigator.vibrate(60);
            break;
          case 'success':
            navigator.vibrate([40, 50, 40]);
            break;
        }
      } catch (error) {
        console.warn("Haptic feedback failed. Ensure permissions are granted.", error);
      }
    }
  }, []);

  return trigger;
}
