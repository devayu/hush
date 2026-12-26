import { crashed } from "@/lib/crashed";

window.addEventListener("error", (event) => crashed(event.error));
window.addEventListener("unhandledrejection", (event) => crashed(event.reason));
