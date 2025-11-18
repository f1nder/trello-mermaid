import { useEffect, useMemo, useState } from 'react';
import DiagramViewer from './DiagramViewer';

const diagramIcon = (type: string) => {
  const commonProps = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    'aria-hidden': true,
    focusable: false,
  } as const;

  switch (type) {
    case 'Flowchart':
      return (
        <svg {...commonProps}>
          <rect x="3" y="5" width="8" height="5" rx="1.5" fill="currentColor" />
          <rect x="13" y="14" width="8" height="5" rx="1.5" fill="currentColor" />
          <path d="M11 7h2v4l2 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Sequence Diagram':
      return (
        <svg {...commonProps}>
          <path d="M6 5v14m12-14v14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M6 9h12M6 13h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 2" />
        </svg>
      );
    case 'Gantt':
      return (
        <svg {...commonProps}>
          <rect x="4" y="6" width="10" height="3" rx="1" fill="currentColor" />
          <rect x="8" y="11" width="12" height="3" rx="1" fill="currentColor" opacity="0.8" />
          <rect x="5" y="16" width="7" height="3" rx="1" fill="currentColor" opacity="0.6" />
        </svg>
      );
    case 'ER Diagram':
      return (
        <svg {...commonProps}>
          <rect x="4" y="5" width="7" height="5" rx="1" stroke="currentColor" fill="none" strokeWidth="2" />
          <rect x="13" y="14" width="7" height="5" rx="1" stroke="currentColor" fill="none" strokeWidth="2" />
          <path d="M11 8h2l4 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Pie Chart':
      return (
        <svg {...commonProps}>
          <path d="M12 4a8 8 0 1 1-8 8h8z" fill="currentColor" opacity="0.75" />
          <path d="M12 12V4a8 8 0 0 1 6.93 4.02L12 12z" fill="currentColor" />
        </svg>
      );
    case 'Mindmap':
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="12" r="3" fill="currentColor" />
          <circle cx="5" cy="8" r="2" fill="currentColor" opacity="0.75" />
          <circle cx="19" cy="7" r="2" fill="currentColor" opacity="0.75" />
          <circle cx="19" cy="17" r="2" fill="currentColor" opacity="0.75" />
          <path d="M12 12 6.5 9m5.5 0 6-2m-6 3 6 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Git Graph':
      return (
        <svg {...commonProps}>
          <circle cx="7" cy="6" r="2" fill="currentColor" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <circle cx="17" cy="18" r="2" fill="currentColor" />
          <path d="M8 7.5 11 10m2 2 3 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Timeline':
      return (
        <svg {...commonProps}>
          <path d="M4 12h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="8" cy="12" r="2" fill="currentColor" />
          <circle cx="14" cy="12" r="2" fill="currentColor" opacity="0.75" />
          <circle cx="18" cy="12" r="2" fill="currentColor" opacity="0.55" />
        </svg>
      );
    case 'Quadrant Chart':
      return (
        <svg {...commonProps}>
          <rect x="5" y="5" width="14" height="14" rx="2" stroke="currentColor" fill="none" strokeWidth="2" />
          <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'Sankey':
      return (
        <svg {...commonProps}>
          <path d="M5 7c4 0 4 10 8 10s4-10 6-10" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M5 10c4 0 4 7 8 7s4-7 6-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'C4 Diagram':
    case 'Architecture':
      return (
        <svg {...commonProps}>
          <rect x="5" y="5" width="6" height="6" rx="1" stroke="currentColor" fill="none" strokeWidth="2" />
          <rect x="13" y="13" width="6" height="6" rx="1" stroke="currentColor" fill="none" strokeWidth="2" />
          <path d="M11 8h2v2l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Requirements':
      return (
        <svg {...commonProps}>
          <rect x="6" y="5" width="12" height="14" rx="1.5" stroke="currentColor" fill="none" strokeWidth="2" />
          <path d="M9 9h6m-6 4h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M9 6.5h3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg {...commonProps}>
          <path d="M6 7h12v4H6zM6 13h8v4H6z" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M14 15l4 2v-4z" fill="currentColor" />
        </svg>
      );
  }
};

type DiagramCardProps = {
  code: string;
  titleMd?: string;
  onHeightChange?: () => void;
  theme?: 'light' | 'dark';
};

function DiagramCard({ code, titleMd, onHeightChange, theme = 'dark' }: DiagramCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const diagramType = useMemo(() => {
    const head = code.trim().split(/\s+/, 2)[0]?.toLowerCase() || '';
    if (head.startsWith('flowchart') || head.startsWith('graph')) return 'Flowchart';
    if (head.startsWith('sequence')) return 'Sequence Diagram';
    if (head.startsWith('gantt')) return 'Gantt';
    if (head.startsWith('class')) return 'Class Diagram';
    if (head.startsWith('state')) return 'State Diagram';
    if (head.startsWith('journey')) return 'User Journey';
    if (head.startsWith('er')) return 'ER Diagram';
    if (head.startsWith('pie')) return 'Pie Chart';
    if (head.startsWith('mindmap')) return 'Mindmap';
    if (head.startsWith('gitgraph')) return 'Git Graph';
    if (head.startsWith('timeline')) return 'Timeline';
    if (head.startsWith('quadrant')) return 'Quadrant Chart';
    if (head.startsWith('sankey')) return 'Sankey';
    if (head.startsWith('block')) return 'Block Diagram';
    if (head.startsWith('architecture')) return 'Architecture';
    if (head.startsWith('c4')) return 'C4 Diagram';
    if (head.startsWith('requirement')) return 'Requirements';
    if (head.startsWith('info')) return 'Info Diagram';
    if (head.startsWith('xychart')) return 'XY Chart';
    return 'Mermaid Diagram';
  }, [code]);

  const titleText = useMemo(() => {
    if (!titleMd) return '';
    const m = titleMd.match(/^ {0,3}#{1,6}\s+(.+?)\s*$/);
    return m ? m[1] : titleMd;
  }, [titleMd]);

  const toggleExpand = () => {
    setIsExpanded((prev) => !prev);
  };

  useEffect(() => {
    onHeightChange?.();
  }, [isExpanded, onHeightChange]);

  return (
    <div className="diagram-card attachment-like">
      <div className="diagram-item">
        <div className="diagram-thumb" aria-hidden="true">
          <span className="diagram-thumb__label">{diagramIcon(diagramType)}</span>
        </div>
        <div className="diagram-info">
          <div className="diagram-title" aria-label="Diagram title">
            {titleText || 'Mermaid Diagram'}
          </div>
          <div className="diagram-meta">{diagramType}</div>
        </div>
        <div className="diagram-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleExpand}
            aria-label={isExpanded ? 'Collapse diagram' : 'Expand diagram'}
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? (
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className="icon-btn mod-primary"
            onClick={() => setIsModalOpen(true)}
            aria-label="Open diagram in modal"
            title="Open"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M14 3h7v7m0-7L10 14m4-11H7a2 2 0 0 0-2 2v11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="diagram-inline">
          <DiagramViewer code={code} theme={theme} onHeightChange={onHeightChange} />
        </div>
      )}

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
                <div className="diagram-title">{titleText || 'Mermaid Diagram'}</div>
                <div className="diagram-meta">{diagramType}</div>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                title="Close"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M6 6l12 12M6 18L18 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </header>
            <DiagramViewer code={code} theme={theme} />
          </div>
        </div>
      )}
    </div>
  );
}

export default DiagramCard;
