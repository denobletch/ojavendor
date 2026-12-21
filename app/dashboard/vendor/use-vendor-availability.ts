
"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "ojavendor-vendor-availability";
const AVAILABILITY_EVENT = "ojavendor-availability-change";

export function useVendorAvailability() {
  const [acceptingRequests, setAcceptingRequests] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadAvailability = () => {
      const saved = localStorage.getItem(STORAGE_KEY);
      setAcceptingRequests(saved === null ? true : saved === "true");
      setLoaded(true);
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        loadAvailability();
      }
    };

    loadAvailability();

    window.addEventListener("storage", handleStorage);
    window.addEventListener(AVAILABILITY_EVENT, loadAvailability);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(AVAILABILITY_EVENT, loadAvailability);
    };
  }, []);

  const setAvailability = useCallback((value: boolean) => {
    localStorage.setItem(STORAGE_KEY, String(value));
    setAcceptingRequests(value);
    window.dispatchEvent(new Event(AVAILABILITY_EVENT));
  }, []);

  const toggleAvailability = useCallback(() => {
    setAvailability(!acceptingRequests);
  }, [acceptingRequests, setAvailability]);

  return {
    acceptingRequests,
    toggleAvailability,
    setAvailability,
    loaded,
  };
}
