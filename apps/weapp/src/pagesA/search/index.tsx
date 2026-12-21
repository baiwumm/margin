/**
 * 搜索页（M4 步 7；requirements §6.2 分包 A，对应站点 /search——design §9：
 * Pagefind UI 不做，端上双层检索页，皮按 margin 终端语言自绘）。
 *
 * 状态机：未输入（历史 chips + 提示）→ <2 字（titles 层实时）→ ≥2 字（双层，
 * terms 首次懒加载 376KB，水位 >90% 时第二层缺席照常出 titles 结果）→ 无结果空态。
 * 结果卡复用 PostCard（highlight 可选 prop，缺省渲染与旧版一致）；与 posts index
 * 按 slug 合出日期/阅读时长；拼音命中出「拼音」标识、仅正文命中出「正文」标识。
 * 查询即输即搜：检索计算真语料基准 <1ms，但渲染不是（单字命中可达 83 张卡）——
 * 输入 150ms 防抖、结果先渲前 30 条 +「加载更多」（M4 / P1-4）；计数仍展示完整命中数。
 * 确认或点结果时记历史。
 */
import { Input, Text, View } from "@tarojs/components";
import { usePageScroll } from "@tarojs/taro";
import { useEffect, useMemo, useState } from "react";

import PageBackdrop from "@/components/deco/PageBackdrop";
import PostCard from "@/components/business/PostCard";
import SubNavBar from "@/components/NavBar/SubNavBar";
import { navAlpha } from "@/components/NavBar/NavBar";
import { useManifest } from "@/hooks/useManifest";
import { usePostsIndex } from "@/hooks/useCollection";
import { useRootClass } from "@/hooks/useTheme";
import { getSearchTerms, getSearchTitles } from "@/services/api/collections";
import {
  addSearchHistory,
  clearSearchHistory,
  getSearchHistory,
  hydrateSearchHistory,
  subscribeSearchHistory,
 SEARCH_HISTORY_KEY } from "@/utils/searchHistory";
import { queryTokens, searchAll } from "@/utils/search";
import { readCache } from "@/services/cache";
import type {
  PostMeta,
  SearchTermsPayload,
  SearchTitlesPayload,
} from "@/types/api";
import { navigatePage } from "@/utils/nav";
import "./index.scss";

/** 渲染切片每页条数（M4 / P1-4） */
const RESULT_PAGE = 30;

