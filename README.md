# ⚛️ useState vs useReducer vs Zustand

> **The same shared-state feature, built three ways, side by side.** Compare the code — and watch the render counts: a Context value change re-renders *every* consumer, while a Zustand **selector** re-renders **only** the view that reads the slice that changed.

<p align="center">
  <a href="https://state-mgmt-compare.vercel.app/"><b>▶ Live demo</b></a> &nbsp;·&nbsp;
  <a href="#the-real-difference">The real difference</a> &nbsp;·&nbsp;
  <a href="#run-it-locally">Run locally</a>
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-0ea5e9" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61dafb" />
  <img alt="Zustand" src="https://img.shields.io/badge/Zustand-5-443e38" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6" />
</p>

---

## Why

"Should I use `useState`, `useReducer`, or a store like Zustand?" gets answered with vibes. This puts all three next to each other running the *same* feature — two views reading two slices (`count` and `name`) — so you can compare the code and, more importantly, **see the re-render behaviour** that actually drives the decision.

## The real difference

`useState` vs `useReducer` is about *organising* state — many setters vs one reducer. They **re-render identically**. The difference that bites is **Context vs an external store**:

- **Context (useState or useReducer):** any change to the context value re-renders **every** consumer, even ones that don't use the part that changed. You'd reach for `React.memo` or split contexts to fix it. In the demo, "bump count" re-renders *both* the count view and the name view.
- **Zustand:** components subscribe to a **slice** via a selector (`useStore(s => s.count)`) and skip the rest — no provider, no prop-drilling. "bump count" re-renders **only** the count view; the name view stays put.

The demo shows live render counts per view so you can watch `×3 / ×1` (Zustand) versus `×3 / ×3` (Context).

## When to reach for each

| | useState | useReducer | Zustand |
|---|---|---|---|
| Best for | a few local values | complex/related transitions | shared app state |
| Share across tree | lift + drill / Context | lift + drill / Context | import & subscribe |
| Re-render scope | Context: all consumers | Context: all consumers | only matching selector |
| Provider needed | yes (for Context) | yes (for Context) | no |
| Extra bundle | 0 | 0 | ~1 KB |

Use the simplest one that fits. Reach for Zustand when state is shared widely and Context re-renders start to hurt.

## Run it locally

```bash
npm install
npm run dev
npm run build
```

## Contributing

Ideas: add a `use-context-selector` column, a Redux Toolkit column, `useSyncExternalStore` from scratch, or a "memoize the Context consumers" toggle. PRs welcome.

**If this settled the state-management question for you, a ⭐ helps others find it.**

## License

MIT © [dev48v](https://github.com/dev48v)
