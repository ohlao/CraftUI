import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSSRApp, h } from "vue";
import { renderToString } from "@vue/server-renderer";
import { resolveTokens } from "../packages/tokens/runtime.js";
import * as ReactPrimitives from "../packages/react/dist/primitives-entry.js";
import * as ReactCore from "../packages/react/dist/core.js";
import * as ReactAi from "../packages/react/dist/ai-entry.js";
import * as ReactEffects from "../packages/react/dist/effects-entry.js";
import * as VueUi from "../packages/ui/dist/design-ui.js";

test("L0 tokens support spacious density and sm/md/lg control heights", () => {
  const base = resolveTokens();
  assert.equal(base["control-sm"], "32px");
  assert.equal(base["control-md"], "36px");
  assert.equal(base["control-lg"], "44px");
  const spacious = resolveTokens({ density: "spacious" });
  assert.equal(spacious.control, "42px");
  assert.equal(spacious.row, "56px");
  assert.equal(spacious.inset, "24px");
});

test("Wave 1 React + Vue forms, overlays & feedback emit orthogonal size/variant/layout attributes", async () => {
  const reactHtml = renderToStaticMarkup(
    React.createElement(
      "div",
      null,
      React.createElement(ReactPrimitives.UiInput, {
        label: "节点名",
        size: "sm",
        variant: "filled",
        layout: "horizontal",
        defaultValue: "sg-01",
      }),
      React.createElement(ReactPrimitives.UiSelect, {
        label: "区域",
        size: "lg",
        variant: "ghost",
        layout: "settings-row",
        options: [{ value: "sg", label: "新加坡" }],
      }),
      React.createElement(ReactPrimitives.UiCheckbox, {
        label: "启用",
        size: "sm",
      }),
      React.createElement(
        ReactPrimitives.UiSettingsSection,
        { title: "常规", variant: "inset-grouped" },
        "body",
      ),
      React.createElement(ReactPrimitives.UiAlert, {
        title: "警告",
        tone: "warning",
        variant: "accent-bar",
      }),
      React.createElement(ReactPrimitives.UiEmptyState, {
        title: "无数据",
        variant: "inline",
        size: "sm",
      }),
      React.createElement(ReactPrimitives.UiProgress, {
        label: "进度",
        value: 60,
        variant: "striped",
        size: "lg",
      }),
    ),
  );
  assert.match(reactHtml, /data-size="sm"/);
  assert.match(reactHtml, /data-variant="filled"/);
  assert.match(reactHtml, /data-layout="horizontal"/);
  assert.match(reactHtml, /data-layout="settings-row"/);
  assert.match(reactHtml, /data-variant="inset-grouped"/);
  assert.match(reactHtml, /data-variant="accent-bar"/);
  assert.match(reactHtml, /data-variant="inline"/);
  assert.match(reactHtml, /data-variant="striped"/);

  const vueHtml = await renderToString(
    createSSRApp({
      render: () =>
        h("div", [
          h(VueUi.UiInput, { label: "节点名", size: "sm", variant: "underline", layout: "horizontal" }),
          h(VueUi.UiSettingsSection, { title: "常规", variant: "two-column" }),
          h(VueUi.UiAlert, { title: "通栏", tone: "info", variant: "banner" }),
          h(VueUi.UiEmptyState, { title: "空态", variant: "card", size: "sm" }),
          h(VueUi.UiProgress, { label: "同步", value: 45, variant: "segmented", size: "xs" }),
        ]),
    }),
  );
  assert.match(vueHtml, /data-variant="underline"/);
  assert.match(vueHtml, /data-variant="two-column"/);
  assert.match(vueHtml, /data-variant="banner"/);
  assert.match(vueHtml, /data-variant="card"/);
  assert.match(vueHtml, /data-variant="segmented"/);
  assert.match(vueHtml, /data-size="xs"/);
});

