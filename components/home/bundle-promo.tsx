import { BundleBanner } from "components/bundles/bundle-banner";
import { getProducts } from "lib/supabase/products";

export async function BundlePromo() {
  const products = await getProducts({ collection: "koleda" });
  if (products.length === 0) return null;

  return (
    <section className="bg-paper-bg px-4 pt-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <BundleBanner products={products} />
      </div>
    </section>
  );
}
