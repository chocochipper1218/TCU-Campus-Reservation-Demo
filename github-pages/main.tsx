import { createRoot } from "react-dom/client";
import "../app/globals.css";
import Home from "../app/page";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element was not found.");
}

createRoot(rootElement).render(<Home />);
