import Link from "next/link";

export default function HrLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <nav className="border-b px-6 py-3">
        <div className="mx-auto flex max-w-4xl flex-wrap gap-5 text-sm font-medium">
          <Link href="/hr">Dashboard</Link>
          <Link href="/hr/jobs">Jobs</Link>
          <Link href="/hr/applications">Applications</Link>
          <Link href="/hr/reports">Reports</Link>
          <Link href="/hr/activity">Activity and calls</Link>
          <Link href="/" className="ml-auto text-gray-500">Public careers page</Link>
        </div>
      </nav>
      {children}
    </div>
  );
}