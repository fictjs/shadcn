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
        <button class="button" type="button" data-design-shuffle aria-keyshortcuts="R">Shuffle</button>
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
          <div key={field.key} class="create-design-field">
            <label for={`create-${field.key}`}>{field.label}</label>
            <select id={`create-${field.key}`} aria-label={field.label} data-design-key={field.key}>
              {field.options.map(option => (
                <option key={option.value} value={option.value}>{option.title}</option>
              ))}
            </select>
            <button type="button" data-design-lock={field.key} aria-label={`Lock ${field.label}`} aria-pressed="false" title="Keep this setting when shuffling">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <rect x="4" y="10" width="16" height="12" rx="2" />
                <path d="M7 10V7a5 5 0 0 1 10 0" />
                <path d="M17 6v4 M12 15v2" />
              </svg>
            </button>
          </div>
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
        <div class="create-design-download">
          <label for="preset-scope">Export</label>
          <select id="preset-scope" data-preset-scope>
            <option value="all">Full preset</option>
            <option value="theme">Theme only</option>
            <option value="font">Fonts only</option>
            <option value="theme,font">Theme and fonts</option>
          </select>
          <button type="button" class="button button-outline" data-download-preset="json">Registry JSON</button>
          <button type="button" class="button button-outline" data-download-preset="md">Setup guide</button>
          <p role="alert" hidden>Download failed. Check your connection and try again.</p>
        </div>
      </div>
    </section>
  )
}
