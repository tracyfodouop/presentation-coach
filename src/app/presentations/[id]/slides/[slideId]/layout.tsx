import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { addSlide } from "@/features/slides/actions";

async function EditorShell({
  params,
  children,
}: {
  params: Promise<{ id: string; slideId: string }>;
  children: React.ReactNode;
}) {
  const { id, slideId } = await params;

  const presentation = await prisma.presentation.findUnique({
    where: { id },
    include: {
      slides: { orderBy: { position: "asc" }, select: { id: true } },
    },
  });
  if (!presentation) notFound();

  const total = presentation.slides.length;
  const current = presentation.slides.findIndex((s) => s.id === slideId) + 1;

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-gray-100">
      <header className="flex items-center gap-4 border-b border-gray-300 bg-white px-4 py-2">
        <Link
          href={`/presentations/${id}`}
          className="text-sm text-gray-500 hover:underline"
        >
          ← Retour
        </Link>
        <h1 className="flex-1 truncate font-semibold">{presentation.title}</h1>
        <Link
          href={`/presentations/${id}/present`}
          className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
        >
          ▶ Présenter
        </Link>
        <Link
          href={`/presentations/${id}/coach`}
          className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
        >
          Coach
        </Link>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-48 shrink-0 flex-col border-r border-gray-300 bg-gray-50">
          <ul className="flex-1 space-y-3 overflow-y-auto p-3">
            {presentation.slides.map((s, i) => (
              <li key={s.id} className="flex gap-2">
                <span className="w-4 pt-1 text-right text-xs text-gray-500">
                  {i + 1}
                </span>
                <Link
                  href={`/presentations/${id}/slides/${s.id}`}
                  className={`block aspect-video flex-1 rounded border bg-white ${
                    s.id === slideId
                      ? "border-orange-500 ring-2 ring-orange-300"
                      : "border-gray-300 hover:border-gray-500"
                  }`}
                />
              </li>
            ))}
          </ul>
          <form
            action={addSlide.bind(null, id)}
            className="border-t border-gray-300 p-3"
          >
            <button
              type="submit"
              className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm hover:bg-gray-100"
            >
              + Nouvelle diapositive
            </button>
          </form>
        </aside>

        <main className="min-w-0 flex-1 overflow-y-auto p-4">{children}</main>
      </div>

      <footer className="flex items-center justify-between border-t border-gray-300 bg-white px-4 py-1 text-xs text-gray-600">
        <span>
          Diapositive {current} sur {total}
        </span>
        <span>16:9</span>
      </footer>
    </div>
  );
}

export default function SlideEditorLayout({
  params,
  children,
}: {
  params: Promise<{ id: string; slideId: string }>;
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<p className="p-6 text-gray-500">Chargement…</p>}>
      <EditorShell params={params}>{children}</EditorShell>
    </Suspense>
  );
}
