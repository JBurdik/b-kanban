import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  RouterProvider,
  createRouter,
  createHashHistory,
} from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { ConvexProvider } from "./components/ConvexProvider";
import { ImageLightboxProvider } from "./components/ImageLightbox";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./i18n/LanguageContext";
import { isNative } from "./lib/platform";
import "./index.css";

// Use hash-based routing in native shells (Tauri desktop + iOS/Android),
// which have no server to handle deep links.
const history = isNative ? createHashHistory() : undefined;

const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  history,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <ConvexProvider>
          <ImageLightboxProvider>
            <RouterProvider router={router} />
          </ImageLightboxProvider>
        </ConvexProvider>
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>
);
