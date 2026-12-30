import { designFields, namedPresets } from "./create-design"

export function CreatePresetControls() {
  return (
    <section class="create-design" aria-label="Design presets">
      <div class="create-preset-heading">
        <label for="create-preset">Preset</label>
        <button type="button" data-open-preset aria-keyshortcuts="O">Open preset</button>
      </div>
      <div class="create-preset-label">
        <select id="create-preset" data-create-preset aria-label="Preset">
          <option value="">Classic</option>
          {namedPresets.map(preset => (
            <option key={preset.name} value={preset.name}>{preset.title} · {preset.description}</option>
          ))}
          <option value="custom" disabled>Custom</option>
        </select>
      </div>
      <div class="create-design-actions">
        <button class="button button-ghost" type="button" data-design-undo aria-keyshortcuts="Control+Z Meta+Z" disabled>Undo</button>
        <button class="button button-ghost" type="button" data-design-redo aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z Control+Y" disabled>Redo</button>
      </div>
      <dialog class="create-open-preset" aria-labelledby="open-preset-title">
        <form>
          <h3 id="open-preset-title">Open preset</h3>
          <label for="preset-input">Preset name, code or link</label>
          <input id="preset-input" name="preset" placeholder="mira or --preset b0" autoComplete="off" required />
          <p role="alert" hidden>Enter a valid preset name, code or Create link.</p>
          <div>
            <button class="button button-ghost" type="button" data-cancel-preset>Cancel</button>
            <button class="button" type="submit">Apply preset</button>
          </div>
        </form>
      </dialog>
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
          <button type="button" data-copy-preset aria-label="Copy preset code">
            <span class="copy-icon-idle">Copy</span>
            <span class="copy-icon-done">Copied</span>
          </button>
        </div>
      </div>
    </section>
  )
}
