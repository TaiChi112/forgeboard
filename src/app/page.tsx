import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-10 text-zinc-50">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-zinc-500">
          ForgeBoard
        </p>

        <h1 className="text-4xl font-semibold tracking-tight">
          Agentic Dev Workflow Assistant
        </h1>

        <p className="text-sm leading-6 text-zinc-400">
          A dev workflow workspace designed for both manual GUI usage and
          approval-gated agent actions.
        </p>

        <Link
          href="/workspace"
          className="w-fit rounded-xl bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-950"
        >
          Open workspace
        </Link>
      </div>
    </main>
  );
}
