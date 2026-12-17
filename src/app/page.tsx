import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const jobs = await prisma.job.findMany({ where: { status: "OPEN" }, orderBy: { createdAt: "desc" } });
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl p-6">
        <h1 className="text-3xl font-bold">Careers</h1>
        <p className="mb-6 mt-1 text-gray-500">Open positions. Choose a role to read the details and apply.</p>
        {jobs.length === 0 && <p>No open positions right now.</p>}
        {jobs.map((j) => (
          <Link key={j.id} href={`/jobs/${j.id}`} className="mb-3 block rounded border p-4 hover:bg-gray-50 hover:text-black">
            <h2 className="font-semibold">{j.title}</h2>
            <p className="text-sm text-gray-500">{j.skills}</p>
          </Link>
        ))}
      </main>
    </>
  );
}