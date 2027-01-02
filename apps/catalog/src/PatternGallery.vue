<script setup lang="ts">
import { ref } from "vue";
import {
  UiActionFeedbackButton,
  UiAlert,
  UiAiComposer,
  UiAuthLayout,
  UiBadge,
  UiBottomNav,
  UiBreadcrumbs,
  UiButton,
  UiChartCard,
  UiChatMessage,
  UiCheckbox,
  UiCollectionToolbar,
  UiCraftCard,
  UiDataTable,
  UiDialog,
  UiDrawer,
  UiDropdownMenu,
  UiEmptyState,
  UiField,
  UiFilterBar,
  UiInput,
  UiKineticRing,
  UiList,
  UiMetadataList,
  UiMetricBarChart,
  UiNumberInput,
  UiPageHeader,
  UiPagination,
  UiPanel,
  UiProgress,
  UiSelect,
  UiSettingsSection,
  UiSlider,
  UiStatCard,
  UiSwitch,
  UiTabs,
  UiTopbar,
  UiTrendChart,
  type BottomNavVariant,
  type UiCollectionViewMode,
  type UiListDensity,
  type UiListItem,
  type UiListVariant,
  type UiTableContainer,
  type UiTableVariant,
} from "@ai-design-system/ui";

type FamilyId =
  | "collection"
  | "forms"
  | "overlays"
  | "feedback"
  | "navigation"
  | "cards"
  | "charts"
  | "ai-auth";

const family = ref<FamilyId>("collection");
const density = ref<UiListDensity>("comfortable");
const container = ref<UiTableContainer>("card");

const familyTabs = [
  { value: "collection", label: "集合与列表", badge: "9 风格" },
  { value: "forms", label: "表单与输入", badge: "4 风格×3 尺寸" },
  { value: "overlays", label: "浮层与抽屉", badge: "7 变体" },
  { value: "feedback", label: "反馈与状态", badge: "11 变体" },
  { value: "navigation", label: "框架与导航", badge: "15 风格" },
  { value: "cards", label: "卡片与指标", badge: "14 变体" },
  { value: "charts", label: "图表与微件", badge: "3 嵌法" },
  { value: "ai-auth", label: "AI 与登录", badge: "11 变体" },
];

// Family 1: Collection & List data
interface ServiceRow {
  id: string;
  name: string;
  region: string;
  latency: number;
  status: string;
}

const sampleRows: ServiceRow[] = [
  { id: "svc-01", name: "sg-gateway-01", region: "新加坡", latency: 18, status: "运行中" },
  { id: "svc-02", name: "jp-edge-02", region: "东京", latency: 42, status: "高负载" },
  { id: "svc-03", name: "us-west-03", region: "圣何塞", latency: 116, status: "运行中" },
];

const tableCols = [
  { key: "name", label: "节点名称", sortable: true },
  { key: "region", label: "区域" },
  { key: "latency", label: "延迟 (ms)", numeric: true, sortable: true },
  { key: "status", label: "状态" },
  { key: "actions", label: "操作" },
];

const tableVariant = ref<UiTableVariant>("floating");
const listVariant = ref<UiListVariant>("inset-grouped");
const collectionView = ref<UiCollectionViewMode>("table");
const collectionSearch = ref("");
const sampleListItems: UiListItem[] = [
  { id: "1", code: "OPS-104", group: "核心节点", title: "新加坡边缘网关", subtitle: "自动健康检查已启用 · 99.98% 可用", meta: "18 ms", badge: "主站", badgeTone: "success", statusTone: "success" },
  { id: "2", code: "OPS-109", group: "核心节点", title: "东京备份通道", subtitle: "等待定时镜像同步 · 12:40 刷新", meta: "42 ms", badge: "观察", badgeTone: "warning", statusTone: "warning" },
  { id: "3", code: "OPS-212", group: "运维策略", title: "异常自动降级", subtitle: "连续 3 次超时切换备用线路", meta: "已开启", statusTone: "info" },
];