test("Wave 2 Collection System: UiDataTable 4 variants + virtual columns + function rowKey, UiList 5 variants, UiCollectionToolbar (React + Vue)", async () => {
  const rows = [
    { id: "r1", name: "sg-01", latency: 18 },
    { id: "r2", name: "jp-02", latency: 42 },
  ];
  const reactTableHtml = renderToStaticMarkup(
    React.createElement(ReactPrimitives.UiDataTable, {
      rows,
      columns: [
        { key: "name", label: "节点" },
        { key: "latency", label: "延迟", numeric: true },
        { key: "actions", label: "操作", render: (_v, row) => `管理:${row.name}` },
      ],
      rowKey: (r) => r.id,
      variant: "floating",
      container: "embedded",
      density: "compact",
      striped: true,
      responsive: "stack",
      searchable: false,
      paginated: false,
    }),
  );
  assert.match(reactTableHtml, /data-variant="floating"/);
  assert.match(reactTableHtml, /data-container="embedded"/);
  assert.match(reactTableHtml, /data-density="compact"/);
  assert.match(reactTableHtml, /data-striped="true"/);
  assert.match(reactTableHtml, /data-responsive="stack"/);
  assert.match(reactTableHtml, /data-label="节点"/);
  assert.match(reactTableHtml, /管理:sg-01/);
  assert.doesNotMatch(reactTableHtml, /ui-pagination/);

  const listItems = [
    { id: "1", code: "OPS-1", group: "默认组", title: "网关 A", subtitle: "正常", meta: "18ms", statusTone: "success" },
    { id: "2", code: "OPS-2", group: "默认组", title: "网关 B", subtitle: "告警", meta: "42ms", statusTone: "warning" },
  ];
  for (const variant of ["stacked", "inset-grouped", "linear", "card-grid", "feed"]) {
    const reactListHtml = renderToStaticMarkup(
      React.createElement(ReactPrimitives.UiList, {
        items: listItems,
        variant,
        density: "compact",
        container: "embedded",
        columns: variant === "card-grid" ? 3 : "auto",
      }),
    );
    assert.match(reactListHtml, new RegExp(`data-variant="${variant}"`));
    assert.match(reactListHtml, /OPS-1/);

    const vueListHtml = await renderToString(
      createSSRApp({
        render: () =>
          h(VueUi.UiList, {
            items: listItems,
            variant,
            density: "spacious",
            columns: variant === "card-grid" ? 2 : "auto",
          }),
      }),
    );
    assert.match(vueListHtml, new RegExp(`data-variant="${variant}"`));
    assert.match(vueListHtml, /网关 A/);
  }

  const reactToolbarHtml = renderToStaticMarkup(
    React.createElement(ReactPrimitives.UiCollectionToolbar, {
      search: "sg",
      onSearchChange: () => {},
      view: "list",
      views: ["table", "list", "grid"],
      onViewChange: () => {},
      density: "compact",
      onDensityChange: () => {},
      matchedCount: 2,
      totalCount: 10,
      variant: "embedded",
    }),
  );
  assert.match(reactToolbarHtml, /ui-collection-toolbar/);
  assert.match(reactToolbarHtml, /data-variant="embedded"/);
  assert.match(reactToolbarHtml, /表格/);
  assert.match(reactToolbarHtml, /宫格/);

  const vueToolbarHtml = await renderToString(
    createSSRApp({
      render: () =>
        h(VueUi.UiCollectionToolbar, {
          searchable: true,
          view: "grid",
          views: ["table", "list", "grid"],
          density: "compact",
          densitySelectable: true,
          matchedCount: 2,
          totalCount: 10,
        }),
    }),
  );
  assert.match(vueToolbarHtml, /ui-collection-toolbar/);
  assert.match(vueToolbarHtml, /宫格/);
});

