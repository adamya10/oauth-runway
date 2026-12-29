import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideView } from "@/components/GuideView.tsx";
import { loadGuide } from "@/lib/store.ts";

const load = cache(loadGuide);
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await load((await params).id);
  return { title: g ? `${g.app} OAuth app` : "Guide not found", description: g?.verdict, robots: { index: false } };
}

export default async function Page({ params }: Props) {
  const g = await load((await params).id);
  if (!g) notFound();
  return <GuideView g={g} canLink />;
}
