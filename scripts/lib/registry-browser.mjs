import { checkMenuFocus } from './menu-focus-browser.mjs'
import { checkMenuBranches } from './menu-branches-browser.mjs'
import { checkModalSlots } from './modal-slots-browser.mjs'
import { checkEmptyStates } from './empty-states-browser.mjs'
import { checkTableColumns } from './table-columns-browser.mjs'
import { checkTableSelection } from './table-selection-browser.mjs'
import { checkTableDrag } from './table-drag-browser.mjs'
import { checkMenuChoices } from './menu-choices-browser.mjs'
import { checkExpandedPanels } from './expanded-panels-browser.mjs'
import { checkKeyedTabs } from './keyed-tabs-browser.mjs'
import { checkButtonPress } from './button-press-browser.mjs'
import { checkBooleanSelection } from './boolean-selection-browser.mjs'
import { checkRadioSelection } from './radio-selection-browser.mjs'
import { checkSliderValues } from './slider-values-browser.mjs'
import { checkSelectKeys } from './select-keys-browser.mjs'
import { checkSelectCollections } from './select-collections-browser.mjs'
import { checkComboboxKeys } from './combobox-keys-browser.mjs'
import { checkComboboxChips } from './combobox-chips-browser.mjs'
import { checkLogicalPlacement } from './logical-placement-browser.mjs'
import { checkMenuPlacement } from './menu-placement-browser.mjs'
import { checkOverlayPlacement } from './overlay-placement-browser.mjs'
import { checkPopoverBranches } from './popover-branches-browser.mjs'
import { checkDialogBranches } from './dialog-branches-browser.mjs'
import { checkDialogOptions } from './dialog-options-browser.mjs'
import { checkOverlayDirection } from './overlay-direction-browser.mjs'
import { checkTriggerDialog } from './trigger-dialog-browser.mjs'
import { checkTriggerPanels } from './trigger-panels-browser.mjs'
import { checkCalendarSelection } from './calendar-selection-browser.mjs'
import { checkCalendarUnavailable } from './calendar-unavailable-browser.mjs'
import { checkCalendarLayout } from './calendar-layout-browser.mjs'
import { checkCalendarCells } from './calendar-cells-browser.mjs'
import { checkCalendarFocus } from './calendar-focus-browser.mjs'
import { checkCalendarLocale } from './calendar-locale-browser.mjs'
import { checkCrossOffset } from './cross-offset-browser.mjs'
import { checkRenderSidebar } from './render-sidebar-browser.mjs'
import { checkRenderNavigation } from './render-navigation-browser.mjs'
import { checkRenderOverlays } from './render-overlays-browser.mjs'
import { checkRenderCallbacks } from './render-callbacks-browser.mjs'
import { checkRenderTargets } from './render-targets-browser.mjs'
import { checkHoverDelay } from './hover-delay-browser.mjs'
import { checkGroupSelection } from './group-selection-browser.mjs'
import { checkControlSlots } from './control-slots-browser.mjs'
import { checkHighlightHook } from './highlight-hook-browser.mjs'
import { checkChatHooks } from './chat-hooks-browser.mjs'
import { checkFormHooks } from './form-hooks-browser.mjs'
import { checkToastHook } from './toast-hook-browser.mjs'
import { checkCollectionHooks } from './collection-hooks-browser.mjs'
import { checkHelperDemos } from './helper-demos-browser.mjs'
import { checkMountedGallery } from './gallery-check.mjs'
import { checkGallerySelect } from './gallery-select-browser.mjs'
import { checkSelectObjects } from './select-objects-browser.mjs'
import { checkSelectMultiple } from './select-multiple-browser.mjs'
import { checkGallerySides } from './gallery-sides-browser.mjs'
import { checkLogicalSides } from './logical-sides-browser.mjs'
import { checkGalleryDrawer } from './gallery-drawer-browser.mjs'
import { checkGalleryChart } from './gallery-chart-browser.mjs'
import { checkGalleryCode } from './gallery-code-browser.mjs'
import { checkGalleryTrace } from './gallery-trace-browser.mjs'
import { checkGalleryChat } from './gallery-chat-browser.mjs'
import { checkMessageParts } from './message-parts-browser.mjs'
import { checkGalleryQuestionnaire } from './gallery-questionnaire-browser.mjs'
import { checkGalleryConversation } from './gallery-conversation-browser.mjs'
import { checkPaginationLabels } from './pagination-labels-browser.mjs'
import { checkGalleryItems } from './gallery-items-browser.mjs'
import { checkSheetExamples } from './sheet-examples-browser.mjs'
import { checkGalleryOverlays } from './gallery-overlays-browser.mjs'
import { checkGalleryPanels } from './gallery-panels-browser.mjs'
import { checkComboboxGallery } from './combobox-gallery-browser.mjs'
import { checkSelectIcons } from './select-icons-browser.mjs'
import { checkGalleryInputs } from './gallery-inputs-browser.mjs'
import { checkGalleryToast } from './gallery-toast-browser.mjs'
import { checkGalleryTooltips } from './gallery-tooltips-browser.mjs'
import { checkGalleryControls } from './gallery-controls-browser.mjs'
import { checkGalleryMenus } from './gallery-menus-browser.mjs'
import { checkGalleryLayout } from './gallery-layout-browser.mjs'
import { checkNavigationViewport } from './navigation-viewport-browser.mjs'
import { checkBreadcrumbSlots } from './breadcrumb-slots-browser.mjs'
import { checkGalleryButtons } from './gallery-buttons-browser.mjs'
import { checkIcons } from './icons-browser.mjs'
import { checkSidebarGallery } from './sidebar-gallery-browser.mjs'
import { checkSidebarRtl } from './sidebar-rtl-browser.mjs'
import { checkSidebarAsync } from './sidebar-async-browser.mjs'
import { checkSidebarMenus } from './sidebar-menus-browser.mjs'
import { checkSidebarGroups } from './sidebar-groups-browser.mjs'
import { checkSidebarControls } from './sidebar-controls-browser.mjs'
import { checkThemes } from './themes-browser.mjs'
import { checkChat } from './chat-browser.mjs'
import { checkSuggestion } from './suggestion-browser.mjs'
import { checkPromptInput } from './prompt-input-browser.mjs'
import { checkModelSelector } from './model-selector-browser.mjs'
import { checkItemExamples } from './item-examples-browser.mjs'
import { checkCommandExamples } from './command-examples-browser.mjs'
import { checkPaymentTable } from './payment-table-browser.mjs'
import { checkFileTree } from './file-tree-browser.mjs'
import { checkContext } from './context-browser.mjs'
import { checkSubagent } from './subagent-browser.mjs'
import { checkTestResults } from './test-results-browser.mjs'
import { checkStackTrace } from './stack-trace-browser.mjs'
import { checkTerminal } from './terminal-browser.mjs'
import { checkTool } from './tool-browser.mjs'
import { checkConfirmation } from './confirmation-browser.mjs'
import { checkCheckpoint } from './checkpoint-browser.mjs'
import { checkChainOfThought } from './chain-of-thought-browser.mjs'
import { checkReasoning } from './reasoning-browser.mjs'
import { checkCitations } from './citations-browser.mjs'
import { checkQueue } from './queue-browser.mjs'
import { checkTask } from './task-browser.mjs'
import { checkPlan } from './plan-browser.mjs'
import { checkChatHelpers } from './chat-helpers-browser.mjs'
import { checkTraceChat } from './trace-chat-browser.mjs'
import { checkTraceSamples } from './trace-samples-browser.mjs'
import { checkQuestionnaireSamples } from './questionnaire-samples-browser.mjs'
import { checkQuestionnaireReset } from './questionnaire-reset-browser.mjs'
import { checkScrollSamples } from './scroll-samples-browser.mjs'
import { checkTurnAnchors } from './turn-anchors-browser.mjs'
import { checkMessageSamples } from './message-samples-browser.mjs'
import { checkMarkerSamples } from './marker-samples-browser.mjs'
import { checkBubbleSamples } from './bubble-samples-browser.mjs'
import { checkAttachmentSamples } from './attachment-samples-browser.mjs'
import { checkCodeSamples } from './code-samples-browser.mjs'
import { checkMarkdown } from './markdown-browser.mjs'
import { checkMarkdownTypeset } from './markdown-typeset-browser.mjs'
import { checkLegacyForms } from './legacy-forms-browser.mjs'
import { checkFormActions } from './form-actions-browser.mjs'
import { checkFormController } from './form-controller-browser.mjs'
import { checkSchemaForms } from './schema-forms-browser.mjs'
import { checkFormHook } from './form-hook-browser.mjs'
import { checkProjectForm } from './project-form-browser.mjs'
import { checkMenuDialog } from './menu-dialog-browser.mjs'
import { checkSubmenus } from './submenus-browser.mjs'
import { checkComboboxSurfaces } from './combobox-surfaces-browser.mjs'
import { checkResponsivePath } from './responsive-path-browser.mjs'
import { checkUploadList } from './upload-list-browser.mjs'
import { checkToastExamples } from './toast-examples-browser.mjs'
import { checkInputGroupControls } from './input-group-controls-browser.mjs'
import { checkAutocomplete } from './autocomplete-browser.mjs'
import { checkPickerPresets } from './picker-presets-browser.mjs'
import { checkCalendarMultiple } from './calendar-multiple-browser.mjs'
import { checkMenuIndicators } from './menu-indicators-browser.mjs'
import { checkMenuVariants } from './menu-variants-browser.mjs'
import { checkCard } from './card-browser.mjs'
import { checkScrollArea } from './scroll-area-browser.mjs'
import { checkDrawer } from './drawer-browser.mjs'
import { checkResizable } from './resizable-browser.mjs'
import { checkCommand } from './command-browser.mjs'
import { checkUtilities } from './utilities-browser.mjs'
import { checkConversations } from './conversations-browser.mjs'
import { checkBusiness } from './business-browser.mjs'
import { checkQrCode } from './qr-code-browser.mjs'
import { checkShowcase } from './showcase-browser.mjs'
import { checkInputGroup } from './input-group-browser.mjs'
import { checkDashboard } from './dashboard-browser.mjs'
import { checkSortable } from './sortable-browser.mjs'
import { checkTableHook } from './table-hook-browser.mjs'
import { checkRtlGallery } from './rtl-gallery-browser.mjs'
import { checkAuthentication } from './authentication-browser.mjs'
import { checkPlayground } from './playground-browser.mjs'
import { checkConfirmDelete } from './confirm-delete-browser.mjs'
import { checkTaskTable } from './task-table-browser.mjs'
import { checkTaskApp } from './task-app-browser.mjs'
import { checkSidebarLayouts } from './sidebar-layouts-browser.mjs'
import { checkSidebarPanels } from './sidebar-panels-browser.mjs'
import { checkSidebarBlocks } from './sidebar-blocks-browser.mjs'
import { checkOtpBlocks } from './otp-blocks-browser.mjs'
import { checkAuthBlocks } from './auth-blocks-browser.mjs'
import { checkLegacyToast } from './legacy-toast-browser.mjs'
import { checkToast } from './toast-browser.mjs'
import { checkSidebar } from './sidebar-browser.mjs'
import { checkCalendarBlocks } from './calendar-blocks-browser.mjs'
import { checkDateInput } from './date-input-browser.mjs'
import { checkDatePicker } from './date-picker-browser.mjs'
import { checkTimePicker } from './time-picker-browser.mjs'
import { checkCalendar } from './calendar-browser.mjs'
import { checkChartBlocks } from './chart-blocks-browser.mjs'
import { checkAvatar } from './avatar-browser.mjs'
import { checkChart } from './chart-browser.mjs'
import { checkCharts } from './charts-browser.mjs'
import { checkCarousel } from './carousel-browser.mjs'
import { checkCombobox } from './combobox-browser.mjs'
import { checkSelect } from './select-browser.mjs'
import { checkSignals } from './signals-browser.mjs'
import { checkInputOtp } from './input-otp-browser.mjs'
import { checkForm } from './form-browser.mjs'
import { checkCodeBlock } from './code-block-browser.mjs'
import { checkQuestionnaire } from './questionnaire-browser.mjs'
import { checkScroller } from './scroller-browser.mjs'
import { chromium, expect } from '@playwright/test'

