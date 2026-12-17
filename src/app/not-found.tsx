import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl p-10 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-gray-500">This job may be closed or the link is wrong.</p>
      <div className="mt-6 flex justify-center gap-4 text-sm">
        <Link href="/" className="underline">Careers page</Link>
        <Link href="/hr" className="underline">HR Dashboard</Link>
      </div>
    </main>
  );
}