import { createDiagramViewer } from '../../../jam-archify/assets/viewer.jaml.mjs';
import { computeWaterfallLayout, waterfallHeader, waterfallAxis, waterfallSpanRow } from '../../../jam-archify/assets/diagram-builders.mjs';

const rawSpans = [
    { id: 'wf-run', semId: 'run', label: '本次会话运行（示意总览）', startMs: 0, durationMs: 600000, kind: 'request', service: 'session-orchestrator', indent: 0, hasChildren: true, detail: '全部时长均为示意估算，未采集实测耗时' },
    { id: 'wf-t1', semId: 't1', label: 'T1 需求澄清', startMs: 0, durationMs: 60000, kind: 'service', service: 'session-orchestrator', parentId: 'run', indent: 1, hasChildren: true, detail: '示意 1 分钟' },
    { id: 'wf-t1a', semId: 't1a', label: '提出建看板需求', startMs: 0, durationMs: 20000, kind: 'request', service: 'session-orchestrator', parentId: 't1', indent: 2, detail: '示意' },
    { id: 'wf-t1b', semId: 't1b', label: '回复 Surprise me 触发构建', startMs: 20000, durationMs: 40000, kind: 'service', service: 'session-orchestrator', parentId: 't1', indent: 2, detail: '示意' },
    { id: 'wf-t2', semId: 't2', label: 'T2 初版看板 ops-pulse v1.0', startMs: 60000, durationMs: 150000, kind: 'service', service: 'ui-composer', parentId: 'run', indent: 1, hasChildren: true, detail: '示意 2.5 分钟' },
    { id: 'wf-t2a', semId: 't2a', label: '设计结构与示例数据', startMs: 60000, durationMs: 50000, kind: 'database', service: 'ui-composer', parentId: 't2', indent: 2, detail: '示意' },
    { id: 'wf-t2b', semId: 't2b', label: '渲染 KPI 与三张图表', startMs: 110000, durationMs: 60000, kind: 'service', service: 'ui-composer', parentId: 't2', indent: 2, detail: '示意' },
    { id: 'wf-t2c', semId: 't2c', label: '生成服务健康表格与待办', startMs: 170000, durationMs: 40000, kind: 'cache', service: 'ui-composer', parentId: 't2', indent: 2, detail: '示意' },
    { id: 'wf-t3', semId: 't3', label: 'T3 环形图方案对比', startMs: 210000, durationMs: 100000, kind: 'service', service: 'chart-gallery', parentId: 'run', indent: 1, hasChildren: true, detail: '示意' },
    { id: 'wf-t3a', semId: 't3a', label: '渲染四种环形图方案画廊', startMs: 210000, durationMs: 50000, kind: 'service', service: 'chart-gallery', parentId: 't3', indent: 2, detail: '示意' },
    { id: 'wf-t3b', semId: 't3b', label: '用户选定方案 3', startMs: 260000, durationMs: 15000, kind: 'queue', service: 'chart-gallery', parentId: 't3', indent: 2, detail: '示意' },
    { id: 'wf-t3c', semId: 't3c', label: '回写中心总数环形图（patch 1）', startMs: 275000, durationMs: 35000, kind: 'cache', service: 'chart-gallery', parentId: 't3', indent: 2, detail: '示意' },
    { id: 'wf-t4', semId: 't4', label: 'T4 布局压缩修复', startMs: 310000, durationMs: 120000, kind: 'critical', service: 'layout-debugger', parentId: 'run', indent: 1, hasChildren: true, status: 'error', detail: '示意 · 布局重叠诊断与修复' },
    { id: 'wf-t4a', semId: 't4a', label: '检查布局异常与重叠', startMs: 310000, durationMs: 40000, kind: 'critical', service: 'layout-debugger', parentId: 't4', indent: 2, status: 'error', detail: '示意' },
    { id: 'wf-t4b', semId: 't4b', label: '预演紧凑布局补丁', startMs: 350000, durationMs: 35000, kind: 'service', service: 'layout-debugger', parentId: 't4', indent: 2, detail: '示意' },
    { id: 'wf-t4c', semId: 't4c', label: '应用 patch 2 并折叠待办', startMs: 385000, durationMs: 45000, kind: 'cache', service: 'layout-debugger', parentId: 't4', indent: 2, detail: '示意' },
    { id: 'wf-t5', semId: 't5', label: 'T5 Zest 表格文档问答与演示', startMs: 430000, durationMs: 130000, kind: 'database', service: 'docs-verifier', parentId: 'run', indent: 1, hasChildren: true, detail: '示意' },
    { id: 'wf-t5a', semId: 't5a', label: '查证 control keys 与 data 参数', startMs: 430000, durationMs: 50000, kind: 'database', service: 'docs-verifier', parentId: 't5', indent: 2, detail: '示意' },
    { id: 'wf-t5b', semId: 't5b', label: '生成可交互工单表格演示', startMs: 480000, durationMs: 80000, kind: 'span', service: 'docs-verifier', parentId: 't5', indent: 2, detail: '示意' },
    { id: 'wf-t6', semId: 't6', label: 'T6 DSH 间消息桥接确认', startMs: 560000, durationMs: 40000, kind: 'queue', service: 'bridge-sync', parentId: 'run', indent: 1, detail: '示意' },
    { id: 'wf-t7', semId: 't7', label: 'T7 当前瀑布图请求（进行中）', startMs: 600000, durationMs: 0, kind: 'span', service: 'session-orchestrator', parentId: 'run', indent: 1, status: 'incomplete', open: true, detail: '时长未知：请求尚未结束，未编造数值' }
];

