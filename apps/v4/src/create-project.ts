import { isProjectName, isProjectTemplate } from "../../../src/core/starter"
import { buildCreateInstallCommand, createDefaults, type CreateCatalogItem } from "./create-catalog"
import type { CreateDesign } from "./create-design"

export function wireProjectControls(
  root: HTMLElement, params: URLSearchParams, state: typeof createDefaults,
  change: () => void,
) {
  const fields = root.querySelector<HTMLElement>(".create-project-fields")!
  const heading = root.querySelector<HTMLElement>(".create-command-copy h3")!
  const targets = root.querySelectorAll<HTMLButtonElement>("[data-create-target]")
  const input = fields.querySelector<HTMLInputElement>("[data-project-name]")!
  const template = fields.querySelector<HTMLSelectElement>("[data-project-template]")!
  const layout = fields.querySelector<HTMLSelectElement>("[data-project-layout]")!
  const error = fields.querySelector<HTMLElement>("#project-name-error")!
  const copy = root.querySelector<HTMLButtonElement>("[data-create-copy]")!
  const project = params.get("project") ?? ""
  let enabled = isProjectName(project)
  if (enabled) input.value = project
  layout.value = enabled && params.get("monorepo") === "true" ? "monorepo" : "single"

  targets.forEach(button => button.addEventListener("click", () => {
    enabled = button.dataset.createTarget === "new"
    change()
  }))
  input.addEventListener("input", change)
  layout.addEventListener("change", change)
  template.addEventListener("change", () => {
    if (isProjectTemplate(template.value)) state.template = template.value
    change()
  })

  const settings = () => enabled
    ? { project: input.value, template: state.template, monorepo: layout.value === "monorepo" }
    : undefined
  return {
    settings,
    reset() {
      enabled = false
      input.value = "my-app"
      layout.value = "single"
    },
    write(params: URLSearchParams) {
      if (enabled && isProjectName(input.value)) params.set("project", input.value)
      else params.delete("project")
      if (enabled && isProjectName(input.value) && layout.value === "monorepo") params.set("monorepo", "true")
      else params.delete("monorepo")
    },
    render(item: CreateCatalogItem, design: CreateDesign) {
      heading.textContent = enabled ? "Create a Fict app" : "Install in your Fict project"
      fields.hidden = !enabled
      targets.forEach(button => {
        button.setAttribute("aria-pressed", String((button.dataset.createTarget === "new") === enabled))
      })
      template.value = state.template
      const invalid = enabled && !isProjectName(input.value)
      input.setAttribute("aria-invalid", String(invalid))
      error.hidden = !invalid
      copy.disabled = invalid
      copy.dataset.copied = "false"
      const guide = root.querySelector<HTMLButtonElement>('[data-download-preset="md"]')
      if (guide) guide.disabled = invalid
      const project = settings()
      return buildCreateInstallCommand(item, state.theme, state.font, design,
        project && { ...project, name: project.project })
    },
  }
}
