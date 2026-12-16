# Decoration slot icons

Icons for the talisman's decoration slots (`decorationPattern`, e.g. `[W111]`). They are
referenced from the `.deco-slot` rules in `src/index.css` with relative `url()` paths, so Vite
fingerprints and bundles them. `components/SlotBadge.tsx` renders the markup.

Each slot layers two kinds of icon:

| File              | Role                                                   |
| ----------------- | ------------------------------------------------------ |
| `1-0.png`         | Size icon for a size-1 slot (empty)                    |
| `2-0.png`         | Size icon for a size-2 slot (empty)                    |
| `3-0.png`         | Size icon for a size-3 slot (empty)                    |
| `deco-weapon.png` | Type icon overlaid top-right for weapon slots (`W1`)   |
| `deco-armor.png`  | Type icon overlaid top-right for armor slots (`1`–`3`) |
