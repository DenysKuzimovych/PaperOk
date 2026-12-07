import { getProducts } from "lib/supabase/products";
import { BundleConfigurator, type BundleDesign } from "components/bundles/bundle-configurator";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Състави си коледен комплект | PaperOK",
  description:
    "Избери си комплект от 3, 6 или 10 коледни картички от хартия със семена и спести спрямо единичните цени. Ти избираш дизайните.",
};

export const revalidate = 300;

function detectSizes(variants: Array<{ name?: string; enabled?: boolean }>) {
  let hasA6 = false;
  let hasA7 = false;
  for (const v of variants || []) {
    if (!v?.enabled) continue;
    const name = String(v.name || "");
    if (name.includes("143")) hasA6 = true;
    if (name.includes("70")) hasA7 = true;
  }
  return { hasA6, hasA7 };
}

export default async function SastaviKomplektPage() {
  const products = await getProducts({ collection: "koleda" });

  const designs: BundleDesign[] = (products || [])
    .filter((p) => p.available)
    .map((p) => {
      const { hasA6, hasA7 } = detectSizes(p.variants || []);
      return {
        id: p.id,
        title: p.title,
        imageUrl: p.featuredImage?.url || "",
        hasA6,
        hasA7,
      };
    })
    .filter((d) => d.imageUrl && (d.hasA6 || d.hasA7));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl md:text-4xl font-bold text-neutral-900 dark:text-neutral-100">
        Състави си коледен комплект
      </h1>
      <p className="mt-3 max-w-2xl text-neutral-600 dark:text-neutral-400">
        Избери размер на комплекта и дизайните, които искаш — ти решаваш кои
        картички влизат вътре. Всички картички са от ръчно изработена хартия
        със семена на цветя, с крафт плик и декоративна щипка, и са по-изгодни
        от единичните цени.
      </p>
      <div className="mt-8">
        <BundleConfigurator designs={designs} />
      </div>
    </div>
  );
}
