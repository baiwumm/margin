/**
 * 标签详情（M4 步 2；requirements §6.2 分包 A，对应站点 /tags/<tag>）。
 * 站点结构（tags/[tag]/[...page].astro）：Main 头（Tag: + 标签名 + 「包含标签
 * 「X」的全部内容」）+ Card 网格 + 分页。端上：分页不需要（74 篇全量端上切片
 * 惯例），底部按 §5.6/D14 加**共现推荐**（posts-index 现算，站点无此区）。
 * 文章卡 = 共享 PostCard（M4 步 2 从首页抽出）；导航键 = 标签显示名
 * （PostMeta.tags 即显示名，探针 m4-tag-probe.mjs 实量 146/146）。
 */
import { Text, View } from "@tarojs/components";
import { usePageScroll, useRouter } from "@tarojs/taro";
import { useMemo, useState } from "react";

import PageBackdrop from "@/components/deco/PageBackdrop";
import SubNavBar from "@/components/NavBar/SubNavBar";
import { navAlpha } from "@/components/NavBar/NavBar";
import PostCard from "@/components/business/PostCard";
import { usePostsIndex } from "@/hooks/useCollection";
import { useManifest } from "@/hooks/useManifest";
import { useRootClass } from "@/hooks/useTheme";
import { postsByTag, relatedTags } from "@/utils/tags";
import { tagDetailUrl } from "@/utils/routes";
import { navigatePage } from "@/utils/nav";
import "./index.scss";

export default function TagDetailPage() {
  const rootCls = useRootClass();
  const { params } = useRouter();
  const tag = params.tag ?? "";
  const { manifest } = useManifest();
  const buildId = manifest?.buildId ?? null;
  const { data: posts, failed, retry } = usePostsIndex(buildId);
  const [alpha, setAlpha] = useState(0);
  usePageScroll(p => setAlpha(navAlpha(p.scrollTop)));

  // 行内 /tags/<slug>/ 链接携 slug 进入（D80）：slug 与显示名可能大小写/分隔符
  // 不一致（线上 markdown vs Markdown、ai-编程 vs AI 编程）， posts 到位后按
  // 归一化形式回揑显示名；站内其他入口传的本来就是显示名，恒为原值
  const displayName = useMemo(() => {
    if (!posts) return tag;
    const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, "");
    return [...new Set(posts.flatMap(p => p.tags))].find(t => norm(t) === norm(tag)) ?? tag;
  }, [posts, tag]);

  const list = useMemo(() => postsByTag(posts ?? [], displayName), [posts, displayName]);
  const related = useMemo(() => relatedTags(posts ?? [], displayName, 8), [posts, displayName]);

  const openTag = (name: string) => {
    navigatePage(tagDetailUrl(name));
  };

  return (
    <View className={`page page-bg ${rootCls}`}>
      <PageBackdrop />
      <SubNavBar title={displayName} alpha={alpha} />
      <View className='page-body tag-detail'>
        <View className='tag-header'>
          <Text className='tag-header-eyebrow'>Tag:</Text>
          <Text className='tag-header-name'>{displayName}</Text>
          <Text className='tag-header-desc'>包含标签「{displayName}」的全部内容。</Text>
          {posts ? (
            <View className='tag-header-count'>
              <Text className='tag-header-count-text'>{list.length} 篇</Text>
            </View>
          ) : null}
        </View>

        {posts === null && failed ? (
          <View className='empty'>
            <Text className='empty-title'>内容没能加载出来</Text>
            <Text className='empty-desc'>网络不通或数据还没同步，可以重试一下。</Text>
            <View
              className='empty-retry'
              hoverClass='row-press'
              hoverStayTime={80}
              onClick={retry}
            >
              重试
            </View>
          </View>
        ) : posts === null ? (
          <Text className='tag-loading'>加载中…</Text>
        ) : (
          <>
            <View className='tag-posts'>
              {list.map(p => (
                <PostCard key={p.slug} post={p} />
              ))}
            </View>

            {related.length > 0 ? (
              <View className='tag-related'>
                <View className='tag-related-head'>
                  <Text className='tag-related-title'>相关标签</Text>
                  <View className='tag-related-line' />
                </View>
                <View className='tag-related-chips'>
                  {related.map(r => (
                    <View
                      key={r.name}
                      className='tag-related-chip'
                      hoverClass='row-press'
                      hoverStayTime={80}
                      onClick={() => openTag(r.name)}
                    >
                      <Text className='tag-related-hash'># </Text>
                      <Text className='tag-related-name'>{r.name}</Text>
                      <Text className='tag-related-count'>{r.count}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            {list.length === 0 ? (
              <View className='empty'>
                <Text className='empty-title'>这个标签下还没有文章</Text>
                <Text className='empty-desc'>换一个标签看看。</Text>
              </View>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}
