import { useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { PageShell } from "../components/ui";

const DEFAULT_HTML = `<h1 id="title">Hello DOM</h1>
<p class="text">Click the button to change me.</p>
<button id="btn">Change</button>
<div id="box"></div>`;

const DEFAULT_CSS = `body { font-family: sans-serif; background: #080B16; color: #E8ECF6; padding: 20px; }
h1 { color: #08D9F5; }
.highlight { color: #8B5CF6; font-weight: bold; }`;

const DEFAULT_JS = `const title = document.querySelector("#title");
const btn = document.getElementById("btn");

btn.addEventListener("click", () => {
  title.textContent = "You clicked!";
  title.classList.toggle("highlight");
});`;

// Beginner examples for each method in the course. "Load" puts one into the JS editor.
const EXAMPLES: Record<string, string> = {
  getElementById: `const title = document.getElementById("title");\ntitle.textContent = "Changed with getElementById";`,
  querySelector: `const p = document.querySelector(".text");\np.style.color = "#08D9F5";`,
  querySelectorAll: `const all = document.querySelectorAll("p, h1");\nall.forEach((el) => (el.style.border = "1px solid #8B5CF6"));`,
  textContent: `document.querySelector("#title").textContent = "Safe text: <b>not bold</b>";`,
  innerHTML: `document.querySelector("#box").innerHTML = "<b>Bold from innerHTML</b>";`,
  classList: `document.querySelector("#title").classList.toggle("highlight");`,
  createElement: `const li = document.createElement("p");\nli.textContent = "I was created by JS!";\ndocument.body.appendChild(li);`,
  appendChild: `const box = document.querySelector("#box");\nconst span = document.createElement("span");\nspan.textContent = " added ";\nbox.appendChild(span);`,
  remove: `document.querySelector(".text").remove();`,
  addEventListener: `document.getElementById("btn").addEventListener("click", () => {\n  document.getElementById("box").textContent = "Button clicked!";\n});`,
};

// Builds the page that runs inside the sandboxed iframe.
function buildSrcDoc(html: string, css: string, js: string) {
  return `<!DOCTYPE html><html><head><style>${css}</style></head><body>${html}<script>${js.replace(/<\/script>/gi, "<\\/script>")}<\/script></body></html>`;
}

export default function Playground() {
  const [html, setHtml] = useState(DEFAULT_HTML);
  const [css, setCss] = useState(DEFAULT_CSS);
  const [js, setJs] = useState(DEFAULT_JS);
  const [srcDoc, setSrcDoc] = useState(() => buildSrcDoc(DEFAULT_HTML, DEFAULT_CSS, DEFAULT_JS));
  const [example, setExample] = useState("");

  function run() {
    setSrcDoc(buildSrcDoc(html, css, js));
  }

  function reset() {
    setHtml(DEFAULT_HTML);
    setCss(DEFAULT_CSS);
    setJs(DEFAULT_JS);
    setSrcDoc(buildSrcDoc(DEFAULT_HTML, DEFAULT_CSS, DEFAULT_JS));
  }

  function loadExample(key: string) {
    setExample(key);
    if (!key) return;
    setJs(EXAMPLES[key]);
  }

  return (
    <PageShell eyebrow="Practice" title="Code Playground">
      <p className="mb-6 max-w-3xl text-[#8A93A8]">
        اكتب HTML وCSS وJavaScript، وكليك Run. الكود كيتنفذ فـ <b>iframe sandbox</b>، يعني معزول عن الموقع ديالنا.
      </p>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button className="btn" onClick={run}><Play className="h-4 w-4" /> Run</button>
        <button className="btn btn-ghost" onClick={reset}><RotateCcw className="h-4 w-4" /> Reset</button>
        <label htmlFor="example" className="label-muted ml-2">Try an example:</label>
        <select id="example" className="input !w-auto" value={example} onChange={(e) => loadExample(e.target.value)}>
          <option value="">— choose —</option>
          {Object.keys(EXAMPLES).map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label htmlFor="html" className="mb-2 block text-sm font-bold text-cyan">HTML</label>
            <textarea id="html" className="code-area" value={html} onChange={(e) => setHtml(e.target.value)} spellCheck={false} />
          </div>
          <div>
            <label htmlFor="css" className="mb-2 block text-sm font-bold text-cyan">CSS</label>
            <textarea id="css" className="code-area" value={css} onChange={(e) => setCss(e.target.value)} spellCheck={false} />
          </div>
          <div>
            <label htmlFor="js" className="mb-2 block text-sm font-bold text-cyan">JavaScript</label>
            <textarea id="js" className="code-area min-h-[12rem]" value={js} onChange={(e) => setJs(e.target.value)} spellCheck={false} />
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-bold text-purple">Live result</p>
          <iframe
            title="Live preview"
            sandbox="allow-scripts"
            srcDoc={srcDoc}
            className="h-[34rem] w-full rounded-2xl border border-purple/40 bg-midnight shadow-neonPurple"
          />
          <p className="mt-2 text-xs text-[#8A93A8]">ملاحظة: الـ iframe ما عندوش access لـ cookies ولا localStorage ديال الموقع.</p>
        </div>
      </div>
    </PageShell>
  );
}
