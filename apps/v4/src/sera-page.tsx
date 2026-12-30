import { withSiteBasePath } from "./site-path"
import "./sera.css"

const preset = "b4xFeBLg4O"
const design = "?preset=" + preset + "&kind=block&item=sera-01"

export function SeraPage() {
  return (
    <section class="sera-page">
      <div class="container sera-intro">
        <h1>Introducing Sera</h1>
        <p>Playfair Display headings, underlined controls and a warm taupe palette.
          Try the style in an editorial workspace, from audience reports to the cover of a new article.</p>
        <div class="cta-row">
          <a class="button" href={withSiteBasePath("/create" + design)}>Open in Create <span aria-hidden="true">→</span></a>
          <a class="button button-ghost" href={withSiteBasePath("/blocks/dashboard#sera-01")}>View block source</a>
        </div>
      </div>
      <div class="section-soft sera-stage">
        <div class="container">
          <iframe
            class="sera-frame"
            title="Sera editorial workspace"
            src={withSiteBasePath("/preview/index.html?item=sera-01&layout=block&preset=" + preset)}
            data-registry-item="sera-01"
            data-fit-content="true"
          />
        </div>
      </div>
    </section>
  )
}