test("Wave 3 Shell, Card, Metric, Chart, AI & Auth variants emit data attributes symmetrically (React + Vue)", async () => {
  const reactHtml = renderToStaticMarkup(
    React.createElement(
      "div",
      null,
      React.createElement(ReactPrimitives.UiAppShell, { variant: "desktop-inset" }, "main"),
      React.createElement(ReactPrimitives.UiTopbar, { title: "控制台", variant: "floating-pill" }),
      React.createElement(ReactPrimitives.UiPageHeader, { title: "总览", variant: "hero" }),
      React.createElement(ReactPrimitives.UiBreadcrumbs, {
        variant: "pill-back",
        items: [{ label: "返回", href: "#" }, { label: "详情" }],
      }),
      React.createElement(ReactPrimitives.UiPanel, { title: "面板", variant: "soft", padding: "sm" }, "x"),
      React.createElement(ReactPrimitives.UiMetadataList, {
        label: "元数据",
        variant: "inline",
        items: [{ id: "k", label: "键", value: "值" }],
      }),
      React.createElement(ReactCore.UiCraftCard, { variant: "glass", padding: "lg" }, "card"),
      React.createElement(ReactCore.UiStatCard, { label: "余额", value: "100", variant: "hero", container: "embedded" }),
      React.createElement(ReactCore.UiChartCard, { title: "趋势", chrome: "embedded", size: "sm", legendPosition: "none" }, "svg"),
      React.createElement(ReactAi.UiAiComposer, { value: "", onValueChange: () => {}, onSubmit: () => {}, variant: "floating-pill" }),
      React.createElement(ReactAi.UiChatMessage, { role: "assistant", variant: "document" }, "hello"),
      React.createElement(ReactEffects.UiAuthLayout, { variant: "glass-stage" }, "login"),
    ),
  );
  for (const attr of [
    'data-variant="desktop-inset"',
    'data-variant="floating-pill"',
    'data-variant="hero"',
    'data-variant="pill-back"',
    'data-variant="soft"',
    'data-padding="sm"',
    'data-variant="inline"',
    'data-variant="glass"',
    'data-container="embedded"',
    'data-chrome="embedded"',
    'data-legend-position="none"',
    'data-variant="document"',
    'data-variant="glass-stage"',
  ]) {
    assert.ok(reactHtml.includes(attr), `React missing ${attr}`);
  }

  const vueHtml = await renderToString(
    createSSRApp({
      render: () =>
        h("div", [
          h(VueUi.UiAppShell, { variant: "top-nav" }),
          h(VueUi.UiTopbar, { title: "顶部", variant: "frosted" }),
          h(VueUi.UiPageHeader, { title: "页面", variant: "compact" }),
          h(VueUi.UiBreadcrumbs, { variant: "chevron", items: [{ label: "A", href: "#" }, { label: "B" }] }),
          h(VueUi.UiPanel, { title: "卡片", variant: "outline", padding: "lg" }),
          h(VueUi.UiMetadataList, { label: "属性", variant: "striped", items: [{ id: "1", label: "a", value: "b" }] }),
          h(VueUi.UiCraftCard, { variant: "soft", padding: "sm" }),
          h(VueUi.UiStatCard, { label: "配额", value: "74%", variant: "quota", container: "embedded" }),
          h(VueUi.UiAiComposer, { variant: "compact" }),
          h(VueUi.UiChatMessage, { role: "assistant", variant: "compact" }),
          h(VueUi.UiAuthLayout, { variant: "minimal" }),
        ]),
    }),
  );
  for (const attr of [
    'data-variant="top-nav"',
    'data-variant="frosted"',
    'data-variant="compact"',
    'data-variant="chevron"',
    'data-variant="outline"',
    'data-padding="lg"',
    'data-variant="striped"',
    'data-variant="soft"',
    'data-variant="quota"',
    'data-container="embedded"',
    'data-variant="minimal"',
  ]) {
    assert.ok(vueHtml.includes(attr), `Vue missing ${attr}`);
  }
});
