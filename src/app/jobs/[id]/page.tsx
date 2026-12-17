import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import { prisma } from "@/lib/prisma";
import ApplyForm from "./ApplyForm";

export const dynamic = "force-dynamic";

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job || job.status !== "OPEN") notFound();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl p-6">
        <Link href="/" className="text-sm underline">← Back to all jobs</Link>
        <h1 className="mt-3 text-2xl font-bold">{job.title}</h1>
        <p className="mt-1 text-sm text-gray-500">Skills: {job.skills}</p>
        <p className="mt-4 whitespace-pre-wrap">{job.description}</p>
        <h2 className="mb-3 mt-8 text-xl font-semibold">Apply</h2>
        <ApplyForm jobId={job.id} />
      </main>
    </>
  );
}