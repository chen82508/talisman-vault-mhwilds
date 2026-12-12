import { LOCALES } from "@talisman-vault/shared";
import { useEffect, useState } from "react";
import { cx } from "./components/ui";
import { rulesetVersion } from "./data/reference";
import { useLocale } from "./i18n/locale";
import { LOCALE_LABELS } from "./i18n/locale-labels";
import { BoardsView } from "./views/BoardsView";
import { OverviewView } from "./views/OverviewView";
import { RulesView } from "./views/RulesView";
import { SkillPoolsView } from "./views/SkillPoolsView";

const VIEWS = [
  { id: "overview", component: OverviewView },
  { id: "boards", component: BoardsView },
  { id: "rules", component: RulesView },
  { id: "skills", component: SkillPoolsView },
] as const;

type ViewId = (typeof VIEWS)[number]["id"];

function viewFromHash(): ViewId {
  const id = window.location.hash.replace(/^#\/?/, "");
  return VIEWS.find((v) => v.id === id)?.id ?? "overview";
}

export function App() {
  const [viewId, setViewId] = useState<ViewId>(viewFromHash);
  const { locale, setLocale, m } = useLocale();

  useEffect(() => {
    const onHashChange = () => setViewId(viewFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const view = VIEWS.find((v) => v.id === viewId) ?? VIEWS[0];
  const View = view.component;
  const viewTitle = m.views[view.id];

  useEffect(() => {
    document.title = m.meta.pageTitle(viewTitle);
  }, [m, viewTitle]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-zinc-200/80 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 sm:px-6">
          <a
            href="#/overview"
            aria-label={m.app.homeLabel}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          >
            <img src="/favicon.svg" alt="" className="size-7" />
            <span className="text-sm font-semibold tracking-tight">
              {m.app.brandName}{" "}
              <span className="hidden font-normal text-zinc-400 sm:inline">{m.app.brandGame}</span>
            </span>
          </a>
          <nav aria-label={m.app.mainNav} className="hidden items-center gap-1 md:flex">
            {VIEWS.map((v) => (
              <a
                key={v.id}
                href={`#/${v.id}`}
                aria-current={v.id === viewId ? "page" : undefined}
                className={cx(
                  "rounded-md px-3 py-1.5 text-sm transition-colors",
                  v.id === viewId
                    ? "bg-zinc-100 font-medium text-zinc-900"
                    : "text-zinc-500 hover:text-zinc-900",
                )}
              >
                {m.views[v.id]}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden rounded-md bg-zinc-100 px-2 py-1 font-mono text-[11px] text-zinc-500 sm:inline">
              {rulesetVersion}
            </span>
            <label className="sr-only" htmlFor="locale">
              {m.app.languageLabel}
            </label>
            <select
              id="locale"
              value={locale}
              onChange={(e) => setLocale(e.target.value as typeof locale)}
              className="rounded-md border-0 bg-zinc-100 py-1 pr-7 pl-2 text-xs text-zinc-700 focus:ring-2 focus:ring-zinc-300"
              title={m.app.languageLabel}
            >
              {LOCALES.map((l) => (
                <option key={l} value={l}>
                  {LOCALE_LABELS[l].long}
                </option>
              ))}
            </select>
          </div>
        </div>
        <nav aria-label={m.app.mainNav} className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden">
          {VIEWS.map((v) => (
            <a
              key={v.id}
              href={`#/${v.id}`}
              className={cx(
                "rounded-md px-3 py-1 text-xs whitespace-nowrap",
                v.id === viewId ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600",
              )}
            >
              {m.views[v.id]}
            </a>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">{viewTitle}</h1>
          <p className="mt-1 text-sm text-zinc-500">{m.app.tagline}</p>
        </div>
        <View />
      </main>

      <footer className="border-t border-zinc-200/80">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-4 py-6 text-xs text-zinc-400 sm:px-6">
          <span>{m.app.footerBuild}</span>
          <span>{m.app.footerDisclaimer}</span>
        </div>
      </footer>
    </div>
  );
}
