import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
} from "react";
import "./App.css";
import DiagramCard from "./components/DiagramCard";
import PreviewPage from "./pages/PreviewPage";
import { Stack, xcss } from "@atlaskit/primitives";
import {
  DEMO_DESC,
  parseMermaidBlocks,
  type MermaidBlock,
} from "./utils/diagramUtils";

const diagramListStyles = xcss({ width: "100%" });

async function loadTrelloPowerUp(): Promise<TrelloPowerUpClient | undefined> {
  if (typeof window === "undefined") return undefined;
  if (window.TrelloPowerUp) return window.TrelloPowerUp;
  return new Promise((resolve, reject) => {
    const existing = document.querySelector("script[data-tpu]");
    if (existing) {
      existing.addEventListener("load", () => resolve(window.TrelloPowerUp));
      existing.addEventListener("error", reject);
      return;
    }
    const s = document.createElement("script");
    s.src = "https://p.trellocdn.com/power-up.min.js";
    s.async = false;
    s.setAttribute("data-tpu", "");
    s.onload = () => resolve(window.TrelloPowerUp);
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

function App(): JSX.Element {
  const normalizeTheme = (value?: string): "light" | "dark" =>
    value === "dark" ? "dark" : "light";
  const [diagrams, setDiagrams] = useState<MermaidBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isCollapsed] = useState(
    () => new URLSearchParams(window.location.search).get("collapsed") === "1"
  );
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const isPreview = useMemo(
    () => window.location.pathname.toLowerCase().endsWith("preview.html"),
    []
  );
  const [isDemoMode, setIsDemoMode] = useState(false);
  const trelloRef = useRef<TrelloIframe | null>(null);

  const previewHref = useMemo(() => {
    return new URL("preview.html", window.location.href).toString();
  }, []);

  const sizeToFrame = useCallback(() => {
    const t = trelloRef.current;
    if (!t || typeof t.sizeTo !== "function") return;
    try {
      t.sizeTo(document.body).catch(() => {});
    } catch (_) {
      /* ignore sizing errors */
    }
  }, []);

  const bootstrapTrello = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const client = await loadTrelloPowerUp();
      if (!client) {
        setIsDemoMode(true);
        setDiagrams(parseMermaidBlocks(DEMO_DESC));
        return;
      }

      const t = client.iframe({ useADSTokens: true });
      trelloRef.current = t;

      const [{ desc }, ctx] = await Promise.all([
        t.card("desc"),
        t.getContext(),
      ]);

      if (ctx?.theme) setTheme(normalizeTheme(ctx.theme));

      const unsubscribeTheme = t.subscribeToThemeChanges?.(
        ({ theme: next }) => {
          if (next) setTheme(normalizeTheme(next));
        }
      );
      // keep unsubscribe handle on the iframe ref for potential cleanup if needed later
      (
        trelloRef.current as TrelloIframe & { __unsubTheme?: () => void }
      ).__unsubTheme = unsubscribeTheme;

      const parsed = parseMermaidBlocks(desc);
      setDiagrams(parsed);

      t.render(async () => {
        try {
          const { desc: latest } = await t.card("desc");
          setDiagrams(parseMermaidBlocks(latest));
        } finally {
          sizeToFrame();
        }
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load Trello Power-Up context";
      setError(message);
      setIsDemoMode(true);
      setDiagrams(parseMermaidBlocks(DEMO_DESC));
    } finally {
      setLoading(false);
      sizeToFrame();
    }
  }, [sizeToFrame]);

  useEffect(() => {
    if (isCollapsed || isPreview) {
      setLoading(false);
      sizeToFrame();
      return;
    }

    bootstrapTrello();

    return () => {
      const unsub = (
        trelloRef.current as TrelloIframe & { __unsubTheme?: () => void }
      )?.__unsubTheme;
      if (typeof unsub === "function") unsub();
    };
  }, [bootstrapTrello, isCollapsed, 1, sizeToFrame]);

  useEffect(() => {
    if (isPreview) return;
    const cls = `theme-${theme}`;
    document.body.classList.remove("theme-light", "theme-dark");
    document.body.classList.add(cls);
    return () => {
      document.body.classList.remove(cls);
    };
  }, [isPreview, theme]);

  useEffect(() => {
    sizeToFrame();
  }, [sizeToFrame, diagrams.length, isCollapsed]);

  if (isPreview) {
    return <PreviewPage />;
  }

  if (isCollapsed) {
    return (
      <div className="app">
        <p className="muted">
          Section is collapsed. Click “Show” to render diagrams.
        </p>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="page-header">
        <div>
          <h1>Trello Mermaid (React)</h1>
          <p className="muted">
            Renders Mermaid code blocks from the card description directly in
            the card back.
          </p>
        </div>
        {isPreview && <span className="badge">Preview mode</span>}
        {!isPreview && isDemoMode && <span className="badge">Demo mode</span>}
        {!isPreview && (
          <a
            className="badge"
            href={previewHref}
            style={{ textDecoration: "none" }}
          >
            Open preview
          </a>
        )}
      </header>

      {loading && <div className="callout">Loading card data…</div>}
      {error && <div className="callout error">Error: {error}</div>}

      {!loading && diagrams.length === 0 && (
        <div className="empty">
          No <code>```mermaid```</code> code blocks found in the card
          description.
        </div>
      )}

      <Stack xcss={diagramListStyles} className="diagram-list">
        {diagrams.map((item, idx) => (
          <DiagramCard
            key={`${idx}-${item.code.slice(0, 12)}`}
            code={item.code}
            titleMd={item.titleMd}
            theme={theme}
            onHeightChange={sizeToFrame}
          />
        ))}
      </Stack>
    </div>
  );
}

export default App;
