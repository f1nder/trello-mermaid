import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import svgPanZoom from 'svg-pan-zoom';
import type SvgPanZoom from 'svg-pan-zoom';
import { applySvgAttributes } from '../utils/diagramUtils';

type DiagramViewerProps = {
  code: string;
  theme?: 'light' | 'dark';
  onHeightChange?: () => void;
};

// Renders a Mermaid diagram inside an SVG stage with zoom controls.
// Intended to be embedded both inline and inside modals.
function DiagramViewer({ code, theme = 'dark', onHeightChange }: DiagramViewerProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const panZoomRef = useRef<SvgPanZoom.Instance | null>(null);
  const [error, setError] = useState('');
  const [isRendering, setIsRendering] = useState(false);
  const canvasBg = theme === 'light' ? 'var(--ds-surface-sunken, #f7f8f9)' : '#0f1116';

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: theme === 'light' ? 'default' : 'dark',
      themeVariables: { background: canvasBg },
    });
  }, [canvasBg, theme]);

  useEffect(() => {
    let panZoom: SvgPanZoom.Instance | undefined;
    let cancelled = false;
    const stage = stageRef.current;
    if (!stage) return undefined;

    const render = async () => {
      try {
        if (!stageRef.current || !stageRef.current.isConnected) return;

        setIsRendering(true);
        setError('');

        const { svg } = await mermaid.render(`m-${Math.random().toString(36).slice(2)}`, code);
        if (cancelled || !stageRef.current || !stageRef.current.isConnected) return;

        const tpl = document.createElement('template');
        tpl.innerHTML = svg.trim();
        const svgEl = tpl.content.firstElementChild as SVGElement | null;
        if (!svgEl) throw new Error('Mermaid render returned no SVG element');
        applySvgAttributes(svgEl, canvasBg);
        stageRef.current.replaceChildren(svgEl);

        try {
          panZoom = svgPanZoom(svgEl, {
            zoomEnabled: true,
            controlIconsEnabled: false,
            fit: true,
            center: true,
            minZoom: 0.1,
            maxZoom: 10,
            zoomScaleSensitivity: 0.2,
          });
          panZoomRef.current = panZoom;
          panZoom.resize();
          panZoom.fit();
          panZoom.center();
        } catch (pzErr) {
          console.error('svg-pan-zoom error', pzErr);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Mermaid render error';
        setError(message);
      } finally {
        if (!cancelled) {
          setIsRendering(false);
          onHeightChange?.();
        }
      }
    };

    const rafId = requestAnimationFrame(render);

    return () => {
      cancelled = true;
      panZoom?.destroy();
      panZoomRef.current = null;
      cancelAnimationFrame(rafId);
    };
  }, [code, onHeightChange, theme]);

  const handleZoomIn = () => panZoomRef.current?.zoomIn();
  const handleZoomOut = () => panZoomRef.current?.zoomOut();
  const handleResetView = () => {
    const inst = panZoomRef.current;
    if (!inst) return;
    inst.resetZoom();
    inst.fit();
    inst.center();
  };

  const controlsDisabled = isRendering || !panZoomRef.current;

  return (
    <div className="diagram-stage" aria-live="polite" style={{ background: canvasBg }}>
      <div className="diagram-controls" aria-label="Diagram controls">
        <button type="button" onClick={handleZoomIn} disabled={controlsDisabled} title="Zoom in (Ctrl/Cmd +)" aria-label="Zoom in">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              d="M12 5v14M5 12h14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <button type="button" onClick={handleZoomOut} disabled={controlsDisabled} title="Zoom out (Ctrl/Cmd -)" aria-label="Zoom out">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              d="M5 12h14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <button type="button" onClick={handleResetView} disabled={controlsDisabled} title="Reset view" aria-label="Reset view">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              d="M8.5 7H14V3.5M5.5 12a6.5 6.5 0 1 1 2.07 4.78"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      <div className="diagram-canvas" ref={stageRef} style={{ background: canvasBg }} />
      {isRendering && <div className="shimmer" />}
      {error && <div className="diagram-error">Mermaid render error: {error}</div>}
    </div>
  );
}

export default DiagramViewer;
