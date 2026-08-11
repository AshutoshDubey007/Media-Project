import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MediaProvider } from "media-react";
import { App } from "./App.js";
import "./index.css";

const apiKey = import.meta.env.VITE_PEXELS_API_KEY;

if (!apiKey) {
  // eslint-disable-next-line no-console
  console.warn(
    "VITE_PEXELS_API_KEY is not set. Copy .env.example to .env and add your Pexels API key from https://www.pexels.com/api/"
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MediaProvider config={{ apiKey: apiKey ?? "" }}>
      <App />
    </MediaProvider>
  </StrictMode>
);