export async function checkBrowserExamples(url, names) {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    const errors = []
    let current = 'startup'
    page.on('pageerror', error => errors.push(`${current}: ${error.message}`))
    page.on('console', message => {
      if (message.type() === 'error') errors.push(`${current}: ${message.text()}`)
    })
    // Example avatars and photos must not depend on third-party networks in CI.
    const origin = new globalThis.URL(url).origin
    await page.route(requestUrl => requestUrl.origin !== origin, route =>
      route.request().resourceType() === 'image'
        ? route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>' })
        : route.abort(),
    )
    await page.goto(url)
    const mount = async name => {
      current = name
      await page.evaluate(example => globalThis.mountExample(example), name)
    }

    for (const name of names) {
      await mount(name)
      await checkMountedGallery(page, name)
      const populated = await page.evaluate(async () => {
        await new Promise(resolve => globalThis.requestAnimationFrame(resolve))
        const root = globalThis.document.getElementById('app')
        const hasContent = Boolean(root.childElementCount || root.innerText.trim())
        globalThis.unmountExample()
        return hasContent
      })
      expect(populated, name).toBe(true)
    }
    expect(errors).toEqual([])
    await checkInteractions(page, mount)
    await checkMenuBranches(page, mount, 'registry-menu-branches')
    await checkMenuFocus(page, mount)
    await checkModalSlots(page, mount, 'registry-modal-slots')
    await checkAvatar(page, mount)
    await checkControlSlots(page, mount, 'registry-control-slots')
    await checkGroupSelection(page, mount, 'registry-group-selection')
    await checkHoverDelay(page, mount, 'registry-hover-delay')
    await checkRenderTargets(page, mount, 'registry-render-targets')
    await checkRenderCallbacks(page, mount, 'registry-render-callbacks')
    await checkEmptyStates(page, mount, 'registry-empty-states')
    await checkTableColumns(page, mount, 'registry-table-columns')
    await checkTableSelection(page, mount, 'registry-table-selection')
    await checkTableDrag(page, mount, 'registry-table-drag')
    await checkMenuChoices(page, mount, 'registry-menu-choices')
    await checkExpandedPanels(page, mount, 'registry-expanded-panels')
    await checkKeyedTabs(page, mount, 'registry-keyed-tabs')
    await checkButtonPress(page, mount, 'registry-button-press')
    await checkBooleanSelection(page, mount, 'registry-boolean-selection')
    await checkRadioSelection(page, mount, 'registry-radio-selection')
    await checkSliderValues(page, mount, 'registry-slider-values')
    await checkSelectKeys(page, mount, 'registry-select-keys')
    await checkSelectCollections(page, mount, 'registry-select-collections')
    await checkComboboxKeys(page, mount, 'registry-combobox-keys')
    await checkComboboxChips(page, mount, 'registry-combobox-chips')
    await checkLogicalPlacement(page, mount, 'registry-logical-placement')
    await checkMenuPlacement(page, mount, 'registry-menu-placement')
    await checkOverlayPlacement(page, mount, 'registry-overlay-placement')
    await checkPopoverBranches(page, mount, 'registry-popover-branches')
    await checkDialogBranches(page, mount, 'registry-dialog-branches')
    await checkDialogOptions(page, mount, 'registry-dialog-options')
    await checkOverlayDirection(page, mount, 'registry-overlay-direction')
    await checkTriggerDialog(page, mount, 'registry-trigger-dialog')
    await checkTriggerPanels(page, mount, 'registry-trigger-panels')
    await checkCalendarSelection(page, mount, 'registry-calendar-selection')
    await checkCalendarUnavailable(page, mount, 'registry-calendar-unavailable')
    await checkCalendarLayout(page, mount, 'registry-calendar-layout')
    await checkCalendarCells(page, mount, 'registry-calendar-cells')
    await checkCalendarFocus(page, mount, 'registry-calendar-focus')
    await checkCalendarLocale(page, mount, 'registry-calendar-locale')
    await checkCrossOffset(page, mount, 'registry-cross-offset')
    await checkRenderSidebar(page, mount, 'registry-render-sidebar')
    await checkRenderNavigation(page, mount, 'registry-render-navigation')
    await checkRenderOverlays(page, mount, 'registry-render-overlays')
    await checkHighlightHook(page, mount)
    await checkChatHooks(page, mount)
    await checkFormHooks(page, mount)
    await checkToastHook(page, mount)
    await checkCollectionHooks(page, mount)
    await checkHelperDemos(page, mount)
    await checkGallerySelect(page, mount)
    await checkSelectMultiple(page, mount, 'registry-select-multiple')
    await checkSelectObjects(page, mount, 'registry-select-objects')
    await checkGallerySides(page, mount)
    await checkLogicalSides(page, mount, 'registry-logical-sides')
    await checkGalleryDrawer(page, mount)
    await checkGalleryChart(page, mount)
    await checkGalleryCode(page, mount)
    await checkGalleryTrace(page, mount)
    await checkGalleryChat(page, mount)
    await checkMessageParts(page, mount)
    await checkGalleryQuestionnaire(page, mount)
    await checkGalleryConversation(page, mount)
    await checkPaginationLabels(page, mount)
    await checkGalleryItems(page, mount)
    await checkSheetExamples(page, mount)
    await checkGalleryOverlays(page, mount)
    await checkGalleryPanels(page, mount)
    await checkComboboxGallery(page, mount)
    await checkSelectIcons(page, mount)
    await checkGalleryInputs(page, mount)
    await checkGalleryToast(page, mount)
    await checkGalleryTooltips(page, mount)
    await checkGalleryControls(page, mount)
    await checkGalleryMenus(page, mount)
    await checkGalleryLayout(page, mount)
    await checkNavigationViewport(page, mount)
    await checkBreadcrumbSlots(page, mount)
    await checkGalleryButtons(page, mount)
    await checkIcons(page, mount)
    await checkSidebarGallery(page, mount)
    await checkSidebarRtl(page, mount)
    await checkSidebarAsync(page, mount)
    await checkSidebarMenus(page, mount)
    await checkSidebarGroups(page, mount)
    await checkSidebarControls(page, mount)
    await checkThemes(page, mount)
    await checkChat(page, mount)
    await checkSuggestion(page, mount)
    await checkPromptInput(page, mount)
    await checkModelSelector(page, mount)
    await checkItemExamples(page, mount)
    await checkCommandExamples(page, mount)
    await checkPaymentTable(page, mount)
    await checkFileTree(page, mount)
    await checkContext(page, mount)
    await checkSubagent(page, mount)
    await checkTestResults(page, mount)
    await checkStackTrace(page, mount)
    await checkTerminal(page, mount)
    await checkTool(page, mount)
    await checkConfirmation(page, mount)
    await checkCheckpoint(page, mount)
    await checkChainOfThought(page, mount)
    await checkReasoning(page, mount)
    await checkCitations(page, mount)
    await checkQueue(page, mount)
    await checkTask(page, mount)
    await checkPlan(page, mount)
    await checkChatHelpers(page, mount)
    await checkTraceChat(page, mount)
    await checkTraceSamples(page, mount)
    await checkQuestionnaireSamples(page, mount)
    await checkQuestionnaireReset(page, mount, 'registry-questionnaire-reset')
    await checkScrollSamples(page, mount)
    await checkTurnAnchors(page, mount, 'registry-turn-anchors')
    await checkMessageSamples(page, mount)
    await checkMarkerSamples(page, mount)
    await checkBubbleSamples(page, mount)
    await checkAttachmentSamples(page, mount)
    await checkCodeSamples(page, mount)
    await checkMarkdown(page, mount)
    await checkMarkdownTypeset(page, mount, 'registry-markdown-typeset')
    await checkLegacyForms(page, mount)
    await checkFormActions(page, mount)
    await checkFormController(page, mount)
    await checkSchemaForms(page, mount)
    await checkFormHook(page, mount, 'registry-form-hook')
    await checkProjectForm(page, mount)
    await checkMenuDialog(page, mount)
    await checkSubmenus(page, mount)
    await checkComboboxSurfaces(page, mount)
    await checkResponsivePath(page, mount)
    await checkUploadList(page, mount)
    await checkToastExamples(page, mount)
    await checkInputGroupControls(page, mount)
    await checkAutocomplete(page, mount)
    await checkPickerPresets(page, mount)
    await checkCalendarMultiple(page, mount)
    await checkMenuIndicators(page, mount)
    await checkMenuVariants(page, mount)
    await checkCard(page, mount)
    await checkScrollArea(page, mount, 'registry-scroll-area')
    await checkDrawer(page, mount, 'registry-drawer')
    await checkResizable(page, mount, 'registry-resizable')
    await checkCommand(page, mount, 'registry-command')
    await checkUtilities(page, mount)
    await checkConversations(page, mount, 'registry-conversations')
    await checkBusiness(page, mount, 'registry-business')
    await checkQrCode(page, mount, 'registry-qr-code')
    await checkShowcase(page, mount, 'registry-showcase')
    await checkInputGroup(page, mount, 'registry-input-group')
    await checkDashboard(page, mount, 'registry-dashboard')
    await checkSortable(page, mount, 'registry-sortable')
    await checkTableHook(page, mount, 'registry-table-hook')
    await checkRtlGallery(page, mount, 'block-rtl-01')
    await checkAuthentication(page, mount, 'block-authentication-01')
    await checkPlayground(page, mount, 'block-playground-01')
    await checkConfirmDelete(page, mount, 'block-dialogs-confirm-delete')
    await checkTaskTable(page, mount, 'block-tasks-01')
    await checkTaskApp(page, mount, 'registry-task-app')
    await checkSidebarLayouts(page, mount, 'registry-sidebar-layouts')
    await checkSidebarPanels(page, mount, 'registry-sidebar-panels')
    await checkSidebarBlocks(page, mount, 'registry-sidebar-blocks')
    await checkOtpBlocks(page, mount, 'registry-otp-blocks')
    await checkAuthBlocks(page, mount, 'registry-auth-blocks')
    await checkLegacyToast(page, mount, 'registry-legacy-toast')
    await checkToast(page, mount, 'registry-toast')
    await checkSidebar(page, mount, 'registry-sidebar')
    await checkCalendarBlocks(page, mount, 'registry-calendar-blocks')
    await checkDateInput(page, mount, 'registry-date-input')
    await checkDatePicker(page, mount, 'registry-date-picker')
    await checkTimePicker(page, mount, 'registry-time-picker')
    await checkCalendar(page, mount, 'registry-calendar')
    await checkChartBlocks(page, mount, 'registry-chart-blocks')
    await checkChart(page, mount, 'registry-chart')
    await checkCharts(page, mount, 'registry-charts')
    await checkCarousel(page, mount, 'registry-carousel')
    await checkCombobox(page, mount, 'registry-combobox')
    await checkSelect(page, mount, 'registry-select')
    await checkInputOtp(page, mount, 'registry-input-otp')
    await checkForm(page, mount, 'registry-form')
    await checkCodeBlock(page, mount, 'registry-code-block')
    await checkQuestionnaire(page, mount, 'primitive-questionnaire')
    await checkQuestionnaire(page, mount, 'installed-questionnaire')
    await checkScroller(page, mount, 'primitive-scroller')
    await checkScroller(page, mount, 'installed-scroller')
    await page.evaluate(() => globalThis.unmountExample())
    expect(errors).toEqual([])
  } finally {
    await browser.close()
  }
}