// Family 2: Forms state
const inputVal = ref("craft-prod-01");
const selectVal = ref("sg");
const switchA = ref(true);
const switchB = ref(false);
const checkA = ref(true);
const numCapsule = ref(0);
const numFlip = ref(8);
const numScrub = ref(24);
const sliderLens = ref([64]);
const sliderDetent = ref([1]);
const sliderElastic = ref([50]);
const tactileSound = ref(false);
const fabEdge = ref<"left" | "right">("right");

// Family 5: Navigation state
const tabDemo = ref("overview");
const bottomNavActive = ref("home");
const bottomNavVariant = ref<BottomNavVariant>("frosted-lens");
const bottomNavItems = [
  { id: "home", label: "首页", icon: "home" as const },
  { id: "explore", label: "发现", icon: "sparkles" as const },
  { id: "msg", label: "消息", icon: "message" as const, badge: 3 },
  { id: "fav", label: "收藏", icon: "bookmark" as const },
  { id: "mine", label: "我的", icon: "user" as const },
];
// Family 3: Overlays state
const dialogOpen = ref(false);
const dialogSize = ref<"sm" | "md" | "lg">("md");
const dialogVariant = ref<"default" | "confirm" | "form">("form");
const drawerOpen = ref(false);
const drawerVariant = ref<"docked" | "floating" | "sheet">("floating");
const drawerSize = ref<"sm" | "md" | "lg">("md");

// Family 7: Charts data
const trendLabels = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00"];
const trendSeries = [{ id: "qps", label: "吞吐", data: [120, 168, 152, 210, 198, 246], area: true }];
const barItems = [
  { label: "新加坡", value: 84 },
  { label: "东京", value: 62 },
  { label: "圣何塞", value: 41 },
];
const ringSlices = [
  { id: "ok", label: "正常", value: 72 },
  { id: "warn", label: "告警", value: 18 },
  { id: "idle", label: "空闲", value: 10 },
];

// Family 8: AI & Auth state
const composerText = ref("");
const authVariant = ref<"split" | "centered" | "minimal" | "glass-stage">("glass-stage");
</script>

