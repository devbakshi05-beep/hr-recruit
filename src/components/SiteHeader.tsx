import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="border-b px-6 py-3">
      <div className="mx-auto flex max-w-3xl items-center justify-between">
        <Link href="/" className="font-bold">HR Recruitment</Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/">All jobs</Link>
          <Link href="/hr" className="rounded bg-blue-600 px-3 py-1 text-white">
            HR Dashboard
          </Link>
        </nav>
      </div>
    </header>
  );
}