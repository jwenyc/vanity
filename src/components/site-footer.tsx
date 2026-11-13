import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 px-4 py-6 dark:border-zinc-800">
      <div className="mx-auto flex max-w-md flex-col items-center gap-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
        <div className="flex gap-4">
          <Link href="/neighborhoods" className="hover:text-zinc-600 dark:hover:text-zinc-300">
            Neighborhoods
          </Link>
          <Link href="/terms" className="hover:text-zinc-600 dark:hover:text-zinc-300">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-zinc-600 dark:hover:text-zinc-300">
            Privacy
          </Link>
          <a
            href="mailto:jerrywen2003@gmail.com"
            className="hover:text-zinc-600 dark:hover:text-zinc-300"
          >
            Contact
          </a>
        </div>
        <span>&copy; {new Date().getFullYear()} Vanity</span>
      </div>
    </footer>
  );
}
