// 合成预览数据（非真实文章、非真实统计）：仅服务 requirements.md §3.1 的首页 UI 预览阶段。
// 接入 blog 集合与真实画廊/项目数据源时删除本文件，并改由 src/lib/content/posts.ts 与集合查询供数。
import type { BlogPostLike } from "./posts.ts";

function buildPreviewBody(topic: string, repeats: number): string {
  const paragraph = `${topic}。这一小节关注具体取舍背后的约束条件，记录方案比较时的上下文、验证步骤与边界情况，方便日后再回看当时为什么这样决定。`;
  const blocks = Array.from({ length: repeats }, () => paragraph);
  return [
    ...blocks.slice(0, 3),
    `[延伸阅读：静态站点指南](https://example.com/static-guide)`,
    "```ts",
    "const ignoredCodeToken = '不应计入阅读时长';",
    "```",
    ...blocks.slice(3),
  ].join("\n\n");
}

export const PREVIEW_HOME_POSTS: readonly BlogPostLike[] = [
  {
    slug: "preview-featured-01",
    featured: true,
    title: "把博客从动态后台迁回静态生成：一次关于长期维护的取舍",
    description:
      "这篇文章记录博客迁回静态生成的过程，聊聊阅读动线、纸面排版与长期维护的取舍。",
    pubDatetime: new Date("2026-12-18T09:30:00+08:00"),
    modDatetime: new Date("2026-12-28T20:15:00+08:00"),
    tags: ["Astro", "静态站点"],
    body: buildPreviewBody(
      "把站点迁回静态构建时最先需要确认的是读者的阅读路径是否被缩短",
      18,
    ),
  },
  {
    slug: "preview-featured-02",
    featured: true,
    title: "组件状态应该放在 CSS 里，还是交给 JavaScript 管理？",
    description:
      "这篇文章用主题切换、弹层开合与减少动态效果三个例子，比较类名驱动和脚本内联样式各自的边界。",
    pubDatetime: new Date("2026-12-25T10:00:00+08:00"),
    tags: ["CSS", "交互设计"],
    body: buildPreviewBody(
      "组件状态拆分的关键在于区分视觉状态和副作用状态",
      12,
    ),
  },
  {
    slug: "preview-note-26",
    title: "全局统一 Maple Mono CN 后，字重与灰度层级该怎么定",
    description:
      "这篇文章对照浅纸与暖咖啡两套底色，记录等宽字体在标题、正文与次级说明中的灰度与对比度调整。",
    pubDatetime: new Date("2026-12-26T08:20:00+08:00"),
    tags: ["字体", "Maple Mono"],
    body: buildPreviewBody("字重对比在小字号屏幕上比桌面截图更容易被低估", 10),
  },
  {
    slug: "preview-note-27",
    title: "一次只动 transform 与 opacity 的弹层动效改造记录",
    description:
      "这篇文章梳理了 dialog 从打开到可打断关闭的完整状态机，重点处理焦点归还、滚动锁和 transitionend 兜底计时。",
    pubDatetime: new Date("2026-12-21T09:00:00+08:00"),
    modDatetime: new Date("2026-12-27T11:20:00+08:00"),
    tags: ["动效", "Web API"],
    body: buildPreviewBody(
      "弹层退出动画必须允许被连续按键或重新打开动作打断",
      16,
    ),
  },
  {
    slug: "preview-note-24",
    title: "为什么我不再给个人站点加音乐播放器、技能跑马灯和倒计时",
    description:
      "这篇文章写下做减法的理由：当装饰组件开始争抢注意力时，删掉它们比继续打磨参数更接近设计目标。",
    pubDatetime: new Date("2026-12-24T14:00:00+08:00"),
    tags: ["独立博客"],
    body: buildPreviewBody(
      "首页的注意力预算应该优先留给标题、摘要和正文入口",
      14,
    ),
  },
  {
    slug: "preview-note-23",
    title: "界面导航中文化之后，命令名与框架专名该怎么保留原文",
    description:
      "这篇文章记录界面文案统一中文后的取舍：导航、按钮与提示回到自然中文，命令名与框架专名保留原文。",
    pubDatetime: new Date("2026-12-23T19:40:00+08:00"),
    tags: ["文案", "排版"],
    body: buildPreviewBody("术语一致性比单纯追求全中文或全英文更重要", 8),
  },
  {
    slug: "preview-note-20",
    title: "从零搭一套暖纸色板：纸底、墨色、朱批与深色的暖咖啡",
    description:
      "这篇文章记录色彩 token 从浅色纸面映射到深色暖咖啡的过程，并核对正文、次级说明与链接的对比度下限。",
    pubDatetime: new Date("2026-12-20T11:10:00+08:00"),
    tags: ["色彩", "CSS"],
    body: buildPreviewBody(
      "深色模式不是把浅色模式简单反相而是重新选择纸面材质",
      22,
    ),
  },
  {
    slug: "preview-note-17",
    title: "View Transitions 下的脚本生命周期：怎样避免重复绑定和滚动锁泄漏",
    description:
      "这篇文章从一次菜单无法滚动的问题出发，梳理 page-load 初始化、signal 清理与引用计数锁的配合方式。",
    pubDatetime: new Date("2026-12-17T16:30:00+08:00"),
    tags: ["Astro", "TypeScript"],
    body: buildPreviewBody(
      "跨页生命周期里最容易遗漏的是异步计时器与全局键盘监听",
      26,
    ),
  },
  {
    slug: "preview-note-12",
    title: "不用重型框架组件，只凭 Astro 与原生 dialog 能走多远",
    description:
      "这篇文章记录用服务端组件和原生浏览器能力组合页面交互的实践，看看代码量能压到什么程度。",
    pubDatetime: new Date("2026-12-12T10:30:00+08:00"),
    tags: ["Astro", "组件化"],
    body: buildPreviewBody(
      "原生 dialog 已经内置了焦点圈定与顶层 Esc 分发能力",
      7,
    ),
  },
  {
    slug: "preview-note-02",
    title: "把写作环境收拾干净：从零散草稿到一条稳定的发布链路",
    description:
      "这篇文章回顾写作与发布流程里最容易中断的几个环节，以及哪些检查值得交给脚本自动完成。",
    pubDatetime: new Date("2026-12-02T08:00:00+08:00"),
    tags: ["写作"],
    body: buildPreviewBody("稳定的发布链路应当让作者把注意力放在正文本身", 5),
  },
];

// 这两个计数同样是合成预览数字，刻意取与线上真实数据无关的整数以便一眼辨认。
export const PREVIEW_PORTAL_METRICS = {
  galleryPhotoCount: 48,
  projectCount: 6,
} as const;
