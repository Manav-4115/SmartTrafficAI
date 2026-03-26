import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import '../src/index.css'
// 🌐 Routing
import { BrowserRouter } from "react-router-dom";

// 🎨 Global styles
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);