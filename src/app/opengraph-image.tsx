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
          background: "linear-gradient(135deg, #33241d 0%, #1a1512 100%)",
          color: "#fff8f3",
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
            background: "#fff8f3",
            color: "#33241d",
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
        <div style={{ display: "flex", fontSize: 34, marginTop: 20, color: "#d9c8bc" }}>
          Find your summer sublet in NYC
        </div>
      </div>
    ),
    { ...size },
  );
}
