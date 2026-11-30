import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Self-hosted fonts: Vite bundles these font files with the app, so no request goes
// to Google. Only the weights we actually use are imported.
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/bricolage-grotesque/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
