"use client";

import { useState, useEffect } from 'react';

export function useUser() {
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      let storedUserId = localStorage.getItem('reelmeet_userId');
      if (!storedUserId) {
        storedUserId = crypto.randomUUID();
        localStorage.setItem('reelmeet_userId', storedUserId);
      }
      setUserId(storedUserId);
      setUserName(`User ${storedUserId.substring(0, 4)}`);
    }
  }, []);

  return { userId, userName };
}
