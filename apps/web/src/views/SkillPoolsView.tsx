import { useMemo, useState } from "react";
import { skillGroups } from "../data/reference";
import { useLocale } from "../i18n/locale";
import { CategoryDot } from "../components/SkillChip";
import { Card, CardHeader, cx } from "../components/ui";

export function SkillPoolsView() {
  const { name, m } = useLocale();
  const t = m.skills;
  const [groupId, setGroupId] = useState(skillGroups[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const group = skillGroups.find((g) => g.id === groupId);

  const skills = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!group) return [];
    if (!q) return group.skills;
    return group.skills.filter((s) =>
      [s.nameEn, s.nameJa, s.nameZhTw, s.skillKey].some((v) => v.toLowerCase().includes(q)),
    );
  }, [group, query]);

  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_1fr]">
      <nav aria-label={t.navLabel} className="space-y-1">
        {skillGroups.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setGroupId(g.id)}
            aria-current={g.id === groupId ? "page" : undefined}
            className={cx(
              "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors",
              g.id === groupId
                ? "bg-white font-medium text-zinc-900 shadow-xs ring-1 ring-zinc-200"
                : "text-zinc-600 hover:bg-zinc-100",
            )}
          >
            <CategoryDot category={g.slotCategory} />
            <span className="truncate">{name(g)}</span>
            <span className="ml-auto text-[11px] text-zinc-400 tabular-nums">
              {g.skills.length}
            </span>
          </button>
        ))}
      </nav>

      {group && (
        <Card className="min-w-0">
          <CardHeader
            title={name(group)}
            description={t.poolDescription(m.categories[group.slotCategory], group.code)}
            actions={
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.filterPlaceholder}
                aria-label={t.filterLabel}
                className="w-48 rounded-lg border-0 bg-zinc-100 px-3 py-1.5 text-xs text-zinc-800 placeholder:text-zinc-400 focus:bg-white focus:ring-2 focus:ring-zinc-300 focus:outline-none"
              />
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] tracking-wide text-zinc-500 uppercase">
                <tr className="border-b border-zinc-100">
                  <th className="py-2.5 pr-3 pl-5 font-medium">{t.columns.english}</th>
                  <th className="px-3 py-2.5 font-medium">{t.columns.japanese}</th>
                  <th className="px-3 py-2.5 font-medium">{t.columns.chinese}</th>
                  <th className="px-3 py-2.5 text-right font-medium">{t.columns.level}</th>
                  <th className="py-2.5 pr-5 pl-3 font-medium">{t.columns.key}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {skills.map((s) => (
                  <tr key={s.id} className="hover:bg-zinc-50/70">
                    <td className="py-2 pr-3 pl-5 text-zinc-900">{s.nameEn}</td>
                    <td className="px-3 py-2 text-zinc-600">{s.nameJa}</td>
                    <td className="px-3 py-2 text-zinc-600">{s.nameZhTw}</td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      <span className="inline-flex gap-0.5">
                        {Array.from({ length: 4 }, (_, i) => (
                          <span
                            key={i}
                            className={cx(
                              "h-2.5 w-1 rounded-full",
                              i < s.level ? "bg-zinc-700" : "bg-zinc-200",
                            )}
                          />
                        ))}
                      </span>
                    </td>
                    <td className="py-2 pr-5 pl-3 font-mono text-[11px] text-zinc-400">
                      {s.skillKey}
                    </td>
                  </tr>
                ))}
                {skills.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-zinc-400">
                      {t.empty(query)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
