import Image from "next/image";
import Footer from "components/layout/footer";
import { Reveal } from "components/ui/reveal";
import { PaperTexture } from "components/ui/paper-texture";
import { WeddingStudio } from "components/wedding/wedding-studio";
import { PAPER_BACKGROUNDS, PAPER_OVERLAYS } from "lib/backgrounds";
import { MIN_RUN, WEDDING_DESIGNS } from "lib/wedding/constants";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Сватбени покани от хартия със семена",
  description:
    "Целият сватбен комплект от ръчно изработена хартия със семена — покани, менюта, картички с имената и табели. Десет готови дизайна, цена на момента, изработка в София.",
  alternates: { canonical: "/svatba" },
};

/** Three designs fanned out in the hero. */
const HERO_FAN = ["lavandula", "polski-cvetya", "morski-motiv"] as const;

const STEPS = [
  {
    title: "Дизайн",
    text: "Избирате готов дизайн, качвате свой макет или описвате своя идея.",
  },
  {
    title: "Комплект",
    text: "Казвате колко гости очаквате и какво Ви трябва. Цената се вижда веднага.",
  },
  {
    title: "Макет",
    text: "Изпращаме макет с Вашите имена и текст. Печатаме след Вашето одобрение.",
  },
  {
    title: "Доставка",
    text: "Изработваме ръчно в София и изпращаме със Спиди до адрес или офис.",
  },
];

const WHY = [
  {
    title: "Правим я ръчно",
    text: "Изливаме хартията, печатаме и довършваме в една работилница в София. Нищо не пътува през трети ръце.",
  },
  {
    title: "Три вида семена",
    text: "Градински цветя, диви полски цветя или билки — целият комплект излиза на хартията, която изберете.",
  },
  {
    title: "Мастила, които не пречат",
    text: "Печатаме с водоразтворими мастила. Семената покълват и под плътен печат.",
  },
  {
    title: "Макет преди печат",
    text: "Нищо не влиза в машината, преди да кажете „да“ на макета с Вашите имена.",
  },
];

const FAQ = [
  {
    q: "Кога да поръчаме?",
    a: "Поне месец преди сватбата. Колкото по-рано, толкова по-спокойно — остава време за макета, за Вашите поправки и за разпращането на поканите. Ако датата е по-близо, пишете ни — ще видим какво можем.",
  },
  {
    q: "Как се засажда картичката?",
    a: "Върху влажна почва, покрита с 2–3 мм пръст, на светло място. Покълва за 7–21 дни. Най-добре напролет или през лятото.",
  },
  {
    q: "Колко време отнема изработката?",
    a: "7–10 работни дни след одобрен макет. При по-голям тираж или спешност ни пишете — ще Ви кажем точно.",
  },
  {
    q: "Как се плаща?",
    a: "С наложен платеж при получаване или по банков път — както Ви е удобно. Издаваме фактура.",
  },
  {
    q: "Как се доставя?",
    a: "Със Спиди — до офис на Спиди или до Ваш адрес. Стойността на доставката се добавя при поръчката.",
  },
  {
    q: "Имате ли пликове за всички формати?",
    a: "Да, за A6 и A5 — крафтови пликове C6 и C5. За формат A4 нямаме подходящ плик.",
  },
  {
    q: "Струва ли повече печат от двете страни?",
    a: "Не. Цената е същата — на гърба можем да сложим програмата на деня, карта или инструкция за засаждане.",
  },
  {
    q: "Може ли да видя и пипна хартията преди поръчка?",
    a: "Да. Изпращаме мостри — те са безплатни, плащате само доставката.",
  },
  {
    q: "Какво става, ако гостите станат повече?",
    a: "Допечатваме. Казвайте ни навреме — втори тираж от същия дизайн излиза по цената на своето количество.",
  },
];

