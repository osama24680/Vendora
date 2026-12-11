import { ImageResponse } from "next/og";

// The picture WhatsApp/Facebook show when someone shares a Vendora link.
// Next.js renders this JSX to a 1200×630 PNG. Only inline styles + flexbox work
// here (no Tailwind classes), it's drawn by a mini renderer, not a browser.

export const alt = "Vendora: Everything You Love, One Cart";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const coral = "#b97753";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background:
          "radial-gradient(circle at 90% 0%, rgba(223,173,125,0.5), transparent 50%), radial-gradient(circle at 0% 100%, rgba(185,119,83,0.4), transparent 45%), #120d09",
        color: "white",
        fontFamily: "sans-serif",
        position: "relative",
      }}
    >
      {/* Soft light circles, like the page headers */}
      <div
        style={{
          position: "absolute",
          top: -140,
          right: -100,
          width: 520,
          height: 520,
          borderRadius: 9999,
          background: "rgba(255,255,255,0.12)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -180,
          left: 380,
          width: 420,
          height: 420,
          borderRadius: 9999,
          background: "rgba(255,255,255,0.08)",
        }}
      />

      {/* Logo: white badge with a cart */}
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: 24,
            background: "#1e1611",
            border: "2px solid rgba(255,255,255,0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path d="M9 8.4V6.9a3 3 0 0 1 6 0v1.5" stroke="#dfad7d" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M6.9 9.9h3.1L12 15.1l2-5.2h3.1L13.4 18a1.6 1.6 0 0 1-2.9 0Z" fill={coral} />
          </svg>
        </div>
        <div style={{ fontSize: 52, fontWeight: 800, letterSpacing: -1 }}>
          vendora
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontSize: 76,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: -2,
          }}
        >
          Everything you love,
        </div>
        <div
          style={{
            fontSize: 76,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: -2,
            color: coral,
          }}
        >
          one cart.
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 36 }}>
          {["Fashion", "Electronics", "Fast delivery"].map((label) => (
            <div
              key={label}
              style={{
                display: "flex",
                padding: "12px 26px",
                borderRadius: 9999,
                background: "rgba(255,255,255,0.08)",
                border: "2px solid rgba(255,255,255,0.18)",
                fontSize: 28,
                fontWeight: 600,
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>,
    size,
  );
}
