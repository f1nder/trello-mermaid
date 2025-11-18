export const MERMAID_BLOCK_RE = /```\s*mermaid\n([\s\S]*?)```/gim;

export const PREVIEW_DESC = `
# Sprint Flow
## Flowchart
\`\`\`mermaid
flowchart TD
  A[Backlog] --> B[Refinement]
  B --> C[In Progress]
  C -->|Done| D[QA]
  D -->|Pass| E[Done]
  D -->|Fail| C
\`\`\`

## Sequence
\`\`\`mermaid
sequenceDiagram
  participant PM
  participant Dev
  participant QA
  PM->>Dev: Groom ticket
  Dev->>QA: Ship build
  QA-->>Dev: Bugs
  Dev->>QA: Fix
  QA-->>PM: Ready to release
\`\`\`

## State
\`\`\`mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Review
  Review --> Approved
  Approved --> Published
  Published --> Archived
\`\`\`
`;

// Reuse preview content as our demo fallback inside Trello too.
export const DEMO_DESC = PREVIEW_DESC;

export type MermaidBlock = {
  code: string;
  titleMd: string;
};

export const applySvgAttributes = (
  svgEl: SVGElement | null,
  background?: string
) => {
  if (!svgEl) return;
  svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svgEl.setAttribute('width', '100%');
  svgEl.setAttribute('height', '100%');
  svgEl.setAttribute('role', 'graphics-document document');
  svgEl.setAttribute('aria-roledescription', 'flowchart-v2');
  const style = svgEl.style;
  style.maxWidth = '100%';
  style.width = '100%';
  style.height = '100%';
  style.overflow = 'hidden';
  if (background) {
    style.backgroundColor = background;
  }
};

export const parseMermaidBlocks = (markdown: string | null | undefined): MermaidBlock[] => {
  const results: MermaidBlock[] = [];
  if (!markdown) return results;
  let match;
  while ((match = MERMAID_BLOCK_RE.exec(markdown)) !== null) {
    const code = (match[1] || '').trim();
    if (!code) continue;
    const startIdx = match.index;
    const before = markdown.slice(0, startIdx).trimEnd();
    const lines = before.split(/\r?\n/);
    let titleMd = '';
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      const line = lines[i].trim();
      if (line.length === 0) continue;
      const m = line.match(/^ {0,3}(#{1,6})\s+(.+?)\s*$/);
      if (m) titleMd = line;
      break;
    }
    results.push({ code, titleMd });
  }
  return results;
};
