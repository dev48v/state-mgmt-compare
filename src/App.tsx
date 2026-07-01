import { createContext, useContext, useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import { create } from "zustand";

/* ---------- shared little view that counts its own renders ---------- */
function View({ label, val }: { label: string; val: string | number }) {
  const n = useRef(0);
  const ref = useRef<HTMLDivElement | null>(null);
  n.current += 1;
  useEffect(() => {
    const el = ref.current;
    if (el) { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
  });
  return (
    <div ref={ref} className="view">
      <div className="vlabel">{label}</div>
      <div className="vval">{String(val)}</div>
      <div className="vr">rendered ×{n.current}</div>
    </div>
  );
}
function Bar({ onCount, onName }: { onCount: () => void; onName: () => void }) {
  return (
    <div className="cbar">
      <button className="btn" onClick={onCount}>bump count</button>
      <button className="btn" onClick={onName}>change name</button>
    </div>
  );
}

/* ---------- 1) useState + Context ---------- */
type Ctx = { count: number; name: string; inc: () => void; setName: () => void };
const USCtx = createContext<Ctx>(null!);
function USProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);
  const [name, setName] = useState("ada");
  return <USCtx.Provider value={{ count, name, inc: () => setCount((c) => c + 1), setName: () => setName((s) => (s === "ada" ? "grace" : "ada")) }}>{children}</USCtx.Provider>;
}
const USCount = () => <View label="useContext → count" val={useContext(USCtx).count} />;
const USName = () => <View label="useContext → name" val={useContext(USCtx).name} />;
function USBar() { const c = useContext(USCtx); return <Bar onCount={c.inc} onName={c.setName} />; }

/* ---------- 2) useReducer + Context ---------- */
type Action = { type: "inc" } | { type: "name" };
function reducer(s: { count: number; name: string }, a: Action) {
  switch (a.type) {
    case "inc": return { ...s, count: s.count + 1 };
    case "name": return { ...s, name: s.name === "ada" ? "grace" : "ada" };
    default: return s;
  }
}
const URCtx = createContext<Ctx>(null!);
function URProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { count: 0, name: "ada" });
  return <URCtx.Provider value={{ ...state, inc: () => dispatch({ type: "inc" }), setName: () => dispatch({ type: "name" }) }}>{children}</URCtx.Provider>;
}
const URCount = () => <View label="useContext → count" val={useContext(URCtx).count} />;
const URName = () => <View label="useContext → name" val={useContext(URCtx).name} />;
function URBar() { const c = useContext(URCtx); return <Bar onCount={c.inc} onName={c.setName} />; }

/* ---------- 3) Zustand ---------- */
type ZState = { count: number; name: string; inc: () => void; setName: () => void };
const useZ = create<ZState>((set) => ({
  count: 0,
  name: "ada",
  inc: () => set((s) => ({ count: s.count + 1 })),
  setName: () => set((s) => ({ name: s.name === "ada" ? "grace" : "ada" })),
}));
const ZCount = () => <View label="useZ(s => s.count)" val={useZ((s) => s.count)} />;
const ZName = () => <View label="useZ(s => s.name)" val={useZ((s) => s.name)} />;
function ZBar() { const inc = useZ((s) => s.inc); const setName = useZ((s) => s.setName); return <Bar onCount={inc} onName={setName} />; }

/* ---------- columns ---------- */
const CODE = {
  us: `const [count, setCount] = useState(0);
const [name, setName]   = useState("ada");
// share via Context ↓
<Ctx.Provider value={{ count, name, setCount, setName }}>`,
  ur: `const [state, dispatch] = useReducer(reducer, init);
function reducer(s, a) {
  switch (a.type) {
    case "inc": return { ...s, count: s.count + 1 };
  }
}
dispatch({ type: "inc" });`,
  z: `const useStore = create((set) => ({
  count: 0, name: "ada",
  inc: () => set((s) => ({ count: s.count + 1 })),
}));
// subscribe to a SLICE, anywhere, no provider:
const count = useStore((s) => s.count);`,
};
const WHEN = {
  us: "A few independent pieces of local state. Simplest thing that works.",
  ur: "Several related values that change together, or complex transitions — one reducer beats many setters.",
  z: "App-wide state shared across distant components, where you want selective re-renders without prop-drilling or a provider.",
};

