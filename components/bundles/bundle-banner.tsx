import Image from "next/image";
import Link from "next/link";
import type { Product } from "lib/types";

const ROTATIONS = ["-rotate-6", "rotate-2", "rotate-6"];
const OFFSETS = ["translate-y-3", "-translate-y-1", "translate-y-4"];

export function BundleBanner({ products }: { products: Product[] }) {
  const previews = products
    .filter((p) => p.featuredImage?.url)
    .slice(0, 3);

  return (
    <Link
      href="/sastavi-komplekt"
      className="group relative mb-6 block overflow-hidden rounded-2xl border border-paper-border bg-paper-accent-bg shadow-sm transition-shadow hover:shadow-md sm:mb-8"
    >
      <div className="flex flex-col items-stretch gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-7">
        <div className="min-w-0 flex-1">
          <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-paper-green/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-paper-green">
            Ново · Спести до 4,10 €
          </p>
          <h2 className="font-heading text-xl font-bold leading-snug text-paper-heading sm:text-2xl lg:text-3xl">
            Състави си коледен комплект
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-paper-text sm:text-base">
            Избери 3, 6 или 10 картички — ти решаваш кои влизат вътре. С крафт
            плик и декоративна щипка, на по-изгодна цена от единичните.
          </p>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-paper-green px-5 py-2.5 text-sm font-semibold text-white transition-transform group-hover:scale-105 sm:text-base">
            Състави комплект
            <span aria-hidden="true">→</span>
          </span>
          <span className="ml-3 align-middle text-sm text-paper-muted">
            от 6,00 €
          </span>
        </div>

        {previews.length > 0 && (
          <div className="flex shrink-0 items-center justify-center pr-1 sm:pr-3">
            <div className="flex -space-x-5 sm:-space-x-6">
              {previews.map((p, i) => (
                <div
                  key={p.id}
                  className={`relative h-24 w-[4.5rem] overflow-hidden rounded-lg border border-paper-border bg-white shadow-md transition-transform duration-300 group-hover:translate-y-0 group-hover:rotate-0 sm:h-32 sm:w-24 ${ROTATIONS[i]} ${OFFSETS[i]}`}
                >
                  <Image
                    src={p.featuredImage!.url}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
