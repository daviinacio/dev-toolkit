import { PropsWithChildren, useCallback, useEffect, useState } from "react";
import {
  PreferenceContext,
  PreferenceContextProps,
  Preferences,
} from "./preference-context";

const defaultPreferences: Preferences = {
  locale: "system",
  "sidebar-open": true,
};

const storageKey = "preferences";

function deserializePreferences(): Preferences {
  const data = localStorage.getItem(storageKey);
  return data ? JSON.parse(data) : defaultPreferences;
}

export function PreferenceProvider({ children }: PropsWithChildren) {
  const [data, setData] = useState<Preferences>(deserializePreferences());

  // useEffect(() => console.log("changed to:", data), [data]);

  useEffect(() => {
    if (!data) return;
    localStorage.setItem(storageKey, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    function storageHandler(event: StorageEvent) {
      console.log("storage event");
      if (event.key === storageKey) {
        setData(deserializePreferences());
      }
    }

    window.addEventListener("storage", storageHandler);
    return () => window.removeEventListener("storage", storageHandler);
  }, []);

  const setItem = useCallback<PreferenceContextProps["setItem"]>(
    (key, value) =>
      setData((data) => ({
        ...defaultPreferences,
        ...data,
        [key]: value,
      })),
    []
  );

  const getItem = useCallback<PreferenceContextProps["getItem"]>(
    (key) => data[key],
    [data]
  );

  const resetItem = useCallback<PreferenceContextProps["resetItem"]>(
    (key) => setItem(key, defaultPreferences[key]),
    [setItem]
  );

  return (
    <PreferenceContext.Provider
      value={{
        setItem,
        getItem,
        resetItem,
      }}
    >
      {children}
    </PreferenceContext.Provider>
  );
}