const layout = computeWaterfallLayout({
    spans: rawSpans,
    totalMs: 600000,
    axisWidth: 680,
    rowH: 26,
    rowStep: 32,
    topOffset: 94,
    unit: 's',
    locale: 'zh-CN',
    bottomPad: 62
});

const connections = [];

export const sessionWaterfallDiagram = {
    id: 'session-run-waterfall',
    label: '看板会话运行瀑布图（21-span CJK）',
    type: 'waterfall',
    connections,
    chapters: [
        {
            id: 'session-phases',
            label: '看板构建全链路阶段',
            note: 'T1–T6 示意耗时与 T7 进行中（未知时长）',
            stops: ['run', 't2', 't4', 't5', 't7']
        }
    ],
    canvas: {
        type: 'container',
        id: 'session-waterfall-canvas',
        styles: ['color.default', 'background.default', Styles.interact.panNZoom({ minScale: 0.35, maxScale: 2.5 })],
        style: { position: 'relative', width: `${layout.canvasWidth}px`, height: `${layout.canvasHeight}px`, overflow: 'hidden' },
        components: [
            waterfallHeader({
                id: 'session-wf-header',
                left: layout.labelLeft,
                top: 20,
                width: layout.canvasWidth - layout.labelLeft * 2,
                title: '看板会话运行瀑布图（session-4c06fa0e）',
                evidence: 'illustrative',
                totalMs: layout.totalMs,
                unit: layout.unit,
                locale: 'zh-CN'
            }),
            waterfallAxis({
                id: 'session-wf-axis',
                left: layout.axisLeft,
                top: layout.axisTop,
                width: layout.axisWidth,
                height: layout.axisHeight,
                totalMs: layout.totalMs,
                stepMs: 60000,
                unit: layout.unit
            }),
            ...layout.rows.flatMap((row) =>
                waterfallSpanRow({
                    ...row,
                    totalMs: layout.totalMs,
                    labelLeft: layout.labelLeft,
                    axisLeft: layout.axisLeft,
                    axisWidth: layout.axisWidth,
                    rowWidth: layout.canvasWidth - layout.labelLeft,
                    unit: layout.unit,
                    locale: 'zh-CN'
                })
            )
        ]
    }
};

export const diagrams = [sessionWaterfallDiagram];
export default createDiagramViewer({
    id: 'archify-session-waterfall-viewer',
    title: '看板会话运行瀑布图（session-4c06fa0e）',
    locale: 'zh-CN',
    diagrams
});