<template>
  <div class="pattern-gallery">
    <section class="pg-hero">
      <div class="pg-hero-copy">
        <span class="pg-eyebrow">PATTERN GALLERY · 4 轴规格 × 8 大品类</span>
        <h2>全品类风格画廊</h2>
        <p>同一份底座与数据，按产品气质直接挑选 <code>variant</code> / <code>size</code> / <code>density</code> / <code>container</code>，所见即所得。</p>
      </div>
      <div class="pg-controls">
        <UiSelect
          v-model="density"
          label="全局密度"
          size="sm"
          layout="inline"
          :options="[
            { value: 'compact', label: 'compact · 紧凑' },
            { value: 'comfortable', label: 'comfortable · 标准' },
            { value: 'spacious', label: 'spacious · 宽松' },
          ]"
        />
        <UiSelect
          v-model="container"
          label="容器形态"
          size="sm"
          layout="inline"
          :options="[
            { value: 'card', label: 'card · 独立框' },
            { value: 'embedded', label: 'embedded · 无双框内嵌' },
            { value: 'full-bleed', label: 'full-bleed · 铺满' },
          ]"
        />
      </div>
    </section>

    <UiTabs v-model="family" :items="familyTabs" label="品类风格画廊" variant="segment" hide-panels />

    <!-- 1. Collection & List -->
    <section v-if="family === 'collection'" class="pg-stack">
      <UiPanel title="统一集合工具栏 + 视图切换（UiCollectionToolbar）" variant="outline">
        <UiCollectionToolbar
          v-model:search="collectionSearch"
          v-model:view="collectionView"
          v-model:density="density"
          searchable
          density-selectable
          :views="['table', 'list', 'grid']"
          :matched-count="sampleRows.length"
          :total-count="sampleRows.length"
          variant="embedded"
        />
      </UiPanel>

      <UiPanel title="二维表格 4 风格（UiDataTable · surface / ghost / floating / spreadsheet）" variant="outline">
        <template #actions>
          <div class="ui-actions">
            <UiButton
              v-for="v in (['surface', 'ghost', 'floating', 'spreadsheet'] as const)"
              :key="v"
              size="sm"
              :variant="tableVariant === v ? 'primary' : 'secondary'"
              @click="tableVariant = v"
            >
              {{ v }}
            </UiButton>
          </div>
        </template>
        <UiDataTable
          :rows="sampleRows"
          :columns="tableCols"
          :row-key="(r: ServiceRow) => r.id"
          :variant="tableVariant"
          :container="container"
          :density="density"
          :searchable="false"
          :paginated="false"
          striped
          responsive="stack"
        >
          <template #cell-actions>
            <UiButton size="sm" variant="ghost">详情</UiButton>
          </template>
        </UiDataTable>
      </UiPanel>

      <UiPanel title="通用列表 5 风格（UiList · stacked / inset-grouped / linear / card-grid / feed）" variant="outline">
        <template #actions>
          <div class="ui-actions">
            <UiButton
              v-for="v in (['stacked', 'inset-grouped', 'linear', 'card-grid', 'feed'] as const)"
              :key="v"
              size="sm"
              :variant="listVariant === v ? 'primary' : 'secondary'"
              @click="listVariant = v"
            >
              {{ v }}
            </UiButton>
          </div>
        </template>
        <UiList
          :items="sampleListItems"
          :variant="listVariant"
          :density="density"
          :container="container"
          interactive
          active-id="1"
        >
          <template #trailing>
            <UiButton size="sm" variant="ghost">配置</UiButton>
          </template>
        </UiList>
      </UiPanel>

      <UiPanel title="分页与筛选条变体（UiPagination · UiFilterBar）" variant="outline">
        <div class="pg-stack">
          <UiFilterBar variant="embedded" density="compact" :matched-count="3" :total-count="12" />
          <div class="pg-grid-3">
            <UiPagination :total="48" variant="full" />
            <UiPagination :total="48" variant="compact" />
            <UiPagination :total="48" variant="simple" />
          </div>
        </div>
      </UiPanel>
    </section>

    <!-- 2. Forms & Inputs -->
    <section v-else-if="family === 'forms'" class="pg-stack">
      <UiPanel title="输入框 4 风格 × 3 尺寸（UiInput · UiSelect · UiButton 高度齐平）" variant="outline">
        <div class="pg-grid-4">
          <UiInput v-model="inputVal" label="outline（默认）" variant="outline" size="sm" />
          <UiInput v-model="inputVal" label="filled（柔和底）" variant="filled" size="md" />
          <UiInput v-model="inputVal" label="ghost（无框）" variant="ghost" size="md" />
          <UiInput v-model="inputVal" label="underline（底线）" variant="underline" size="lg" />
        </div>
        <div class="pg-row-align">
          <UiInput v-model="inputVal" label="sm 32px" size="sm" layout="inline" />
          <UiSelect v-model="selectVal" label="区域" size="sm" layout="inline" :options="[{ value: 'sg', label: '新加坡' }, { value: 'jp', label: '东京' }]" />
          <UiButton size="sm" variant="primary">sm 对齐</UiButton>
          <UiCheckbox v-model="checkA" label="记住选择" size="sm" />
        </div>
      </UiPanel>

      <div class="pg-grid-2">
        <UiPanel title="步进计数动效变体（UiNumberInput · capsule / flip / scrub）" variant="outline">
          <div class="pg-grid-3">
            <UiNumberInput v-model="numCapsule" label="capsule 胶囊收拢" variant="capsule" :min="0" :max="99" :sound="tactileSound" size="sm" />
            <UiNumberInput v-model="numFlip" label="flip 机械翻页" variant="flip" :min="0" :max="99" :sound="tactileSound" size="sm" />
            <UiNumberInput v-model="numScrub" label="scrub 横拉加减" variant="scrub" :min="0" :max="120" unit="ms" :sound="tactileSound" size="sm" />
          </div>
        </UiPanel>
        <UiPanel title="滑块动效变体（UiSlider · lens / elastic / detent + presets）" variant="outline">
          <div class="pg-stack">
            <UiSlider v-model="sliderLens" label="lens 玻璃刻度" variant="lens" :ticks="10" unit="%" :sound="tactileSound" />
            <UiSlider
              v-model="sliderDetent"
              label="detent 倍速挡位"
              variant="detent"
              :min="0.5"
              :max="2"
              :step="0.25"
              unit="x"
              :ticks="6"
              :sound="tactileSound"
              :presets="[{ value: 0.5, label: '0.5x' }, { value: 1, label: '1x' }, { value: 1.5, label: '1.5x' }, { value: 2, label: '2x' }]"
            />
            <UiSlider v-model="sliderElastic" label="elastic 橡皮筋越界回弹" variant="elastic" :sound="tactileSound" />
          </div>
        </UiPanel>
      </div>

      <div class="pg-grid-2">
        <UiSettingsSection title="inset-grouped（Apple 设置风）" description="独立大圆角分组容器 + 齐头分隔线" variant="inset-grouped">
          <UiSwitch v-model="switchA" label="开启自动健康探测" />
          <UiSwitch v-model="switchB" label="静音常规恢复通知" />
          <UiField label="同步频率" layout="settings-row">
            <UiSelect v-model="selectVal" label="同步频率" hide-label size="sm" :options="[{ value: 'sg', label: '每 30 秒' }, { value: 'jp', label: '每 5 分钟' }]" />
          </UiField>
        </UiSettingsSection>

        <UiSettingsSection title="cards（独立卡片风）" description="适合后台配置块与表单分组" variant="cards">
          <UiInput v-model="inputVal" label="节点标识" layout="horizontal" size="sm" />
          <UiSelect v-model="selectVal" label="默认区域" layout="horizontal" size="sm" :options="[{ value: 'sg', label: '新加坡' }, { value: 'jp', label: '东京' }]" />
        </UiSettingsSection>
      </div>
    </section>

    <!-- 3. Overlays -->
    <section v-else-if="family === 'overlays'" class="pg-stack">
      <UiPanel title="弹窗尺寸与模式（UiDialog · sm/md/lg/xl/full × default/confirm/form/media）" variant="outline">
        <div class="ui-actions">
          <UiButton variant="primary" @click="dialogSize = 'sm'; dialogVariant = 'confirm'; dialogOpen = true">sm · confirm 确认框</UiButton>
          <UiButton variant="secondary" @click="dialogSize = 'md'; dialogVariant = 'form'; dialogOpen = true">md · form 表单弹窗</UiButton>
          <UiButton variant="outline" @click="dialogSize = 'lg'; dialogVariant = 'default'; dialogOpen = true">lg · 宽弹窗</UiButton>
        </div>
        <UiDialog v-model:open="dialogOpen" :title="`UiDialog (${dialogSize} / ${dialogVariant})`" :size="dialogSize" :variant="dialogVariant">
          <p>按场景直接选 size 与 variant，自带标准焦点管理与 Esc/遮罩保护。</p>
          <template #footer>
            <UiButton variant="ghost" @click="dialogOpen = false">取消</UiButton>
            <UiButton variant="primary" @click="dialogOpen = false">确认</UiButton>
          </template>
        </UiDialog>
      </UiPanel>

      <UiPanel title="抽屉变体与下拉菜单（UiDrawer · docked/floating/sheet · UiDropdownMenu compact/glass）" variant="outline">
        <div class="ui-actions">
          <UiButton @click="drawerVariant = 'docked'; drawerSize = 'sm'; drawerOpen = true">docked · sm 贴边抽屉</UiButton>
          <UiButton variant="primary" @click="drawerVariant = 'floating'; drawerSize = 'md'; drawerOpen = true">floating · md 悬浮圆角抽屉</UiButton>
          <UiButton variant="secondary" @click="drawerVariant = 'sheet'; drawerSize = 'lg'; drawerOpen = true">sheet · lg 圆角侧抽屉</UiButton>
          <UiDropdownMenu
            density="compact"
            surface="glass"
            label="快捷操作"
            :items="[{ id: 'edit', label: '编辑节点' }, { id: 'restart', label: '平滑重启' }, { id: 'del', label: '删除', danger: true, separator: true }]"
          >
            <UiButton variant="outline">glass + compact 菜单</UiButton>
          </UiDropdownMenu>
        </div>
        <UiDrawer v-model:open="drawerOpen" :title="`UiDrawer (${drawerVariant} / ${drawerSize})`" :variant="drawerVariant" :size="drawerSize">
          <UiMetadataList
            label="抽屉详情"
            variant="striped"
            :items="[{ id: 'a', label: '模式', value: drawerVariant }, { id: 'b', label: '宽度档位', value: drawerSize }]"
          />
        </UiDrawer>
      </UiPanel>
    </section>

    <!-- 4. Feedback & Status -->
    <section v-else-if="family === 'feedback'" class="pg-stack">
      <UiPanel title="提示条 5 风格（UiAlert · soft / outline / solid / accent-bar / banner）" variant="outline">
        <div class="pg-stack">
          <UiAlert title="soft（默认柔和态）" description="常规页内上下文提示" tone="info" variant="soft" />
          <UiAlert title="outline（线框态）" description="白底细框，适合高密度表格上方" tone="success" variant="outline" />
          <UiAlert title="accent-bar（左侧强调色条）" description="异常状态与高优先警示" tone="warning" variant="accent-bar" />
          <UiAlert title="solid（高对比实心态）" description="阻断性全局故障提示" tone="danger" variant="solid" />
          <UiAlert title="banner（通栏横幅）" description="贴顶全局维护公告" tone="info" variant="banner" />
        </div>
      </UiPanel>

      <div class="pg-grid-2">
        <UiPanel title="空态 3 体量（UiEmptyState · page / card / inline）" variant="outline">
          <div class="pg-stack">
            <UiEmptyState title="inline · 嵌于卡片或子表" description="紧凑单行不占半屏" variant="inline" illustration="search" />
            <UiEmptyState title="card · 虚线框空态" description="适合仪表盘空模块" variant="card" illustration="empty" size="sm" />
          </div>
        </UiPanel>
        <UiPanel title="进度条 3 风格 × 4 粗细（UiProgress）" variant="outline">
          <div class="pg-stack">
            <UiProgress label="xs · bar" :value="68" size="xs" variant="bar" />
            <UiProgress label="sm · segmented" :value="54" size="sm" variant="segmented" />
            <UiProgress label="lg · striped" :value="82" size="lg" variant="striped" />
          </div>
        </UiPanel>
      </div>

      <UiPanel title="长按确认与悬浮吸边交互（UiActionFeedbackButton · hold / fab-extend / fab-snap）" variant="outline">
        <div class="pg-row-align">
          <UiActionFeedbackButton variant="hold" label="长按 0.7s 确认" :sound="tactileSound" />
          <UiActionFeedbackButton variant="fab-extend" label="新建文档" :sound="tactileSound" />
          <UiActionFeedbackButton
            variant="fab-snap"
            :edge="fabEdge"
            :label="`拖放吸边（当前：${fabEdge}）`"
            :sound="tactileSound"
            @edge-change="fabEdge = $event"
          />
          <UiSwitch v-model="tactileSound" label="触觉微音效（Web Audio）" />
        </div>
      </UiPanel>
    </section>

    <!-- 5. Shell & Navigation -->
    <section v-else-if="family === 'navigation'" class="pg-stack">
      <UiPanel title="顶栏与页头变体（UiTopbar · UiPageHeader · UiBreadcrumbs · UiTabs）" variant="outline">
        <div class="pg-stack">
          <UiTopbar title="floating-pill 悬浮顶栏" subtitle="现代 SaaS / 桌面端" variant="floating-pill" />
          <UiPageHeader title="compact 紧凑页头" variant="compact">
            <template #actions><UiButton size="sm" variant="primary">新建规则</UiButton></template>
          </UiPageHeader>
          <UiPageHeader title="hero 展示页头" eyebrow="SYSTEM OVERVIEW" variant="hero" />
          <div class="pg-grid-3">
            <UiBreadcrumbs variant="slash" :items="[{ label: '首页', href: '#' }, { label: '集群' }, { label: '新加坡' }]" />
            <UiBreadcrumbs variant="chevron" :items="[{ label: '首页', href: '#' }, { label: '集群' }, { label: '新加坡' }]" />
            <UiBreadcrumbs variant="pill-back" :items="[{ label: '返回列表', href: '#' }, { label: '新加坡节点' }]" />
          </div>
          <div class="pg-grid-3">
            <UiTabs v-model="tabDemo" variant="line" label="线型页签" hide-panels :items="[{ value: 'overview', label: '概览' }, { value: 'logs', label: '日志' }]" />
            <UiTabs v-model="tabDemo" variant="segment" label="分段页签" hide-panels :items="[{ value: 'overview', label: '概览' }, { value: 'logs', label: '日志' }]" />
            <UiTabs v-model="tabDemo" variant="folder" label="文件夹页签" hide-panels :items="[{ value: 'overview', label: '概览' }, { value: 'logs', label: '日志' }]" />
          </div>
        </div>
      </UiPanel>

      <UiPanel title="底部动态导航栏：按住透镜/墨滴左右跟手滑动 + 可选微音效（UiBottomNav）" variant="outline">
        <template #actions>
          <div class="ui-actions">
            <UiButton
              v-for="v in (['frosted-lens', 'ink-metaball', 'elastic-line', 'spotlight', 'split-island', 'drawer-bookmark'] as const)"
              :key="v"
              size="sm"
              :variant="bottomNavVariant === v ? 'primary' : 'secondary'"
              @click="bottomNavVariant = v"
            >
              {{ v }}
            </UiButton>
          </div>
        </template>
        <div class="pg-stack">
          <UiSwitch v-model="tactileSound" label="开启触觉微音效（sound）" />
          <UiBottomNav
            v-model="bottomNavActive"
            :items="bottomNavItems"
            :variant="bottomNavVariant"
            :sound="tactileSound"
            label="动态底部导航演示"
          />
        </div>
      </UiPanel>
    </section>

    <!-- 6. Cards & Metrics -->
    <section v-else-if="family === 'cards'" class="pg-stack">
      <div class="pg-grid-4">
        <UiPanel title="elevated（默认）" variant="elevated" padding="sm">标准带阴影表面</UiPanel>
        <UiPanel title="outline（线框）" variant="outline" padding="sm">纯细线无阴影</UiPanel>
        <UiPanel title="soft（柔和底）" variant="soft" padding="sm">次级分区承托</UiPanel>
        <UiCraftCard variant="glass" padding="sm"><strong>UiCraftCard · glass</strong></UiCraftCard>
      </div>
      <div class="pg-grid-3">
        <UiStatCard label="可用余额" prefix="$" value="41,366.60" delta="+12.4%" delta-tone="success" variant="kpi" synced-at="12:33 同步" />
        <UiStatCard label="月度配额" value="74%" variant="quota" :sub-metrics="[{ label: '缓存命中', value: '82%' }]" synced-at="12:30 刷新" />
        <UiStatCard label="旗舰主指标" value="99.98%" variant="hero" emphasis="primary" :sparkline="[94, 96, 98, 97, 99, 100]" />
      </div>
      <UiPanel title="摘要列表 4 风格（UiMetadataList · grid / striped / inline / compact）" variant="outline">
        <UiMetadataList
          label="节点元数据"
          variant="inline"
          :items="[{ id: '1', label: '区域', value: 'ap-southeast-1' }, { id: '2', label: '版本', value: 'v27.102.5' }, { id: '3', label: '可用性', value: '99.98%' }]"
        />
      </UiPanel>
    </section>

    <!-- 7. Charts -->
    <section v-else-if="family === 'charts'" class="pg-grid-3">
      <UiChartCard title="UiChartCard · card" subtitle="独立图表卡" chrome="card" size="sm">
        <UiTrendChart :labels="trendLabels" :series="trendSeries" chrome="embedded" />
      </UiChartCard>
      <UiMetricBarChart :items="barItems" chrome="card" />
      <UiKineticRing :slices="ringSlices" center-label="节点分布" chrome="card" size="sm" />
    </section>

    <!-- 8. AI & Auth -->
    <section v-else class="pg-stack">
      <div class="pg-grid-2">
        <UiPanel title="对话消息风格（UiChatMessage · bubble vs document）" variant="outline">
          <div class="pg-stack">
            <UiChatMessage role="user" author="我" variant="bubble">帮我检查今天集群状态</UiChatMessage>
            <UiChatMessage role="assistant" author="助手" variant="document">document 模式去气泡，适合长文、代码与表格输出。</UiChatMessage>
          </div>
        </UiPanel>
        <UiPanel title="输入器风格（UiAiComposer · floating-pill / compact）" variant="outline">
          <div class="pg-stack">
            <UiAiComposer v-model="composerText" variant="floating-pill" placeholder="floating-pill 悬浮胶囊输入…" />
            <UiAiComposer v-model="composerText" variant="compact" placeholder="compact 侧栏/桌宠紧凑输入…" />
          </div>
        </UiPanel>
      </div>
      <UiPanel title="登录页骨架（UiAuthLayout · split / centered / minimal / glass-stage）" variant="outline">
        <template #actions>
          <div class="ui-actions">
            <UiButton
              v-for="v in (['split', 'centered', 'minimal', 'glass-stage'] as const)"
              :key="v"
              size="sm"
              :variant="authVariant === v ? 'primary' : 'secondary'"
              @click="authVariant = v"
            >
              {{ v }}
            </UiButton>
          </div>
        </template>
        <UiAuthLayout :variant="authVariant" label="登录布局演示">
          <template #visual>
            <div class="pg-auth-visual"><strong>品牌视觉舞台</strong></div>
          </template>
          <div class="pg-stack">
            <strong>账号登录（{{ authVariant }}）</strong>
            <UiInput v-model="inputVal" label="邮箱或账号" size="sm" />
            <UiButton variant="primary" size="sm">继续</UiButton>
          </div>
        </UiAuthLayout>
      </UiPanel>
    </section>
  </div>
</template>

<style scoped>
.pattern-gallery { display: grid; gap: var(--ui-space-5); }
.pg-hero {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--ui-space-4);
  padding: var(--ui-space-5);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-panel-radius);
  background: var(--ui-surface);
}
.pg-eyebrow { font-size: var(--ui-font-micro); color: var(--ui-muted); letter-spacing: 0.08em; }
.pg-hero-copy h2 { margin: var(--ui-space-1) 0; font-size: var(--ui-font-xl); }
.pg-hero-copy p { margin: 0; font-size: var(--ui-font-small); color: var(--ui-muted); }
.pg-controls { display: flex; flex-wrap: wrap; gap: var(--ui-space-3); align-items: center; }
.pg-stack { display: grid; gap: var(--ui-space-4); min-width: 0; }
.pg-grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: var(--ui-space-4); }
.pg-grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: var(--ui-space-4); }
.pg-grid-4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: var(--ui-space-3); }
.pg-row-align { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ui-space-3); margin-top: var(--ui-space-3); }
.pg-auth-visual {
  display: grid;
  place-items: center;
  min-height: 160px;
  border-radius: var(--ui-panel-radius);
  background: var(--ui-soft);
  border: 1px solid var(--ui-border);
}
</style>
