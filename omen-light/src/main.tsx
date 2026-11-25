import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { DescentProvider } from "./features/descent/DescentProvider";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <DescentProvider>
      <App />
    </DescentProvider>
  </React.StrictMode>,
);
