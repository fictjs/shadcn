import { designFields, namedPresets } from "./create-design"

export function CreatePresetControls() {
  return (
    <section class="create-design" aria-label="Design presets">
      <label class="create-preset-label">
        <span>Preset</span>
        <select data-create-preset aria-label="Preset">
          <option value="">Classic</option>
          {namedPresets.map(preset => (
            <option key={preset.name} value={preset.name}>{preset.title} · {preset.description}</option>
          ))}
          <option value="custom" disabled>Custom</option>
        </select>
      </label>
      <div data-design-editor hidden>
        {designFields.map(field => (
          <label key={field.key} class="create-design-field">
            <span>{field.label}</span>
            <select aria-label={field.label} data-design-key={field.key}>
              {field.options.map(option => (
                <option key={option.value} value={option.value}>{option.title}</option>
              ))}
            </select>
          </label>
        ))}
        <div class="create-design-flags">
          <label><input type="checkbox" data-design-flag="rtl" />Right to left</label>
          <label><input type="checkbox" data-design-flag="pointer" />Pointer cursor</label>
        </div>
        <div class="create-design-code">
          <span>Preset code</span>
          <output aria-label="Preset code" />
        </div>
      </div>
    </section>
  )
}