async function checkInteractions(page, mount) {
  const input = page.getByRole('combobox')
  const options = page.getByRole('option')
  const button = name => page.getByRole('button', { name })

  await checkSignals(page, mount, 'registry-signals')
  const rule = page.locator('#rule')
  await expect(rule).toHaveAttribute('role', 'separator')
  await expect(rule).toHaveAttribute('data-orientation', 'horizontal')
  await expect(rule).toHaveCSS('height', '1px')
  await expect(rule).toHaveCSS('width', '96px')
  await button('Rotate').click()
  await expect(rule).toHaveAttribute('aria-orientation', 'vertical')
  await expect(rule).toHaveCSS('height', '64px')
  await expect(rule).toHaveCSS('width', '1px')
  await button('Decorate').click()
  await expect(rule).toHaveAttribute('role', 'none')
  await expect(rule).not.toHaveAttribute('aria-orientation')

  await mount('command-demo')
  await input.fill('emoji')
  await expect(options).toHaveCount(1)
  await expect(options).toContainText('Search Emoji')
  await input.fill('no-such-command')
  await expect(page.getByText(/No results/)).toBeVisible()

  await mount('combobox-demo')
  const empty = page.getByText('No items found.')
  await input.click()
  await expect(empty).toBeHidden()
  await input.fill('no-such-framework')
  await expect(empty).toBeVisible()
  await input.fill('ast')
  await expect(options).toHaveCount(1)
  await expect(empty).toBeHidden()
  await page.getByRole('option', { name: 'Astro' }).click()
  await expect(input).toHaveValue('Astro')
  await expect(options).toHaveCount(0)

  await mount('combobox-multiple')
  await input.click()
  await page.getByRole('option', { name: 'Astro' }).click()
  await button('Remove Next.js').click()
  await expect(button('Remove Astro')).toBeVisible()
  await expect(button('Remove Next.js')).toHaveCount(0)

  await mount('input-otp-controlled')
  await page.getByRole('textbox').first().click()
  await page.keyboard.type('12')
  await expect(page.getByText('You entered: 12')).toBeVisible()

  await mount('date-picker-range')
  const trigger = button('Date Picker Range')
  await trigger.click()
  for (const name of ['13', '15']) {
    await page.getByRole('gridcell', { name, exact: true }).first().click()
  }
  await expect(trigger).toContainText(/Jan 13.*Jan 15/)
  await page.keyboard.press('Escape')

  await mount('slider-controlled')
  const thumbs = page.getByRole('slider')
  await expect(thumbs).toHaveCount(2)
  await thumbs.first().press('ArrowRight')
  await thumbs.last().press('ArrowRight')
  await expect(page.locator('#app')).toContainText('0.4, 0.8')

  await mount('slider-vertical')
  const track = page.locator('[data-orientation="vertical"] > [data-orientation="vertical"]').first()
  const range = track.locator('[data-orientation="vertical"]').first()
  const height = (await track.boundingBox()).height
  expect(height).toBeGreaterThan(0)
  expect((await range.boundingBox()).height).toBeCloseTo(height / 2, 0)

  await mount('field-errors')
  await expect(page.getByRole('alert').getByRole('listitem')).toHaveText([
    'Use at least eight characters.', 'Include a number.',
  ])

  await mount('form-demo')
  await expect(page.getByRole('textbox', { name: 'Username' })).toHaveAttribute('placeholder', 'fict-user')

  await mount('button-group-nested')
  await button('Voice Mode').focus()
  await expect(page.getByRole('tooltip')).toBeVisible()

  await mount('carousel-plugin')
  const carousel = page.locator('[data-slot="carousel"]')
  await button('Next slide').click()
  await expect(carousel).toHaveAttribute('data-carousel-index', '1')
  await carousel.press('ArrowLeft')
  await expect(carousel).toHaveAttribute('data-carousel-index', '0')

  await mount('sonner-toaster')
  await button('Create event').click()
  const notice = page.locator('[data-position=top-center] [data-type=success]')
  await expect(notice).toContainText('Event created')
  await notice.getByRole('button', { name: 'Undo' }).click()
  await expect(page.locator('[data-type=info]')).toContainText('Event removed')

  await mount('sonner-demo')
  const message = page.getByText('Event has been created')
  const undo = button('Undo')
  const dismiss = button('Dismiss')
  const viewport = page.viewportSize()
  try {
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 720 })
      await button('Show Toast').click()
      await expect(message).toBeVisible()
      const actionBox = await undo.boundingBox()
      const closeBox = await dismiss.boundingBox()
      expect(actionBox.x + actionBox.width).toBeLessThanOrEqual(closeBox.x)
      await undo.click()
      await expect(message).toBeHidden()
      await button('Show Toast').click()
      await dismiss.click()
      await expect(message).toBeHidden()
    }
  } finally {
    if (viewport) await page.setViewportSize(viewport)
  }
}
