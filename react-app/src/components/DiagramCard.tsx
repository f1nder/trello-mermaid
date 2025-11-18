import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Button, { IconButton, LinkIconButton } from "@atlaskit/button/new";
import Heading from "@atlaskit/heading";
import Link from "@atlaskit/link";
import Lozenge, { type ThemeAppearance } from "@atlaskit/lozenge";
import OpenIcon from "@atlaskit/icon/glyph/open";
import ChevronRightIcon from "@atlaskit/icon/glyph/chevron-right";
import ChevronDownIcon from "@atlaskit/icon/glyph/chevron-down";
import DiagramViewer from "./DiagramViewer";
import { Inline } from "@atlaskit/primitives";
import { Anchor } from "@atlaskit/primitives/compiled";
import { cssMap } from "@atlaskit/css";
import { token } from "@atlaskit/tokens";
import {
  ExitingPersistence,
  FadeIn,
  useResizingHeight,
} from "@atlaskit/motion";

const styles = cssMap({
  anchor: {
    alignItems: "center",

    "&:hover": {
      color: token("color.link"),
      cursor: "pointer",
      textDecoration: "underline",
    },
  },
});

type DiagramCardProps = {
  code: string;
  titleMd?: string;
  onHeightChange?: () => void;
  theme?: "light" | "dark";
};

