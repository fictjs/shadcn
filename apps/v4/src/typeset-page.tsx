import { defaultTypeset, designKeys, specimens, typesetOptions, type DesignKey } from "../../../packages/typeset/src"
import { withSiteBasePath } from "./site-path"
import "./typeset.css"

const labels: Record<DesignKey, string> = {
  body: "Body", heading: "Headings", mono: "Code", scale: "Size",
  leading: "Line height", flow: "Flow", measure: "Measure",
}

function Stroke(props: { d: string; lock?: string }) {
  return (
    <svg data-lock={props.lock} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="16" height="16">
      <path d={props.d} />
    </svg>
  )
}

function Picker(props: { field: DesignKey }) {
  const field = props.field
  return (
    <div class="rhythm-picker">
      <label for={"rhythm-" + field}>{labels[field]}</label>
      <select id={"rhythm-" + field} data-rhythm-field={field}>
        {typesetOptions[field].map(option => (
          <option key={option.value} value={option.value} selected={defaultTypeset[field] === option.value}>{option.label}</option>
        ))}
      </select>
      <button class="button button-ghost" type="button" aria-label={"Lock " + labels[field]} title={"Lock " + labels[field]} aria-pressed="false" data-rhythm-lock={field}>
        <Stroke lock="on" d="M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2" />
        <Stroke lock="off" d="M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0 M12 15v2" />
      </button>
    </div>
  )
}

function CodePanel() {
  return (
    <dialog class="rhythm-code" aria-labelledby="rhythm-code-title">
      <div class="rhythm-code-head">
        <h2 id="rhythm-code-title">Use this typeset</h2>
        <form method="dialog"><button class="button button-ghost" type="submit" aria-label="Close"><Stroke d="m6 6 12 12M6 18 18 6" /></button></form>
      </div>
      <p>Save <a href={withSiteBasePath("/typeset.css")} download="typeset.css">typeset.css</a> next to your global stylesheet or copy its contents.</p>
      <button type="button" class="button button-outline" data-rhythm-copy="base">Copy typeset.css</button>
      {[
        ["install", "Install the fonts"],
        ["css", "Add to your global CSS after Tailwind"],
        ["tsx", "Wrap an article"],
        ["markdown", "Use the Fict Markdown component"],
      ].map(([id, label]) => (
        <section key={id}>
          <div class="rhythm-code-row">
            <h3>{label}</h3>
            <button type="button" class="button button-ghost" data-rhythm-copy={id} aria-label={"Copy " + id}>Copy</button>
          </div>
          <pre><code data-rhythm-code={id}></code></pre>
        </section>
      ))}
      <p>Apply <code>data-not-typeset</code> to embedded controls to keep their own typography. <a href={withSiteBasePath("/docs/typeset")}>Read the Typeset guide</a>.</p>
    </dialog>
  )
}

export function TypesetPage() {
  return (
    <section class="rhythm" aria-label="Typeset designer">
      <header class="rhythm-toolbar">
        <h1>Typeset</h1>
        <select aria-label="Preview content" data-rhythm-field="item">
          {specimens.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <div class="rhythm-history">
          <button type="button" class="button button-ghost" data-rhythm-undo title="Undo" aria-label="Undo" aria-keyshortcuts="Control+Z Meta+Z" disabled>
            <Stroke d="m8 4-5 5 5 5M3 9h12a6 6 0 0 1 0 12h-3" />
          </button>
          <button type="button" class="button button-ghost" data-rhythm-redo title="Redo" aria-label="Redo" aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z Control+Y" disabled>
            <Stroke d="m16 4 5 5-5 5m5-5H9a6 6 0 0 0 0 12h3" />
          </button>
        </div>
        <div class="rhythm-actions">
          <button type="button" class="button button-ghost" data-rhythm-share>Copy link</button>
          <button type="button" class="button" data-rhythm-open>Get code</button>
        </div>
      </header>
      <div class="rhythm-layout">
        <aside class="rhythm-settings" aria-label="Typeset settings">
          <div class="rhythm-tools">
            <button type="button" class="button button-outline" data-rhythm-shuffle aria-keyshortcuts="R">
              <Stroke d="M3 6h3c5 0 6 12 11 12h4m-3-3 3 3-3 3M3 18h3c2 0 3-1 4-3m4-6c1-2 2-3 4-3h3m-3-3 3 3-3 3" />
              Shuffle
            </button>
            <button type="button" class="button button-ghost" data-rhythm-reset>Reset</button>
            <button type="button" class="button button-ghost" data-rhythm-toggle aria-controls="rhythm-fields" aria-expanded="false">Customize</button>
          </div>
          <div id="rhythm-fields">
            <fieldset><legend>Fonts</legend>{designKeys.slice(0, 3).map(field => <Picker key={field} field={field} />)}</fieldset>
            <fieldset><legend>Rhythm</legend>{designKeys.slice(3).map(field => <Picker key={field} field={field} />)}</fieldset>
          </div>
        </aside>
        <iframe title="Typeset preview" src={withSiteBasePath("/preview/typeset.html")}></iframe>
      </div>
      <CodePanel />
      <span role="status" class="sr-only" data-rhythm-status></span>
    </section>
  )
}
