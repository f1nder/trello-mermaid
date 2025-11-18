import { useEffect, useMemo, useState } from "react";
import DiagramCard from "../components/DiagramCard";
import { Stack, xcss } from "@atlaskit/primitives";
import {
  PREVIEW_DESC,
  parseMermaidBlocks,
  type MermaidBlock,
} from "../utils/diagramUtils";

// Use the same description string for both the visible mock card and the parser
const PREVIEW_CARD_DESC = PREVIEW_DESC.trim();
const diagramListStyles = xcss({ width: "100%" });
const THEME_STORAGE_KEY = "trello-mermaid-preview-theme";

function PreviewPage() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === "dark" ? "dark" : "light";
  });
  const diagrams = useMemo<MermaidBlock[]>(
    () => parseMermaidBlocks(PREVIEW_CARD_DESC),
    []
  );

  useEffect(() => {
    const cls = `theme-${theme}`;
    document.body.classList.remove("theme-dark", "theme-light");
    document.body.classList.add(cls);
    return () => {
      document.body.classList.remove(cls);
      document.body.classList.add("theme-dark");
    };
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <div className="preview-frame">
      <div className="preview-board">
        <div className="preview-column">
          <div className="preview-card-shell">
            <header className="preview-card-head">
              <div>
                <div className="eyebrow">Demo board • Sprint Planning</div>
                <h1>Render Mermaid Diagrams</h1>
                <p className="muted">
                  Mock Trello card back so you can see the Power-Up in context.
                </p>
              </div>
              <div className="preview-actions">
                <button
                  type="button"
                  className="mod-primary"
                  onClick={toggleTheme}
                >
                  Switch to {theme === "light" ? "Dark" : "Light"} theme
                </button>
              </div>
            </header>

            <section className="preview-section">
              <div className="preview-section__title">Description</div>
              <pre className="preview-desc preview-desc--code">
                {PREVIEW_CARD_DESC}
              </pre>
              <div className="pill-row">
                <span className="pill green">Sprint</span>
                <span className="pill blue">Automation</span>
                <span className="pill gray">Estimate: 5</span>
              </div>
            </section>

            <section className="preview-section">
              <div className="preview-section__title">Mermaid section</div>
              <p className="muted" style={{ marginBottom: 8 }}>
                These diagrams are rendered from the fenced ```mermaid``` blocks
                in the description above.
              </p>

              <Stack xcss={diagramListStyles} className="diagram-list">
                {diagrams.map((item, idx) => (
                  <DiagramCard
                    key={`${idx}-${item.code.slice(0, 12)}`}
                    code={item.code}
                    titleMd={item.titleMd}
                    theme={theme}
                  />
                ))}
              </Stack>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PreviewPage;