function Column({ tag, title, code, when, children, note }: { tag: string; title: string; code: string; when: string; children: ReactNode; note: string }) {
  return (
    <div className="col">
      <div className="col-h"><span className="tag">{tag}</span>{title}</div>
      <pre className="code">{code}</pre>
      <div className="demo">{children}</div>
      <div className="rerender">{note}</div>
      <div className="when"><b>Reach for it when:</b> {when}</div>
    </div>
  );
}

export default function App() {
  const [k, setK] = useState(0);
  return (
    <div className="wrap" key={k}>
      <header className="top">
        <h1><span className="atom">⚛️</span> useState vs useReducer vs Zustand</h1>
        <a className="gh" href="https://github.com/dev48v/state-mgmt-compare" target="_blank" rel="noopener">★ Star on GitHub</a>
      </header>
      <p className="sub">
        The <b>same shared-state feature</b> built three ways. Two views read two different slices (<code>count</code> and{" "}
        <code>name</code>). Click <b>bump count</b> in each column and watch the render counts: Context re-renders <b>every</b>
        {" "}consumer, but a Zustand <b>selector</b> re-renders <b>only</b> the view that reads the slice that changed.
      </p>
      <button className="reset" onClick={() => setK((x) => x + 1)}>↺ reset render counts</button>

      <div className="cols">
        <USProvider>
          <Column tag="1" title="useState + Context" code={CODE.us} when={WHEN.us} note="bump count → both views re-render (Context value changed)">
            <USBar /><USCount /><USName />
          </Column>
        </USProvider>
        <URProvider>
          <Column tag="2" title="useReducer + Context" code={CODE.ur} when={WHEN.ur} note="bump count → both views re-render (same as useState here)">
            <URBar /><URCount /><URName />
          </Column>
        </URProvider>
        <div>
          <Column tag="3" title="Zustand" code={CODE.z} when={WHEN.z} note="bump count → ONLY the count view re-renders (selector)">
            <ZBar /><ZCount /><ZName />
          </Column>
        </div>
      </div>

      <div className="matrix">
        <table>
          <thead><tr><th></th><th>useState</th><th>useReducer</th><th>Zustand</th></tr></thead>
          <tbody>
            <tr><td>Boilerplate</td><td>lowest</td><td>medium (reducer)</td><td>low</td></tr>
            <tr><td>Best for</td><td>a few local values</td><td>complex/related transitions</td><td>shared app state</td></tr>
            <tr><td>Share across tree</td><td>lift + drill / Context</td><td>lift + drill / Context</td><td>import & subscribe</td></tr>
            <tr><td>Re-render scope</td><td>Context: all consumers</td><td>Context: all consumers</td><td>only matching selector</td></tr>
            <tr><td>Provider needed</td><td>yes (for Context)</td><td>yes (for Context)</td><td>no</td></tr>
            <tr><td>Extra bundle</td><td>0</td><td>0</td><td>~1 KB</td></tr>
          </tbody>
        </table>
      </div>

      <div className="tips">
        <b>The honest takeaway:</b> useState vs useReducer is about <i>organising</i> state (many setters vs one reducer) — they
        re-render identically. The real re-render difference is <b>Context vs an external store</b>: any Context value change
        re-renders <i>every</i> consumer (you'd reach for <code>memo</code> or split contexts to fix it), while Zustand's
        selectors subscribe to a slice and skip the rest for free — no provider, no prop-drilling. Use the simplest one that
        fits; reach for Zustand when state is shared widely and re-renders start to hurt.
      </div>
      <footer>Real React 19 + real Zustand · render counts are live · <a href="https://dev48v.infy.uk">← dev48v.infy.uk</a></footer>
    </div>
  );
}
