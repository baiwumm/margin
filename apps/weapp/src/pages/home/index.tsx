/**
 * 首页（design.md §3 首屏结构，margin index.astro 同构）：
 * 终端徽章（~/ready-to-go $）→ glow 渐变大标题 → 描述行 → 作者 + 社交行
 * （虚线下划线，点击复制链接 = D8 外链口径）→ FEATURED（★ + featured 琥珀
 * tint 卡）→ RECENT（[n/m] 等宽计数 + 纯文字卡）→ 「查看全部文章」outline
 * CTA。无 banner 图、无搜索胶囊、无公告条（margin 首页无对应物，Q 待定）；
 * 文章卡无图（站点 showCoverImages:false 一致）。
 * 数据接线：useManifest / useSiteData / usePostsIndex 原样；端上切片上拉加载。
 * D50：mount 时 warmFirstScreen —— site/index 的 URL 不带 buildId，与 manifest 版本
 * 比对同时发起（tab 页 launch 即挂载、切 tab 不重走；写完缓存键订阅侧即读即渲）。
 * 步 7：warmSearchTitles 在同一 mount 后台预热检索第一层（46.3KB 不进首屏关键路径）。
 */
import { View, Text } from "@tarojs/components";
import { useEffect, useMemo, useState } from "react";
import Taro, { useDidShow, usePageScroll, useReachBottom } from "@tarojs/taro";

import NavBar, { navAlpha } from "@/components/NavBar/NavBar";
import PageBackdrop from "@/components/deco/PageBackdrop";
import TerminalBadge from "@/components/deco/TerminalBadge";
import SectionTitle from "@/components/deco/SectionTitle";
import { usePostsIndex, useSiteData } from "@/hooks/useCollection";
import { warmFirstScreen, warmSearchTitles } from "@/services/api/collections";
import { useManifest } from "@/hooks/useManifest";
import { useRootClass } from "@/hooks/useTheme";
import { setSelectedTab } from "@/custom-tab-bar/store";
import { archiveUrl } from "@/utils/routes";
import PostCard from "@/components/business/PostCard";
import type { PostMeta } from "@/types/api";
import { navigatePage } from "@/utils/nav";
import "./home.scss";

/** RECENT 初始片量 = margin SITE.postPerIndex */
const PAGE_SIZE = 6;

