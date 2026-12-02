# Palette rollback — 70% neutral baseline

Current active palette: **50% neutral** (`_shadcn.less`).

To restore the previous **70 / 20 / 7 / 3** palette:

```bash
cd lms-fe
cp src/styles/tokens/_shadcn.v70-baseline.less src/styles/tokens/_shadcn.less
pnpm theme
```

Then refresh the browser (hard refresh if needed).

## Layout values reverted manually (if you changed them after 50% split)

If rolling back tokens only is not enough, also restore these files from git history or re-apply baseline values:

| File | What to revert |
|------|----------------|
| `src/styles/layout/_shell.less` | `page-header` background `#fff` |
| `src/styles/layout/_sidebar.less` | User card mix: 22% / 14% / 6% / 6% |
| `src/app/layout/passport/passport.less` | Navy gradient 4% light / 6% dark |
| `src/styles/components/_shadcn-ant.less` | Table header `background: var(--muted)` |
| `src/index.html` | Preloader `#f4f6fa` / `#121820` |

Baseline token snapshot: `_shadcn.v70-baseline.less` (do not edit).
