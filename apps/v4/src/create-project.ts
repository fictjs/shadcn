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
  const language = fields.querySelector<HTMLSelectElement>("[data-project-language]")!
  const colors = fields.querySelector<HTMLSelectElement>("[data-project-colors]")!
  const error = fields.querySelector<HTMLElement>("#project-name-error")!
  const copy = root.querySelector<HTMLButtonElement>("[data-create-copy]")!
  const project = params.get("project") ?? ""
  let enabled = isProjectName(project)
  if (enabled) input.value = project
  layout.value = enabled && params.get("monorepo") === "true" ? "monorepo" : "single"

  language.value = enabled && params.get("tsx") === "false" ? "jsx" : "tsx"
  colors.value = enabled && params.get("cssVariables") === "false" ? "inline" : "variables"

  targets.forEach(button => button.addEventListener("click", () => {
    enabled = button.dataset.createTarget === "new"
    change()
  }))
  input.addEventListener("input", change)
  layout.addEventListener("change", change)
  language.addEventListener("change", change)
  colors.addEventListener("change", change)
  template.addEventListener("change", () => {
    if (isProjectTemplate(template.value)) state.template = template.value
    change()
  })

  const settings = () => enabled
    ? {
      project: input.value, template: state.template, monorepo: layout.value === "monorepo",
      tsx: language.value === "tsx", cssVariables: colors.value === "variables",
    }
    : undefined
  return {
    settings,
    reset() {
      enabled = false
      input.value = "my-app"
      layout.value = "single"
      language.value = "tsx"
      colors.value = "variables"
    },
    write(params: URLSearchParams) {
      const project = isProjectName(input.value) && settings()
      for (const key of ["project", "monorepo", "tsx", "cssVariables"]) params.delete(key)
      if (!project) return
      params.set("project", project.project)
      if (project.monorepo) params.set("monorepo", "true")
      if (!project.tsx) params.set("tsx", "false")
      if (!project.cssVariables) params.set("cssVariables", "false")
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