function DiagramCard({
  code,
  titleMd,
  onHeightChange,
  theme = "dark",
}: DiagramCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHoverPreviewOpen, setIsHoverPreviewOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resizingHeight = useResizingHeight();

  const diagramType = useMemo(() => {
    const head = code.trim().split(/\s+/, 2)[0]?.toLowerCase() || "";
    if (head.startsWith("flowchart") || head.startsWith("graph"))
      return "Flowchart";
    if (head.startsWith("sequence")) return "Sequence Diagram";
    if (head.startsWith("gantt")) return "Gantt";
    if (head.startsWith("class")) return "Class Diagram";
    if (head.startsWith("state")) return "State Diagram";
    if (head.startsWith("journey")) return "User Journey";
    if (head.startsWith("er")) return "ER Diagram";
    if (head.startsWith("pie")) return "Pie Chart";
    if (head.startsWith("mindmap")) return "Mindmap";
    if (head.startsWith("gitgraph")) return "Git Graph";
    if (head.startsWith("timeline")) return "Timeline";
    if (head.startsWith("quadrant")) return "Quadrant Chart";
    if (head.startsWith("sankey")) return "Sankey";
    if (head.startsWith("block")) return "Block Diagram";
    if (head.startsWith("architecture")) return "Architecture";
    if (head.startsWith("c4")) return "C4 Diagram";
    if (head.startsWith("requirement")) return "Requirements";
    if (head.startsWith("info")) return "Info Diagram";
    if (head.startsWith("xychart")) return "XY Chart";
    return "Mermaid Diagram";
  }, [code]);

  const titleText = useMemo(() => {
    if (!titleMd) return "";
    const m = titleMd.match(/^ {0,3}#{1,6}\s+(.+?)\s*$/);
    return m ? m[1] : titleMd;
  }, [titleMd]);

  const openDiagram = (e?: React.MouseEvent | React.KeyboardEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsModalOpen(true);
  };

  const lozengeAppearance = useMemo<ThemeAppearance>(() => {
    const map: Record<string, ThemeAppearance> = {
      Flowchart: "inprogress",
      "Sequence Diagram": "moved",
      Gantt: "success",
      "Class Diagram": "default",
      "State Diagram": "default",
      "User Journey": "inprogress",
      "ER Diagram": "new",
      "Pie Chart": "success",
      Mindmap: "default",
      "Git Graph": "moved",
      Timeline: "inprogress",
      "Quadrant Chart": "success",
      Sankey: "success",
      "Block Diagram": "default",
      Architecture: "new",
      "C4 Diagram": "new",
      Requirements: "removed",
      "Info Diagram": "default",
      "XY Chart": "success",
    };
    return map[diagramType] ?? "default";
  }, [diagramType]);

  const accentColor = useMemo(() => {
    const map: Record<string, string> = {
      Flowchart: "#0C66E4",
      "Sequence Diagram": "#8F7EE7",
      Gantt: "#22A06B",
      "Class Diagram": "#6B778C",
      "State Diagram": "#6B778C",
      "User Journey": "#00B8D9",
      "ER Diagram": "#CD519D",
      "Pie Chart": "#36B37E",
      Mindmap: "#36B37E",
      "Git Graph": "#E06C75",
      Timeline: "#FF991F",
      "Quadrant Chart": "#0052CC",
      Sankey: "#5E4DB2",
      "Block Diagram": "#8777D9",
      Architecture: "#6554C0",
      "C4 Diagram": "#6554C0",
      Requirements: "#42526E",
      "Info Diagram": "#505F79",
      "XY Chart": "#22A06B",
    };
    return map[diagramType] ?? "#5E6C84";
  }, [diagramType]);

  const showHoverPreview = () => {
    hoverTimerRef.current = setTimeout(() => setIsHoverPreviewOpen(true), 2000);
  };

  const hideHoverPreview = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setIsHoverPreviewOpen(false);
  };

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    onHeightChange?.();
  }, [isExpanded, onHeightChange]);

  return (
    <div
      className="diagram-card attachment-like"
      style={
        {
          borderLeftColor: accentColor,
          boxShadow: `0 2px 6px ${accentColor}33`,
          "--diagram-accent": accentColor,
        } as CSSProperties
      }
    >
      <div className="diagram-item">
        <div className="diagram-info" onMouseLeave={hideHoverPreview}>
          <IconButton
            appearance="subtle"
            icon={isExpanded ? ChevronDownIcon : ChevronRightIcon}
            label={isExpanded ? "Collapse diagram" : "Expand diagram"}
            onClick={() => setIsExpanded((prev) => !prev)}
            spacing="compact"
          />
          <Anchor
            href="#"
            interactionName="atlas-link"
            xcss={styles.anchor}
            onClick={openDiagram}
            aria-label="Open diagram preview"
          >
            {titleText || "Mermaid Diagram"}
          </Anchor>
          {isHoverPreviewOpen && (
            <div
              className="diagram-hover-preview"
              role="dialog"
              aria-label="Diagram hover preview"
              onMouseLeave={hideHoverPreview}
            >
              <DiagramViewer code={code} theme={theme} />
            </div>
          )}
        </div>
        <Lozenge
          appearance={lozengeAppearance}
          isBold={true}
          aria-label="Diagram type"
          style={{ backgroundColor: accentColor, color: "#fff" }}
        >
          {diagramType}
        </Lozenge>
        <Inline space="space.200">
          <LinkIconButton
            href="#"
            target="_blank"
            onClick={openDiagram}
            icon={OpenIcon}
            label="Open diagram"
          />
        </Inline>
      </div>

      <div
        {...resizingHeight}
        className="diagram-inline-preview"
        style={{ marginTop: isExpanded ? "var(--ds-space-250, 12px)" : 0 }}
        aria-hidden={!isExpanded}
      >
        {isExpanded && (
          <FadeIn entranceDirection="bottom">
            {(motionProps) => (
              <div
                style={{ backgroundColor: token("color.text.inverse") }}
                ref={motionProps.ref}
                className={motionProps.className}
              >
                <DiagramViewer code={code} theme={theme} />
              </div>
            )}
          </FadeIn>
        )}
      </div>

      {isModalOpen && (
        <div
          className="diagram-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Diagram preview"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="diagram-modal" onClick={(e) => e.stopPropagation()}>
            <header className="diagram-modal__header">
              <div>
                <Heading size="small">{titleText || "Mermaid Diagram"}</Heading>
                <Lozenge appearance={lozengeAppearance}>{diagramType}</Lozenge>
              </div>
              <Button appearance="subtle" onClick={() => setIsModalOpen(false)}>
                Close
              </Button>
            </header>
            <DiagramViewer code={code} theme={theme} />
          </div>
        </div>
      )}
    </div>
  );
}

export default DiagramCard;
