import Footer from "components/layout/footer";
import { Reveal } from "components/ui/reveal";
import { getProducts } from "lib/supabase/products";
import { WEDDING_COLLECTION } from "lib/wedding/constants";
import {
  WeddingConfigurator,
  type WeddingDesign,
} from "components/wedding/wedding-configurator";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Сватбени покани от хартия със семена",
  description:
    "Сватбен комплект от ръчно изработена хартия със семена — покани, менюта, картички с имената и табели в един дизайн. Гостите засаждат картичката и от нея поникват цветя.",
};

export const revalidate = 300;

const steps = [
  {
    title: "Избирате дизайн",
    text: "Един дизайн минава през целия комплект — от поканата до етикета на бонбониерата.",
  },
  {
    title: "Сглобявате комплекта",
    text: "Казвате колко гости очаквате и отмятате какво Ви трябва. Цената се вижда веднага.",
  },
  {
    title: "Одобрявате макет",
    text: "Изпращаме макет с Вашите имена и текст. Печатаме едва след Вашето одобрение.",
  },
  {
    title: "Получавате комплекта",
    text: "Ръчна изработка в София, доставка със Спиди до адрес или офис.",
  },
];

export default async function SvatbaPage() {
  const products = await getProducts({ collection: WEDDING_COLLECTION });

  const designs: WeddingDesign[] = (products || [])
    .filter((p) => p.available)
    .map((p) => ({
      id: p.id,
      title: p.title,
      imageUrl: p.featuredImage?.url || "",
    }))
    .filter((d) => d.imageUrl);

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 py-10 md:py-14">
        <Reveal>
          <header className="max-w-3xl">
            <h1 className="font-heading text-3xl font-bold text-paper-heading md:text-5xl">
              Сватбени покани, които поникват
            </h1>
            <p className="mt-4 text-lg text-paper-muted">
              Целият сватбен комплект от ръчно изработена хартия със семена:
              покани, менюта, картички с имената на гостите и табели — в един
              дизайн. След сватбата гостите засаждат картичката си и от нея
              поникват цветя.
            </p>
          </header>
        </Reveal>

        <Reveal>
          <section className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="rounded-2xl border border-paper-border p-5"
              >
                <span className="font-heading block text-2xl font-bold text-paper-green">
                  {index + 1}
                </span>
                <h2 className="mt-2 font-medium text-paper-heading">
                  {step.title}
                </h2>
                <p className="mt-1 text-sm text-paper-muted">{step.text}</p>
              </div>
            ))}
          </section>
        </Reveal>

        {designs.length === 0 && (
          <div className="mt-10 rounded-2xl border border-paper-green bg-paper-accent-bg p-6">
            <p className="text-paper-heading">
              Сватбените дизайни са в подготовка. Сглобете комплекта си
              по-долу и ни изпратете запитване — ще Ви покажем дизайните
              веднага щом са готови.
            </p>
          </div>
        )}

        <div className="mt-14">
          <WeddingConfigurator designs={designs} />
        </div>

        <Reveal>
          <section className="mt-16">
            <h2 className="font-heading text-2xl font-bold text-paper-heading">
              Добре е да знаете
            </h2>
            <dl className="mt-6 space-y-5">
              <div>
                <dt className="font-medium text-paper-heading">
                  Как се засажда картичката?
                </dt>
                <dd className="mt-1 text-paper-muted">
                  Поставя се върху влажна почва, покрива се с 2–3 мм пръст и се
                  полива внимателно. На светло място покълва обикновено за 7–21
                  дни. Най-добре се засажда през пролетта или лятото.
                </dd>
              </div>
              <div>
                <dt className="font-medium text-paper-heading">
                  Може ли печат от двете страни?
                </dt>
                <dd className="mt-1 text-paper-muted">
                  Да. Двустранният печат се избира в калкулатора и оскъпява
                  артикулите, защото хартията минава два пъти през печат.
                </dd>
              </div>
              <div>
                <dt className="font-medium text-paper-heading">
                  Пречи ли мастилото на семената?
                </dt>
                <dd className="mt-1 text-paper-muted">
                  Не. Печатаме с водоразтворими мастила, които не спират
                  покълването.
                </dd>
              </div>
              <div>
                <dt className="font-medium text-paper-heading">
                  Каква е хартията на пипане?
                </dt>
                <dd className="mt-1 text-paper-muted">
                  Ръчно изработена и леко кремава, с видими семена и неравен
                  край. Всеки лист е малко различен — това е част от характера
                  ѝ.
                </dd>
              </div>
            </dl>
          </section>
        </Reveal>
      </div>
      <Footer />
    </>
  );
}
