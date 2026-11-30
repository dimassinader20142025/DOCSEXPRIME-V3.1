import React from 'react';

interface MarkdownMessageProps {
  text: string;
  isError?: boolean;
  cleanArticlesMode?: boolean;
}

function renderListItemWithLeadIn(item: string, keyPrefix: string, cleanArticlesMode?: boolean): React.ReactNode {
  if (item.includes('**') || item.includes('*')) {
    return renderInline(item, keyPrefix, cleanArticlesMode);
  }
  const colonIdx = item.indexOf(':');
  if (colonIdx > 1 && colonIdx <= 65 && !/^https?$/i.test(item.slice(0, colonIdx).trim())) {
    const label = item.slice(0, colonIdx + 1);
    const rest = item.slice(colonIdx + 1);
    return (
      <>
        <strong className="font-semibold text-slate-900">{label}</strong>
        {rest}
      </>
    );
  }
  return renderInline(item, keyPrefix, cleanArticlesMode);
}

/**
 * Renders inline Markdown tokens (**bold**, *italic*, `code`) safely using React nodes
 * without any raw HTML injection.
 */
function renderInline(line: string, keyPrefix: string, stripStrayAsterisks = false): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      const plain = line.slice(lastIndex, match.index);
      nodes.push(stripStrayAsterisks ? plain.replace(/\*+/g, '') : plain);
    }

    const token = match[0];
    const key = `${keyPrefix}-${tokenIdx++}`;

    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      nodes.push(
        <strong key={key} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      nodes.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-indigo-700 font-mono text-[13px]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      nodes.push(stripStrayAsterisks ? token.replace(/\*+/g, '') : token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    const tail = line.slice(lastIndex);
    nodes.push(stripStrayAsterisks ? tail.replace(/\*+/g, '') : tail);
  }

  if (nodes.length > 0) return nodes;
  return [stripStrayAsterisks ? line.replace(/\*+/g, '') : line];
}

export default function MarkdownMessage({ text, isError, cleanArticlesMode = false }: MarkdownMessageProps) {
  if (isError) {
    return (
      <p dir="auto" className="text-[15px] leading-relaxed whitespace-pre-wrap">
        {text}
      </p>
    );
  }

  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let idx = 0;

  while (idx < lines.length) {
    const rawLine = lines[idx];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      idx++;
      continue;
    }

    // Headings (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      const headingClass =
        level === 1
          ? 'text-base font-bold text-slate-900 mt-1.5 mb-1'
          : level === 2
          ? 'text-[15px] font-bold text-slate-900 mt-1.5 mb-1'
          : 'text-[14.5px] font-semibold text-slate-800 mt-1 mb-0.5';
      blocks.push(
        <div key={`h-${idx}`} dir="auto" className={headingClass}>
          {renderInline(content, `h-${idx}`, cleanArticlesMode)}
        </div>
      );
      idx++;
      continue;
    }

    // Plain-text subheading lines ending with ":" or "؟" (used in clean article texts)
    if (
      cleanArticlesMode &&
      trimmed.length <= 110 &&
      /[:؟?]$/.test(trimmed) &&
      !/^(\*|-|•|\d+\.)\s+/.test(trimmed) &&
      !trimmed.includes('http')
    ) {
      blocks.push(
        <h4 key={`sh-${idx}`} dir="auto" className="text-[15px] font-bold text-slate-900 pt-2">
          {renderInline(trimmed, `sh-${idx}`, true)}
        </h4>
      );
      idx++;
      continue;
    }

    // Unordered list (*, -, •)
    if (/^(\*|-|•)\s+/.test(trimmed)) {
      const items: string[] = [];
      const startIdx = idx;
      while (idx < lines.length) {
        const current = lines[idx].trim();
        const m = current.match(/^(\*|-|•)\s+(.+)$/);
        if (!m) break;
        items.push(m[2]);
        idx++;
      }
      blocks.push(
        <ul
          key={`ul-${startIdx}`}
          dir="auto"
          className="list-disc ps-5 space-y-1.5 text-[15px] leading-relaxed text-slate-800"
        >
          {items.map((item, itemIdx) => (
            <li key={`uli-${startIdx}-${itemIdx}`}>
              {renderListItemWithLeadIn(item, `uli-${startIdx}-${itemIdx}`, cleanArticlesMode)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (1. , 2. )
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      const startIdx = idx;
      while (idx < lines.length) {
        const current = lines[idx].trim();
        const m = current.match(/^\d+\.\s+(.+)$/);
        if (!m) break;
        items.push(m[1]);
        idx++;
      }
      blocks.push(
        <ol
          key={`ol-${startIdx}`}
          dir="auto"
          className="list-decimal ps-5 space-y-1.5 text-[15px] leading-relaxed text-slate-800"
        >
          {items.map((item, itemIdx) => (
            <li key={`oli-${startIdx}-${itemIdx}`}>
              {renderListItemWithLeadIn(item, `oli-${startIdx}-${itemIdx}`, cleanArticlesMode)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Regular paragraph (consume consecutive non-special lines)
    const paraLines: string[] = [];
    const startIdx = idx;
    while (idx < lines.length) {
      const current = lines[idx].trim();
      if (
        !current ||
        /^(#{1,3})\s+/.test(current) ||
        /^(\*|-|•)\s+/.test(current) ||
        /^\d+\.\s+/.test(current) ||
        (cleanArticlesMode &&
          current.length <= 110 &&
          /[:؟?]$/.test(current) &&
          !current.includes('http'))
      ) {
        break;
      }
      paraLines.push(current);
      idx++;
    }

    blocks.push(
      <p key={`p-${startIdx}`} dir="auto" className="text-[15px] leading-relaxed text-slate-800">
        {paraLines.map((pLine, pIdx) => (
          <React.Fragment key={`pl-${startIdx}-${pIdx}`}>
            {pIdx > 0 && <br />}
            {renderInline(pLine, `pl-${startIdx}-${pIdx}`, cleanArticlesMode)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className="space-y-2">{blocks}</div>;
}
