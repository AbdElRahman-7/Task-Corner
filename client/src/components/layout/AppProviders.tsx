"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { Provider } from "react-redux";
import { store } from "@store";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@components/ui/ThemeProvider";
import { loadState } from "@store/localStorage";
import { hydrateAuth } from "@store/authSlice";
import { hydrateState } from "@store/boardSlice";
import Header from "@components/features/header/Header";

export default function AppProviders({ children }: { children: React.ReactNode }) {
  // Pages redirect signed-out visitors, so they must wait until the saved session is restored.
  const [isRestored, setIsRestored] = useState(false);

  useEffect(() => {
    const loadedState = loadState();
    if (loadedState && loadedState.boards) {
      store.dispatch(hydrateState(loadedState.boards));
    }
    if (loadedState?.auth) {
      store.dispatch(hydrateAuth(loadedState.auth));
    }
    setIsRestored(true);
  }, []);

  return (
    <Provider store={store}>
      <ThemeProvider>
        <Toaster
          position="bottom-right"
          containerStyle={{ zIndex: 99999 }}
        />
        <Script 
          src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js"
          strategy="afterInteractive"
        />
        <Header />
        <main>{isRestored ? children : null}</main>
      </ThemeProvider>
    </Provider>
  );
}