export default function SearchPage() {
  const rootCls = useRootClass();
  const { manifest } = useManifest();
  const buildId = manifest?.buildId ?? null;
  const { data: posts, failed, retry } = usePostsIndex(buildId);
  const [query, setQuery] = useState("");
  const [titles, setTitles] = useState<SearchTitlesPayload | null>(null);
  const [terms, setTerms] = useState<SearchTermsPayload["terms"] | null>(null);
  const [termsState, setTermsState] = useState<
    "idle" | "loading" | "ready" | "unavailable"
  >("idle");
  const [history, setHistory] = useState<string[]>(getSearchHistory());
  const [alpha, setAlpha] = useState(0);
  usePageScroll(p => setAlpha(navAlpha(p.scrollTop)));

  useEffect(() => {
    if (!buildId) return;
    getSearchTitles(buildId, setTitles);
  }, [buildId]);

  // 惰性水合历史（不占冷启动预算）
  useEffect(() => {
    void readCache(SEARCH_HISTORY_KEY).then(hydrateSearchHistory);
    return subscribeSearchHistory(setHistory);
  }, []);

  const norm = query.trim();
  // 防抖查询（M4 / P1-4）：检索 <1ms 但每键整页 diff + setData 掉帧，延后 150ms 渲染；
  // 输入框 value 仍用 query（打字不掉字），只有结果跟随 debounced
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebounced(norm), 150);
    return () => clearTimeout(t);
  }, [norm]);
  const tokens = useMemo(() => queryTokens(debounced), [debounced]);
  /** 高亮词 = 完整短语优先（整词命中优先于 bigram 局部），tokens 兜底 */
  const hlTokens = useMemo(() => {
    if (!debounced) return [];
    return [...new Set([debounced.toLowerCase(), ...tokens])];
  }, [debounced, tokens]);

  const results = useMemo(() => {
    if (!titles || !debounced) return [];
    // terms 只在 ≥2 字且已就绪时参与（水位缺席 = titles 层兜底）
    return searchAll(debounced, titles.docs, terms ?? undefined);
  }, [titles, terms, debounced]);

  /** 渲染切片（M4 / P1-4）：单字命中可达 83 张卡，先渲 30 条，「加载更多」续页；计数不截断 */
  const [shown, setShown] = useState(RESULT_PAGE);
  useEffect(() => setShown(RESULT_PAGE), [debounced]);
  const visibleResults = useMemo(() => results.slice(0, shown), [results, shown]);

  /** ≥2 字且 terms 还没就绪 ⇒ 触发首次懒加载（一次性 376KB，水位守卫在 service 层）；
   *  触发依 debounced（防抖后），避免打字过程中每键重跑 */
  useEffect(() => {
    if (!buildId || debounced.trim().length < 2 || termsState !== "idle") return;
    setTermsState("loading");
    getSearchTerms(buildId, payload => {
      setTerms(payload.terms);
      setTermsState("ready");
    });
  }, [buildId, debounced, termsState]);

  /** 兑底定时器独立 effect（L5）：原实现依赖 termsState，idle → loading 一提交
   *  就重跑、cleanup 清掉刚武装的定时器，8 秒兑底永不触发（全文层不可用分支不可达） */
  useEffect(() => {
    if (termsState !== "loading") return;
    const timer = setTimeout(() => setTermsState("unavailable"), 8000);
    return () => clearTimeout(timer);
  }, [termsState]);

  const remember = (q: string) => {
    if (q.trim()) addSearchHistory(q);
  };

  const byslug = useMemo(() => {
    const m = new Map<string, PostMeta>();
    for (const p of posts ?? []) m.set(p.slug, p);
    return m;
  }, [posts]);

  return (
    <View className={`page page-bg ${rootCls}`}>
      <PageBackdrop />
      <SubNavBar title='搜索' alpha={alpha} />
      <View className='page-body search'>
        {/* 终端风输入行：~ /search $ */}
        <View className='search-box'>
          <Text className='search-prompt'>~ /search $</Text>
          <Input
            className='search-input'
            type='text'
            value={query}
            focus
            confirmType='search'
            placeholder='标题、标签或正文里的词'
            placeholderClass='search-placeholder'
            onInput={e => setQuery(e.detail.value)}
            onConfirm={() => remember(query)}
          />
          {query ? (
            <Text
              className='search-clear'
              onClick={() => setQuery("")}
            >
              ✕
            </Text>
          ) : null}
        </View>

        {/* 未输入：历史 + 提示 */}
        {!norm ? (
          <View className='search-idle'>
            {history.length > 0 ? (
              <View className='search-hist'>
                <View className='search-hist-head'>
                  <Text className='search-hist-title'>最近搜索</Text>
                  <Text
                    className='search-hist-clear'
                    onClick={() => clearSearchHistory()}
                  >
                    清空
                  </Text>
                </View>
                <View className='search-hist-chips'>
                  {history.map(h => (
                    <Text
                      key={h}
                      className='search-chip'
                      onClick={() => {
                        setQuery(h);
                        remember(h);
                      }}
                    >
                      {h}
                    </Text>
                  ))}
                </View>
              </View>
            ) : null}
            <View className='empty'>
              <Text className='empty-title'>~ /search --ready</Text>
              <Text className='empty-desc'>
                即输即搜：标题、标签、摘要、小标题、拼音与正文全文
              </Text>
            </View>
          </View>
        ) : results.length === 0 && titles !== null ? (
          /* 无结果空态（titles 已到达才判，加载中不误报） */
          <View className='empty'>
            <Text className='empty-title'>没有找到与「{norm}」相关的内容</Text>
            <Text className='empty-desc'>换个更短的关键词试试？</Text>
          </View>
        ) : failed && posts === null ? (
          /* 集合层失败态（M3 / P1-1）：posts index 超时未到；检索可先用 titles 层，不阻塞输入 */
          <View className='empty'>
            <Text className='empty-title'>文章索引没能加载出来</Text>
            <Text className='empty-desc'>可以先用标题检索，或稍后重试全文数据。</Text>
            <View
              className='empty-retry'
              hoverClass='row-press'
              hoverStayTime={80}
              onClick={retry}
            >
              重试
            </View>
          </View>
        ) : titles !== null ? (
          /* 结果列表（含加载中：titles 未到先不出列表） */
            <View className='search-results'>
              <View className='search-meta'>
                <Text className='search-meta-text'>
                  {results.length} 条结果
                  {termsState === "loading"
                    ? " · 正在载入全文索引…"
                    : termsState === "unavailable"
                      ? " · 全文层不可用（存储水位）"
                      : ""}
                </Text>
              </View>
              <View className='post-list'>
                {visibleResults.map(r => {
                  const meta = byslug.get(r.doc.slug);
                  return (
                    <View key={r.doc.slug}>
                      {(r.viaPinyin || r.viaBody) && (
                        <View className='search-badges'>
                          {r.viaPinyin ? (
                            <Text className='search-badge'>拼音</Text>
                          ) : null}
                          {r.viaBody ? (
                            <Text className='search-badge'>正文</Text>
                          ) : null}
                        </View>
                      )}
                      {meta ? (
                        <PostCard post={meta} highlightTokens={hlTokens} />
                      ) : (
                        /* posts index 未到/缺项的兜底行（罕见：同语料同源） */
                        <View
                          className='post-card card'
                          hoverClass='card-press'
                          hoverStayTime={80}
                          onClick={() => {
                            remember(query);
                            navigatePage(`/pagesA/post/detail?slug=${encodeURIComponent(r.doc.slug)}`);
                          }}
                        >
                          <Text className='post-card-title'>{r.doc.title}</Text>
                          <Text className='post-card-desc'>{r.doc.desc}</Text>
                        </View>
                      )}
                    </View>
                  );
                })}
                {results.length > shown ? (
                  <View
                    className='search-more'
                    hoverClass='row-press'
                    hoverStayTime={80}
                    onClick={() => setShown(n => n + RESULT_PAGE)}
                  >
                    <Text className='search-more-text'>
                      加载更多（已示 {shown} / {results.length}）
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
        ) : (
          <Text className='search-loading'>加载中…</Text>
        )}
      </View>
    </View>
  );
}
