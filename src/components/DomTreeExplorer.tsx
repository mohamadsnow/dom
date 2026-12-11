import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

// Turns an HTML string into a tree we can show.
// DOMParser only READS the HTML: it does NOT run any <script> (safe).
interface TNode {
  path: string;
  kind: "root" | "element" | "text";
  label: string;
  children: TNode[];
  parent: TNode | null;
}

function toTree(source: Document | Element, parent: TNode | null, path: string, kind: TNode["kind"]): TNode {
  const label =
    kind === "root" ? "#document" : kind === "text" ? "#text" : (source as Element).tagName.toLowerCase();
  const node: TNode = { path, kind, label, children: [], parent };
  const childNodes = Array.from(source.childNodes);
  childNodes.forEach((child, i) => {
    if (child.nodeType === Node.ELEMENT_NODE) {
      node.children.push(toTree(child as Element, node, `${path}.${i}`, "element"));
    } else if (child.nodeType === Node.TEXT_NODE && child.textContent?.trim()) {
      node.children.push({ path: `${path}.${i}`, kind: "text", label: `"${child.textContent.trim().slice(0, 30)}"`, children: [], parent: node });
    }
  });
  return node;
}

const DEFAULT_HTML = `<!DOCTYPE html>
<html>
  <head>
    <title>My Page</title>
  </head>
  <body>
    <h1 id="title">Hello DOM</h1>
    <div class="card">
      <p>First paragraph</p>
      <p>Second paragraph</p>
    </div>
  </body>
</html>`;

export default function DomTreeExplorer() {
  const [html, setHtml] = useState(DEFAULT_HTML);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["0", "0.1"]));
  const [selected, setSelected] = useState<TNode | null>(null);

  const root = useMemo(() => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return toTree(doc, null, "0", "root");
  }, [html]);

  function toggle(path: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  function renderNode(node: TNode, depth: number) {
    const isOpen = expanded.has(node.path);
    const hasKids = node.children.length > 0;
    const isSelected = selected?.path === node.path;
    const typeColor = node.kind === "text" ? "text-[#8A93A8]" : node.kind === "root" ? "text-purple" : "text-cyan";

    return (
      <div key={node.path} style={{ marginLeft: depth === 0 ? 0 : 18 }}>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={isOpen ? "Collapse" : "Expand"}
            disabled={!hasKids}
            onClick={() => toggle(node.path)}
            className="h-6 w-6 shrink-0 text-[#8A93A8] disabled:opacity-20"
          >
            {hasKids && (isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />)}
          </button>
          <button
            type="button"
            onClick={() => setSelected(node)}
            className={`rounded-md px-2 py-1 font-mono text-sm transition ${typeColor} ${
              isSelected ? "bg-cyan/10 shadow-neonCyan ring-1 ring-cyan" : "hover:bg-white/5"
            }`}
          >
            {node.kind === "element" ? `<${node.label}>` : node.label}
          </button>
        </div>
        {isOpen && node.children.map((c) => renderNode(c, depth + 1))}
      </div>
    );
  }

  const siblings = selected?.parent?.children.filter((c) => c !== selected) ?? [];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3">
        <label htmlFor="html-input" className="label-muted">اكتب HTML (أو بدل الكود وشوف الشجرة تبدل)</label>
        <textarea
          id="html-input"
          className="code-area min-h-[18rem]"
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          spellCheck={false}
        />
        <div className="glass p-4 text-sm text-[#8A93A8]">
          <b className="text-cyan">Legend:</b> <span className="text-purple">#document</span> = root ·{" "}
          <span className="text-cyan">&lt;element&gt;</span> = عنصر ·{" "}
          <span>"text"</span> = نص (node أيضا)
        </div>
      </div>

      <div className="space-y-4">
        <div className="glass glow-border max-h-[26rem] overflow-auto p-5">
          {renderNode(root, 0)}
        </div>

        <div className="glass p-5" aria-live="polite">
          {selected ? (
            <ul className="space-y-2 text-sm">
              <li><b className="text-cyan">Selected:</b> {selected.label} ({selected.kind})</li>
              <li><b>Parent:</b> {selected.parent ? selected.parent.label : "ما عندوش (root)"}</li>
              <li><b>Children:</b> {selected.children.length ? selected.children.map((c) => c.label).join(", ") : "ما عندوش"}</li>
              <li><b>Siblings:</b> {siblings.length ? siblings.map((s) => s.label).join(", ") : "ما عندوش"}</li>
            </ul>
          ) : (
            <p className="text-[#8A93A8]">كليك على أي node باش تشوف parent وchildren وsiblings.</p>
          )}
        </div>
      </div>
    </div>
  );
}
