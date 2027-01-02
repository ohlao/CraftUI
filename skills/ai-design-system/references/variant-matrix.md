# 4 Orthogonal Axes & 8-Family Multi-Variant Matrix

Instead of hand-rolling custom CSS wrappers or browsing hundreds of narrow single-use components, select a core component from the **8 product families** and combine Craft UI's **4 orthogonal axes**:

- **`size`**: `"sm" | "md" | "lg"` — pixel-aligns control heights (`32px / 36px / 44px`, via `--ui-control-sm / --ui-control-md / --ui-control-lg`) across `UiButton`, `UiInput`, `UiSelect`, `UiTextarea`, `UiCombobox`, `UiCheckbox`, `UiPagination`.
- **`density`**: `"compact" | "comfortable" | "spacious"` — inheritable via `UiTheme` or scoped on tables/lists/menus/filter bars.
- **`container`**: `"card" | "embedded" | "full-bleed"` — use `"embedded"` whenever nesting a table, list, stat card, or chart inside a panel/dialog/drawer so double borders and redundant padding disappear automatically.
- **`variant`**: visual/structural style tailored to each product archetype.

## 8 Core Families × Style Matrix

| Family | Core Components | Variants & Switches |
| --- | --- | --- |
| **1. Shell & Navigation** | `UiAppShell`, `UiTopbar`, `UiPageHeader`, `UiSidebarNav`, `UiBottomNav`, `UiTabs`, `UiBreadcrumbs` | `UiAppShell`: `sidebar-fixed \| top-nav \| hybrid \| desktop-inset` · `UiTopbar`: `solid \| frosted \| floating-pill \| minimal` · `UiPageHeader`: `standard \| compact \| split \| hero` · `UiBreadcrumbs`: `slash \| chevron \| pill-back` · `UiTabs`: `line \| segment \| folder` · `UiBottomNav`: 10 kinetic modes + `scrub` drag-scrubbing + optional `sound` |
| **2. Collection, Tables & Lists** | `UiDataTable`, `UiList`, `UiCollectionToolbar`, `UiFilterBar`, `UiPagination` | `UiDataTable`: `surface \| ghost \| floating \| spreadsheet`, `container`, `density`, `striped`, `responsive="scroll\|stack"`, `paginated`, virtual columns (`key: "actions"`), function `rowKey` · `UiList`: `stacked \| inset-grouped \| linear \| card-grid \| feed` · `UiCollectionToolbar`: `table/list/grid` view & density switchers · `UiFilterBar`: `toolbar \| inline \| pills \| embedded` · `UiPagination`: `full \| compact \| simple` |
| **3. Forms & Settings** | `UiInput`, `UiTextarea`, `UiSelect`, `UiCombobox`, `UiMultiSelect`, `UiCheckbox`, `UiNumberInput`, `UiSlider`, `UiField`, `UiSettingsSection` | Inputs: `size="sm\|md\|lg"`, `variant="outline\|filled\|ghost\|underline"` · `UiNumberInput`: `default \| capsule \| flip \| scrub`, `accelerate`, `sound` · `UiSlider`: `default \| lens \| elastic \| detent`, `presets`, `sound` · `UiField`: `layout="vertical\|horizontal\|inline\|settings-row"` · `UiSettingsSection`: `divided \| inset-grouped \| cards \| two-column` |
| **4. Cards & Metrics** | `UiPanel`, `UiCraftCard`, `UiStatCard`, `UiMetadataList` | `UiPanel`/`UiCraftCard`: `elevated \| outline \| soft \| ghost \| glass`, `padding="none\|sm\|md\|lg"` · `UiStatCard`: `card \| strip \| kpi \| quota \| spark \| hero`, `container="card\|embedded"` · `UiMetadataList`: `grid \| striped \| inline \| compact` |
| **5. Overlays & Menus** | `UiDialog`, `UiDrawer`, `UiDropdownMenu` | `UiDialog`: `size="sm\|md\|lg\|xl\|full"`, `variant="default\|confirm\|form\|media"` · `UiDrawer`: `size="sm\|md\|lg\|wide"`, `variant="docked\|floating\|sheet"` · `UiDropdownMenu`: `density="compact\|comfortable"`, `surface="solid\|glass"` |
| **6. Feedback & Status** | `UiAlert`, `UiEmptyState`, `UiProgress`, `UiBadge`, `UiActionFeedbackButton` | `UiAlert`: `soft \| outline \| solid \| accent-bar \| banner` · `UiEmptyState`: `page \| card \| inline`, `size="sm\|md\|lg"` · `UiProgress`: `bar \| segmented \| striped`, `size="xs\|sm\|md\|lg"` · `UiActionFeedbackButton`: `send \| download \| toggle \| hold \| fab-extend \| fab-snap`, `holdDurationMs`, `edge`, `sound` |
| **7. Charts & Data Viz** | `UiChartCard`, `UiTrendChart`, `UiMetricBarChart`, `UiKineticRing` | Unified `chrome="card\|bare\|embedded"`, `size="sm\|md\|lg"`, `legend="top\|bottom\|inline\|none"` |
| **8. AI & Auth** | `UiAiComposer`, `UiChatMessage`, `UiAuthLayout` | `UiAiComposer`: `docked \| floating-pill \| inline \| compact` · `UiChatMessage`: `bubble \| document \| compact` · `UiAuthLayout`: `split \| centered \| minimal \| glass-stage` |

## Project Archetype Recipes

- **Ops Monitor / Dev Console (`ink`)**: `UiDataTable(variant="floating", density="compact")` + `UiList(variant="linear")` + `UiDrawer(variant="floating")` + `UiAlert(variant="accent-bar")`
- **Desktop Client / Preferences (`liquid`)**: `UiAppShell(variant="desktop-inset")` + `UiList(variant="inset-grouped")` + `UiSettingsSection(variant="inset-grouped")` + `UiDrawer(variant="sheet")`
- **Clinical / High-Density Ledger (`base`)**: `UiDataTable(variant="spreadsheet", density="compact", container="embedded")` + `UiList(variant="feed")` + `UiPageHeader(variant="compact")` + `UiDialog(variant="form")`
- **Modern SaaS / Billing (`paper`)**: `UiCollectionToolbar(views=["table","list","grid"])` + `UiDataTable(variant="ghost")` + `UiList(variant="card-grid")` + `UiStatCard(variant="quota")`
- **AI Workbench (`frost-gold`)**: `UiChatMessage(variant="document")` + `UiAiComposer(variant="floating-pill")` + `UiList(variant="feed")` + `UiDrawer(variant="floating")`
