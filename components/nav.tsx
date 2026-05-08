import Link from "next/link";

export function Nav() {
  return (
    <header className="border-b border-neutral-200 px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link href="/" className="font-mono text-sm font-semibold tracking-widest uppercase">
          [SR]
        </Link>
        <nav className="flex items-center gap-8">
          <span className="font-mono text-xs text-neutral-400 tracking-widest uppercase">
            01.Github
          </span>
          <span className="font-mono text-xs text-neutral-400 tracking-widest uppercase">
            02.Vercel
          </span>
        </nav>
        <div className="font-mono text-xs text-neutral-400 tracking-widest uppercase">
          Sauron
        </div>
      </div>
    </header>
  );
}
