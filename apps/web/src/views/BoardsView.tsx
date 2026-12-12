import {
  BOX_MODES,
  compareTiers,
  isTierInBoxMode,
  TIERS,
  type BoxMode,
  type Locale,
} from "@talisman-vault/shared";
import { useMemo, useState, type ReactNode } from "react";
import { rulesets, weapons } from "../data/reference";
import { boardCharms, type BoardCharm } from "../data/sample-charms";
import { useLocale } from "../i18n/locale";
import { SkillChip } from "../components/SkillChip";
import { SlotBadge } from "../components/SlotBadge";
import { WeaponHeatmap } from "../components/WeaponHeatmap";
import { Card, CardHeader, Pill, SegmentedControl, TierBadge, cx } from "../components/ui";

const SUMMARY_BOARD = "summary";

function pickNote(charm: BoardCharm, locale: Locale): string {
  if (locale === "ja") return charm.notesJa;
  if (locale === "zh-TW") return charm.notesZhTw;
  return charm.notesEn;
}

function rarityCode(rarityId: string) {
  return rulesets.find((r) => r.id === rarityId)?.rarityCode ?? rarityId;
}

function SkillsCell({ charm }: { charm: BoardCharm }) {
  return (
    <div className="flex flex-col gap-0.5">
      <SkillChip skillId={charm.slot1SkillId} />
      <SkillChip skillId={charm.slot2SkillId} />
      {charm.slot3SkillId && <SkillChip skillId={charm.slot3SkillId} />}
    </div>
  );
}

export function BoardsView() {
  const { name, m, locale } = useLocale();
  const t = m.boards;
  const boxOptions = (Object.keys(BOX_MODES) as BoxMode[]).map((mode) => ({
    value: mode,
    label: mode === "ALL" ? m.tiers.all : BOX_MODES[mode].join("+"),
  }));
  const [board, setBoard] = useState<string>(SUMMARY_BOARD);
  const [boxMode, setBoxMode] = useState<BoxMode>("SA");

  const rows = useMemo(() => {
    const tierOf = (c: BoardCharm) =>
      board === SUMMARY_BOARD ? c.summary.summaryTier : c.tiers[board];
    return boardCharms
      .flatMap((charm) => {
        const tier = tierOf(charm);
        return tier && isTierInBoxMode(tier, boxMode) ? [{ charm, tier }] : [];
      })
      .sort((a, b) => compareTiers(a.tier, b.tier));
  }, [board, boxMode]);

  const isSummary = board === SUMMARY_BOARD;
  const weapon = weapons.find((w) => w.id === board);

  return (
    <div className="grid gap-6 lg:grid-cols-[13rem_1fr]">
      <nav aria-label={t.navLabel} className="space-y-1">
        <BoardLink active={isSummary} onClick={() => setBoard(SUMMARY_BOARD)}>
          <span className="flex size-5 items-center justify-center rounded bg-zinc-900 text-[10px] font-bold text-amber-300">
            15
          </span>
          {t.summaryBoard}
        </BoardLink>
        <p className="px-2.5 pt-3 pb-1 text-[11px] font-medium tracking-wide text-zinc-400 uppercase">
          {t.weaponsHeading}
        </p>
        <div className="grid grid-cols-2 gap-1 lg:grid-cols-1">
          {weapons.map((w, i) => (
            <BoardLink key={w.id} active={board === w.id} onClick={() => setBoard(w.id)}>
              <span className="w-5 text-right text-[11px] text-zinc-400 tabular-nums">{i + 1}</span>
              <span className="truncate">{name(w)}</span>
            </BoardLink>
          ))}
        </div>
      </nav>

      <Card className="min-w-0">
        <CardHeader
          title={
            isSummary ? t.summaryBoardTitle : t.weaponBoardTitle(weapon ? name(weapon) : board)
          }
          description={
            <>
              <Pill className="mr-1.5 bg-amber-50 text-amber-700 ring-1 ring-amber-200">
                {t.sampleBadge}
              </Pill>
              {t.sampleNotice}
            </>
          }
          actions={
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500">{t.boxSpace}</span>
              <SegmentedControl
                label={t.boxFilterLabel}
                options={boxOptions}
                value={boxMode}
                onChange={setBoxMode}
              />
            </div>
          }
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] tracking-wide text-zinc-500 uppercase">
              <tr className="border-b border-zinc-100">
                <th className="py-2.5 pr-3 pl-5 font-medium">{t.columns.tier}</th>
                <th className="px-3 py-2.5 font-medium">{t.columns.rarity}</th>
                <th className="px-3 py-2.5 font-medium">{t.columns.skills}</th>
                <th className="px-3 py-2.5 font-medium">{t.columns.slots}</th>
                <th className="px-3 py-2.5 font-medium">
                  {isSummary ? t.columns.weapons : t.columns.note}
                </th>
                {isSummary && <th className="py-2.5 pr-5 pl-3 font-medium">{t.columns.reason}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.map(({ charm, tier }) => (
                <tr key={charm.id} className="align-top hover:bg-zinc-50/70">
                  <td className="py-3 pr-3 pl-5">
                    <TierBadge tier={tier} />
                  </td>
                  <td className="px-3 py-3">
                    <span className="font-mono text-xs font-semibold text-zinc-700">
                      {rarityCode(charm.rarityId)}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <SkillsCell charm={charm} />
                  </td>
                  <td className="px-3 py-3">
                    <SlotBadge pattern={charm.decorationPattern} />
                    {!charm.validation.valid && (
                      <p className="mt-1 text-[11px] text-red-600">{t.failsRuleCheck}</p>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {isSummary ? (
                      <WeaponHeatmap tiers={charm.tiers} />
                    ) : (
                      <p className="max-w-xs text-xs text-zinc-500">{pickNote(charm, locale)}</p>
                    )}
                  </td>
                  {isSummary && (
                    <td className="py-3 pr-5 pl-3">
                      <span
                        className="text-[11px] text-zinc-600"
                        title={charm.summary.promotionReason}
                      >
                        {m.promotionReasons[charm.summary.promotionReason]}
                      </span>
                      <p className="mt-0.5 text-[11px] text-zinc-400 tabular-nums">
                        S{charm.summary.sCount} · A{charm.summary.aCount} · B{charm.summary.bCount}{" "}
                        · C{charm.summary.cCount}
                      </p>
                    </td>
                  )}
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-zinc-400">
                    {t.empty(BOX_MODES[boxMode].join(" / "))}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-zinc-100 px-5 py-3 text-[11px] text-zinc-500">
          <span className="tabular-nums">{t.showing(rows.length, boardCharms.length)}</span>
          <span className="flex items-center gap-1.5">
            {TIERS.map((t) => (
              <TierBadge key={t} tier={t} size="sm" />
            ))}
          </span>
          <span className="flex items-center gap-1">
            <span className={cx("h-3 w-2.5 rounded-[2px] bg-zinc-100")} /> {m.tiers.unrated}
          </span>
        </footer>
      </Card>
    </div>
  );
}

function BoardLink({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors",
        active
          ? "bg-white font-medium text-zinc-900 shadow-xs ring-1 ring-zinc-200"
          : "text-zinc-600 hover:bg-zinc-100",
      )}
    >
      {children}
    </button>
  );
}