export default function Home() {
  const rootCls = useRootClass();
  // 同步 tabBar 选中态（组件内不可用页面级 hook）
  useDidShow(() => setSelectedTab(0));
  // D50：首屏 site/index 与 manifest 并发 —— 与 useManifest 的 bootstrap 同一 flush
  // 出发，冷启动首屏账从「manifest RTT + max(site,index)」变成三者取 max
  useEffect(() => {
    void warmFirstScreen();
    // 步 7：检索第一层后台预热（不在 Promise.all 里——46.3KB 慢网也不得拖首屏取数）
    void warmSearchTitles();
  }, []);
  const { manifest, loading, retry: retryManifest } = useManifest();
  const buildId = manifest?.buildId ?? null;
  const siteState = useSiteData(buildId);
  const postsState = usePostsIndex(buildId);
  const site = siteState.data;
  const posts = postsState.data;
  // 导航滚动渐显（0.05 档量化，控制重渲染频率）
  const [alpha, setAlpha] = useState(0);
  usePageScroll(p => setAlpha(navAlpha(p.scrollTop)));

  // A1：首屏数据渲染完成打点（首个列表数据到达即视为可交互）
  /** FEATURED / RECENT 分流 = margin index.astro（featured 置前，其余按时间序） */
  const { featured, recent } = useMemo(() => {
    const byTime = (a: PostMeta, b: PostMeta) =>
      new Date(b.pubDatetime).getTime() - new Date(a.pubDatetime).getTime();
    const list = [...(posts ?? [])].sort(byTime);
    return {
      featured: list.filter(p => p.featured),
      recent: list.filter(p => !p.featured),
    };
  }, [posts]);

  const [limit, setLimit] = useState(PAGE_SIZE);
  useReachBottom(() => setLimit(n => Math.min(n + PAGE_SIZE, recent.length)));
  const recentSlice = useMemo(() => recent.slice(0, limit), [recent, limit]);

  const copyLink = (url: string) => {
    // D8 外链口径：个人主体无 web-view，外链一律复制剪贴板
    void Taro.setClipboardData({ data: url });
  };

  if (loading && !site) {
    return <View className={`page page-bg ${rootCls}`} />;
  }

  // 失败态（M3 / P1-1）：manifest 与集合层都超时未到 → 空壳给出口（重试拉起全链）
  if (!loading && !site && siteState.failed) {
    return (
      <View className={`page page-bg ${rootCls}`}>
        <PageBackdrop />
        <NavBar alpha={alpha} />
        <View className='page-body home'>
          <View className='empty'>
            <Text className='empty-title'>首页没能加载出来</Text>
            <Text className='empty-desc'>网络不通或数据还没同步，可以重试一下。</Text>
            <View
              className='empty-retry'
              hoverClass='row-press'
              hoverStayTime={80}
              onClick={() => {
                retryManifest();
                siteState.retry();
                postsState.retry();
              }}
            >
              重试
            </View>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className={`page page-bg ${rootCls}`}>
      <PageBackdrop />
      <NavBar alpha={alpha} />
      <View className='page-body home'>
        {/* ① Hero：终端徽章 + glow 标题 + 描述 + 作者/社交行 */}
        <View className='home-hero'>
          <TerminalBadge path='/ready-to-go' />
          <Text className='home-title glow-text'>
            {site?.title ?? "Margin"}
          </Text>
          <Text className='home-desc'>{site?.desc ?? ""}</Text>
          <View className='home-author-row'>
            <Text className='home-author'>
              Written by{" "}
              <Text className='home-author-name'>{site?.author ?? ""}</Text>
            </Text>
          </View>
          {site?.socials && site.socials.length > 0 ? (
            <View className='home-socials'>
              {site.socials.map(s => (
                <Text
                  key={s.name}
                  className='home-social'
                  onClick={() => copyLink(s.url)}
                >
                  {s.name}
                </Text>
              ))}
            </View>
          ) : null}
        </View>

        {/* ⑤ FEATURED 小节（featured 琥珀 tint 卡） */}
        {featured.length > 0 ? (
          <View className='home-section'>
            <SectionTitle title='Featured' star />
            <View className='post-list'>
              {featured.map(post => (
                <PostCard key={post.slug} post={post} featured />
              ))}
            </View>
          </View>
        ) : null}

        {/* ⑥ RECENT 小节（[n/m] 计数 + 纯文字卡 + 上拉切片） */}
        <View className='home-section'>
          <SectionTitle
            title='Recent'
            count={`[${recentSlice.length}/${recent.length}]`}
          />
          <View className='post-list'>
            {recentSlice.map((post, i) => (
              <View
                key={post.slug}
                style={{
                  animation: `rise-in 0.4s ease both`,
                  animationDelay: `${Math.min(i * 50, 300)}ms`,
                }}
              >
                <PostCard post={post} featured={false} />
              </View>
            ))}
          </View>
          {postsState.failed && !posts ? (
            <View className='empty'>
              <Text className='empty-title'>文章列表没能加载出来</Text>
              <Text className='empty-desc'>网络不通或数据还没同步，可以重试一下。</Text>
              <View
                className='empty-retry'
                hoverClass='row-press'
                hoverStayTime={80}
                onClick={postsState.retry}
              >
                重试
              </View>
            </View>
          ) : recent.length === 0 && posts ? (
            <View className='empty'>
              <Text className='empty-title'>这里还什么都没有</Text>
              <Text className='empty-desc'>文章正在路上，敬请期待。</Text>
            </View>
          ) : null}

          {/* ⑦ outline CTA → 归档（M4 步 1 接真：pagesA/archive，preloadRule 首页→pagesA 覆盖） */}
          <View className='home-cta-row'>
            <View
              className='home-cta'
              hoverClass='home-cta-press'
              hoverStayTime={80}
              onClick={() => navigatePage(archiveUrl())}
            >
              <Text className='home-cta-text'>查看全部文章</Text>
              <Text className='home-cta-arrow'>→</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
