const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-14 w-14 text-lg",
} as const;

export function Avatar({
  avatarUrl,
  fallbackText,
  size = "md",
}: {
  avatarUrl: string | null | undefined;
  fallbackText: string;
  size?: keyof typeof SIZES;
}) {
  const sizeClass = SIZES[size];

  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- external Supabase Storage URLs
      <img
        src={avatarUrl}
        alt=""
        className={`${sizeClass} flex-none rounded-full object-cover`}
      />
    );
  }

  return (
    <div
      className={`flex ${sizeClass} flex-none items-center justify-center rounded-full bg-zinc-100 font-semibold text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400`}
    >
      {fallbackText.charAt(0).toUpperCase()}
    </div>
  );
}
