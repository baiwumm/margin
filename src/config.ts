/**
 * Env helper: prefer real process.env (platform env vars), fall back to
 * import.meta.env so values from the project's .env file also work.
 * Astro only injects .env into import.meta.env, not into process.env.
 */
export const getEnv = (key: string): string => {
  const procValue = (process.env as Record<string, string | undefined>)[key];
  if (procValue) return procValue;
  try {
    const metaValue = (import.meta.env as Record<string, unknown>)[key];
    return typeof metaValue === "string" ? metaValue : "";
  } catch {
    return "";
  }
};

export const SITE = {
  website: "https://www.baiwumm.com/",
  author: "白雾茫茫丶",
  profile: getEnv("PUBLIC_SOCIAL_GITHUB"), // set in .env
  desc: "边白 · 记录代码、思考与灵感",
  title: "Margin",
  ogImage: "og.png", // 非文章页分享卡：构建期动态生成的站点 OG（src/pages/og.png.ts）；文章页默认用每篇的动态 OG，frontmatter ogImage 优先
  lightAndDarkMode: true,
  postPerIndex: 6,
  postPerPage: 12,
  scheduledPostMargin: 15 * 60 * 1000, // 15 minutes
  showArchives: true,
  showGalleries: true,
  showMoments: true, // show moments (瞬间) page in navigation
  showProjects: true, // show projects page in navigation
  showFriends: true, // show friends (友链) page in navigation
  showAiUsage: true, // show AI usage page in the Explore menu (data from self-hosted token-usage snapshot)
  showGalleriesInIndex: true, // Show galleries in the general paginated list (only if showGalleries is true)
  showBackButton: true, // show back button in post detail
  copyNotice: true, // 复制正文（不少于 30 字）时，剪贴板自动追加版权声明与原文链接
  showRelatedPosts: true, // 在文章页底部按标签重合度展示「相关阅读」（构建期计算）
  readMode: true, // immersive reading mode on post pages (toggle with the `r` key)
  textToSpeech: true, // full-text read-aloud (Web Speech API) on post pages (toggle with the `l` key)
  showTagsInCards: true, // show tag pills at the bottom of post cards
  showCoverImages: false, // show cover images (OG) in post cards (requires pnpm build in dev mode)
  indexPostsGrid: false, // show recent/featured posts in grid layout on the home page (like /posts page)
  heroTerminalPrompt: {
    prefix: "~", // highlighted part on the left
    path: "/ready-to-go", // central prompt text
    suffix: "$", // terminal symbol on the right
  },
  backdropEffects: {
    cursorGlow: true, // cursor tracking with soft halo
    grain: true, // background visual noise layer
  },
  editPost: {
    enabled: false,
    text: "编辑本文",
    url: getEnv("PUBLIC_EDIT_POST_URL"), // set in .env
  },
  // Giscus comments (GitHub Discussions driven, zero backend, zero maintenance).
  // Discussions live in this very repo's Announcements category (migrated from
  // the dedicated margin-comments repo in 2026-12); repo values are public info.
  // repo / repoId / category / categoryId come from .env (generate at https://giscus.app).
  comments: {
    enabled: true, // set to true after PUBLIC_GISCUS_* are configured
    giscus: {
      repo: getEnv("PUBLIC_GISCUS_REPO"),
      repoId: getEnv("PUBLIC_GISCUS_REPO_ID"),
      category: getEnv("PUBLIC_GISCUS_CATEGORY"),
      categoryId: getEnv("PUBLIC_GISCUS_CATEGORY_ID"),
      mapping: "pathname",
      strict: "0",
      reactionsEnabled: "1",
      emitMetadata: "1",
      inputPosition: "top",
      lang: "zh-CN",
    },
  },
  dynamicOgImage: true,
  dir: "ltr", // "rtl" | "auto"
  lang: "zh-CN", // html lang code. Set this empty and default will be "en"
  timezone: "Asia/Shanghai", // Default global timezone (IANA format) https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
  // 备案信息，展示在页脚底部；置为空字符串可隐藏对应条目
  beian: {
    icp: "粤ICP备2023007649号-2", // 工信部 ICP 备案号，链接固定指向 beian.miit.gov.cn
    police: "粤公网安备44030402006402号", // 公安备案号，链接由其中数字自动生成
  },
  introAudio: {
    enabled: true, // show/hide intro player in home and compact player while navigating
    // src: path to file (relative to /public or absolute URL). Example: "/intro.mp3" or "https://example.com/stream"
    src: "https://fluxfm.streamabc.net/flx-chillhop-mp3-128-8581707",
    // src: "/audio/intro-web.mp3",
    isStream: true, // true for radio/live stream URLs (example: https://fluxfm.streamabc.net/flx-chillhop-mp3-128-8581707)
    label: "LOFI", // display label in player
    duration: 30, // duration in seconds (used for local files, ignored on streams)
  },
} as const;
