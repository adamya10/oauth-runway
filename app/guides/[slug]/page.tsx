import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideView } from "@/components/GuideView.tsx";
import { findGuide, library } from "@/lib/library.ts";

export const dynamicParams = false;
export const generateStaticParams = () => library.map((g) => ({ slug: g.slug }));
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = findGuide((await params).slug);
  return g ? { title: `${g.app} OAuth app`, description: g.verdict } : {};
}

export default async function Page({ params }: Props) {
  const g = findGuide((await params).slug);
  if (!g) notFound();
  return <GuideView g={g} canLink />;
}
