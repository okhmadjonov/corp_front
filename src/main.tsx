import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/styles/global.scss";
import { boot } from "@/api/boot";
import App from "./App";

// backend bor-yo'qligi va katalog render'dan oldin aniqlanadi (index.html'dagi loader ko'rinib turadi)
boot().then((session) => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App session={session} />
    </StrictMode>,
  );
});
