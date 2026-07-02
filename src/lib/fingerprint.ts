// Developed by Mahmoud - @MCV_M
// Browser fingerprinting — limits 5 accounts per device.
// Fingerprint is generated client-side from stable browser signals, then
// registered server-side in Firebase. Server keeps counter; rejects at 5.

export interface Fingerprint {
  hash: string;
  signals: Record<string, string | number | boolean>;
}

/**
 * Generate a stable fingerprint from browser signals. Returns null on SSR.
 * Uses canvas, screen, timezone, plugins, fonts, hardware concurrency.
 */
export async function generateFingerprint(): Promise<Fingerprint | null> {
  if (typeof window === "undefined") return null;

  const signals: Record<string, string | number | boolean> = {};

  // Screen
  signals.screenW = window.screen.width;
  signals.screenH = window.screen.height;
  signals.screenDepth = window.screen.colorDepth;
  signals.availW = window.screen.availWidth;
  signals.availH = window.screen.availHeight;
  signals.dpr = window.devicePixelRatio;

  // Timezone + language
  signals.tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  signals.lang = navigator.language;
  signals.langs = (navigator.languages || []).join(",");

  // Hardware
  signals.cores = navigator.hardwareConcurrency || 0;
  signals.mem = (navigator as any).deviceMemory || 0;
  signals.platform = navigator.platform || "";
  signals.touch = "ontouchstart" in window;

  // UA — kept for entropy
  signals.ua = navigator.userAgent;

  // Canvas fingerprint
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 60;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.textBaseline = "top";
      ctx.font = "14px 'Arial'";
      ctx.fillStyle = "#f60";
      ctx.fillRect(0, 0, 240, 60);
      ctx.fillStyle = "#069";
      ctx.fillText("Tito-AI-fingerprint-©-Mahmoud-MCV_M", 4, 4);
      ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
      ctx.fillText("Tito-AI-fingerprint-©-Mahmoud-MCV_M", 8, 14);
      signals.canvas = canvas.toDataURL();
    }
  } catch {
    signals.canvas = "error";
  }

  // WebGL vendor/info
  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl") as WebGLRenderingContext) ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext);
    if (gl) {
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      if (ext) {
        signals.glVendor = gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) || "";
        signals.glRenderer = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "";
      }
    }
  } catch {
    signals.glVendor = "error";
  }

  const hash = await sha256(JSON.stringify(signals));
  return { hash, signals };
}

async function sha256(str: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(str)
    );
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback simple hash (less secure, but stable)
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return "fb_" + Math.abs(h).toString(16);
}

export const MAX_ACCOUNTS_PER_DEVICE = 5;
