// The Vanity logo mark: a cream "V" on the brand's deep warm brown. Drawn as
// shapes rather than text so it renders identically everywhere (the icon
// routes can't load the site's serif font). Used for the browser tab icon,
// the iPhone home-screen icon, and the link-preview image.
export function VanityMark({ px, radius = 0.24 }: { px: number; radius?: number }) {
  return (
    <div
      style={{
        width: px,
        height: px,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#33241d",
        borderRadius: px * radius,
      }}
    >
      <svg width={px * 0.6} height={px * 0.6} viewBox="0 0 32 32">
        <path
          d="M6 7 L16 25 L26 7"
          fill="none"
          stroke="#fff8f3"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