export default function WeddingPage() {
  const fan = HERO_FAN.map(
    (slug) => WEDDING_DESIGNS.find((design) => design.slug === slug)!,
  );

  return (
    <>
      {/* --------------------------------- hero --------------------------------- */}
      <header className="relative overflow-hidden">
        <PaperTexture
          src={PAPER_BACKGROUNDS.petalsSoft}
          overlay={PAPER_OVERLAYS.hero}
          priority
          sizes="100vw"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:py-20 lg:grid-cols-[1.02fr_0.98fr]">
          <Reveal className="text-center lg:text-left">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-paper-green">
              Ръчно изработена хартия със семена · София
            </span>
            <h1 className="mt-4 font-serif text-4xl italic leading-tight text-paper-heading sm:text-5xl lg:text-6xl">
              Покани, които
              <span className="block not-italic">поникват</span>
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-lg text-paper-muted lg:mx-0">
              Целият сватбен комплект в един дизайн — покани, менюта, картички с
              имената и табели. След сватбата гостите ги засаждат и от тях
              израстват цветя.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3.5 lg:justify-start">
              <a
                href="#dizayn"
                className="rounded-full bg-paper-green px-8 py-3.5 font-medium text-white transition-colors hover:bg-paper-green-hover"
              >
                Изберете дизайн
              </a>
              <a
                href="#smetka"
                className="rounded-full border border-paper-green px-8 py-3.5 font-medium text-paper-heading transition-colors hover:bg-paper-surface-muted"
              >
                Вижте цената
              </a>
            </div>
            <p className="mx-auto mt-5 max-w-md text-sm text-paper-muted lg:mx-0">
              Минимум {MIN_RUN} броя · макет за одобрение преди печат ·
              поръчайте поне месец преди сватбата
            </p>
          </Reveal>

          <Reveal
            delay={120}
            variant="scale"
            className="relative mx-auto h-[320px] w-full max-w-sm lg:h-[452px] lg:max-w-none"
            aria-hidden
          >
            {fan.map((design, index) => (
              <figure
                key={design.slug}
                className="absolute overflow-hidden shadow-[0_18px_44px_-16px_rgba(64,59,50,0.35)]"
                style={{
                  left: ["0%", "25%", "52%"][index],
                  top: ["12%", "0%", "18%"][index],
                  width: ["47%", "51%", "47%"][index],
                  transform: `rotate(${["-7deg", "1.5deg", "8deg"][index]})`,
                  zIndex: index === 1 ? 2 : 1,
                }}
              >
                <Image
                  src={design.image}
                  alt=""
                  width={660}
                  height={974}
                  sizes="(max-width: 1024px) 45vw, 260px"
                  className="h-auto w-full"
                  priority={index === 1}
                />
              </figure>
            ))}
          </Reveal>
        </div>
      </header>

      {/* ------------------------------ four steps ------------------------------ */}
      <section className="bg-paper-section py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-paper-green">
            Как става
          </span>
          <h2 className="mt-3 font-serif text-3xl text-paper-heading sm:text-4xl">
            Четири стъпки
          </h2>
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <Reveal key={step.title} delay={index * 70}>
                <div className="mx-auto mb-3.5 flex h-11 w-11 items-center justify-center rounded-full border border-paper-green bg-paper-white font-serif text-xl text-paper-green">
                  {index + 1}
                </div>
                <h3 className="font-serif text-lg text-paper-heading">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-paper-muted">{step.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- why us -------------------------------- */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-paper-green">
              Защо при нас
            </span>
            <h2 className="mt-3 font-serif text-3xl text-paper-heading sm:text-4xl">
              Хартията е наша, от първия лист
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-paper-muted">
              Преди да изберете дизайн — ето какво стои зад всяка покана.
            </p>
          </div>
          <div className="mt-9 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((item, index) => (
              <Reveal
                key={item.title}
                delay={index * 70}
                className="border-t border-paper-border pt-4"
              >
                <h3 className="font-serif text-lg text-paper-heading">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-paper-muted">{item.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------- design choice, calculator and inquiry (client) ------------ */}
      <WeddingStudio />

      {/* --------------------------------- faq ---------------------------------- */}
      <section className="bg-paper-section py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-paper-green">
              Въпроси
            </span>
            <h2 className="mt-3 font-serif text-3xl text-paper-heading sm:text-4xl">
              Добре е да знаете
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-paper-muted">
              Ако нещо не е ясно, отговорът най-вероятно е тук.
            </p>
          </div>
          <dl className="mt-9">
            {FAQ.map((item) => (
              <div key={item.q} className="mb-4">
                <dt className="flex items-start gap-3 rounded-t-md border-l-4 border-paper-green bg-paper-white px-5 pb-3 pt-4 text-lg font-medium text-paper-heading">
                  <span
                    aria-hidden
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-paper-green text-sm font-semibold text-white"
                  >
                    ?
                  </span>
                  {item.q}
                </dt>
                <dd className="rounded-b-md border-l-4 border-paper-green bg-paper-white px-5 pb-4 pl-14 text-paper-text sm:pl-14">
                  {item.a}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-9 text-center">
            <a
              href="#zapitvane"
              className="inline-block rounded-full bg-paper-green px-8 py-3.5 font-medium text-white transition-colors hover:bg-paper-green-hover"
            >
              Изпратете запитване
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
