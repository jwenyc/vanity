import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #18181b 0%, #3f3f46 100%)",
          color: "#ffffff",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 96,
            height: 96,
            borderRadius: 24,
            background: "#ffffff",
            color: "#18181b",
            fontSize: 56,
            fontWeight: 700,
            marginBottom: 32,
          }}
        >
          V
        </div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 700, letterSpacing: -2 }}>
          Vanity
        </div>
        <div style={{ display: "flex", fontSize: 34, marginTop: 20, color: "#d4d4d8" }}>
          Find your summer sublet in NYC
        </div>
      </div>
    ),
    { ...size },
  );
}
