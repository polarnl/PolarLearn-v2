// PolarLearn: A free and open-source learning platform.
// Copyright(C) 2024-2026 PolarNL Group
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License as
// published by the Free Software Foundation, either version 3 of the
// License, or (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU Affero General Public License for more details.
//
// You should have received a copy of the GNU Affero General Public License
// along with this program.  If not, see <http://www.gnu.org/licenses/>.

import { ArrowDown, ArrowRight, ArrowUpRight, MessageCircle, UsersRound } from "lucide-react";
import { Link, useRouteLoaderData } from "react-router";
import { Button } from "~/components/ui/button";
import i18n from "~/i18n";
import polarLearnLogo from "~/img/polarlearn.svg";
import type { loader as rootLoader } from "~/root";

const t = i18n.t;
const repository = "https://github.com/polarnl/PolarLearn-v2";
const container = "mx-auto w-[calc(100%-2.5rem)] max-w-256 md:w-[calc(100%-4rem)] lg:w-[calc(100%-6rem)]";
const navLink = "text-sm font-semibold text-neutral-600 transition-colors hover:text-sky-700 dark:text-neutral-300 dark:hover:text-sky-400";
const actionButton = "min-h-11 gap-2 px-4";
const startButton = `${actionButton} bg-sky-400 text-neutral-950 hover:bg-sky-300`;
const sectionHeading = "text-2xl leading-tight font-bold tracking-tight sm:text-3xl";
const rows = "mt-4 divide-y divide-neutral-200 border-t border-neutral-200 dark:divide-neutral-700 dark:border-neutral-700";
const enter = "motion-safe:animate-in motion-safe:fade-in-50 motion-safe:slide-in-from-bottom-4 motion-safe:duration-700 motion-safe:ease-out";

const features = ["lists", "practice", "progress"];

const communityLinks = [
  { name: "groups", path: "/app/groups", Icon: UsersRound },
  { name: "forum", path: "/app/forum/posts", Icon: MessageCircle },
];

function Brand() {
  return (
    <Link to="/" className="flex w-fit items-center gap-2.5 text-lg font-bold tracking-tight">
      <img className="shrink-0" src={polarLearnLogo} alt="" width={32} height={32} />
      <span className="max-[360px]:sr-only">PolarLearn</span>
    </Link>
  );
}

export default function Home() {
  const signedIn = Boolean(useRouteLoaderData<typeof rootLoader>("root")?.user.id);
  const startPath = signedIn ? "/app" : "/auth/sign-up";
  const startLabel = t(signedIn ? "landing.cta.dashboard" : "auth.actions.signup");

  return (
    <div className="min-h-svh bg-white text-neutral-900 scheme-light [&_a:focus-visible]:outline-2 [&_a]:outline-offset-4 [&_a]:outline-sky-700 motion-reduce:[&_*]:transition-none dark:bg-neutral-900 dark:text-white dark:scheme-dark dark:[&_a]:outline-sky-400">
      <a className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-20 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 dark:focus:bg-neutral-900" href="#hoofdpagina">{t("landing.nav.skip")}</a>
      <header className={`${container} flex min-h-17 items-center justify-between gap-2 md:min-h-20`}>
        <Brand />
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          {!signedIn && <Link className={navLink} to="/auth/sign-in">{t("auth.actions.login")}</Link>}
          <Button asChild size="lg" className={`${startButton} max-sm:px-2.5`}>
            <Link to={startPath}>{startLabel}</Link>
          </Button>
        </div>
      </header>
      <main id="hoofdpagina" tabIndex={-1}>
        <section className={`${container} border-t border-neutral-200 py-14 text-center md:py-20 dark:border-neutral-700`} aria-labelledby="landing-title">
          <h1 id="landing-title" className={`${enter} mx-auto max-w-[20ch] text-4xl leading-[1.08] font-bold tracking-tight text-balance [word-spacing:0.035em] sm:text-5xl lg:max-w-none lg:text-6xl`}>
            {t("landing.hero.title")}
          </h1>
          <div className={`${enter} mt-5 motion-safe:delay-75`}>
            <p className="mx-auto max-w-[46ch] text-base leading-relaxed sm:text-lg text-neutral-600 dark:text-neutral-300">{t("landing.hero.description")}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Button asChild size="lg" className={startButton}>
                <Link to={startPath}>{startLabel}<ArrowRight aria-hidden="true" /></Link>
              </Button>
              <a className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-sky-700 underline-offset-4 hover:underline dark:text-sky-400" href="#mogelijkheden">
                {t("landing.cta.explore")}<ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <div className={`${container} grid gap-8 border-t border-neutral-200 py-8 md:grid-cols-2 md:gap-16 md:py-12 dark:border-neutral-700`}>
          <section id="mogelijkheden" className="min-w-0 scroll-mt-6" aria-labelledby="landing-features-title">
            <h2 id="landing-features-title" className={sectionHeading}>{t("landing.features.title")}</h2>
            <dl className={rows}>
              {features.map((name) => (
                <div key={name} className="py-3">
                  <dt className="font-semibold">{t(`landing.features.${name}.title`)}</dt>
                  <dd className="mt-1 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                    {t(`landing.features.${name}.description`)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="samen-leren" className="min-w-0 scroll-mt-6" aria-labelledby="landing-community-title">
            <h2 id="landing-community-title" className={sectionHeading}>{t("landing.community.title")}</h2>
            <ul className={rows}>
              {communityLinks.map(({ name, path, Icon }) => (
                <li key={name}>
                  <Link
                    to={signedIn ? path : `/auth/sign-in?next=${encodeURIComponent(path)}`}
                    className="group flex items-start gap-3 py-3 hover:text-sky-700 dark:hover:text-sky-400"
                  >
                    <Icon className="mt-0.5 size-5 shrink-0 text-neutral-500 dark:text-neutral-400" aria-hidden="true" />
                    <span className="grow">
                      <span className="block font-semibold">{t(`landing.community.${name}.title`)}</span>
                      <span className="mt-1 block text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                        {t(`landing.community.${name}.description`)}
                      </span>
                    </span>
                    <ArrowRight className="mt-1 size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section
          id="open-source"
          className={`${container} scroll-mt-6 border-t border-neutral-200 py-8 sm:py-10 dark:border-neutral-700`}
          aria-labelledby="landing-open-title"
        >
          <h2 id="landing-open-title" className={sectionHeading}>{t("landing.openSource.title")}</h2>
          <p className="mt-3 max-w-[58ch] leading-7 text-neutral-600 dark:text-neutral-300">{t("landing.openSource.description")}</p>
        </section>
      </main>

      <footer className={`${container} flex flex-col gap-5 border-t border-neutral-200 py-6 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-700`}>
        <p className="text-sm text-neutral-600 dark:text-neutral-300">{t("landing.footer.credit")}</p>
        <nav aria-label={t("landing.footer.navigation")}>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><a className={navLink} href="#mogelijkheden">{t("landing.cta.explore")}</a></li>
            <li><a className={navLink} href="#samen-leren">{t("landing.community.title")}</a></li>
            <li>
              <a className={`${navLink} inline-flex items-center gap-1.5`} href={repository}>
                {t("landing.footer.source")}<ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </nav>
      </footer>
    </div>
  );
}
