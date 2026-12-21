/**
 * 我的页（design.md §3 我的屏，margin AboutLayout + SiteStats + ContributionCalendar
 * 同构）：hero（圆形头像 accent 描边 + glow 昵称 + 简介 + 社交行，外链复制 =
 * D8）+ 统计卡（文章/字数/连续月，margin SiteStats 规格：mono accent 大数 +
 * fg60 标签）+ 贡献日历（stats heatmap 视图网格，accent 强度分级横向滚动）+
 * 功能列表行（surface-2 底圆角行；M4 步 5 起归档/友链/项目/偏好/关于/免责
 * 六行接真，收藏/历史/联系仍占位）+ 版权/备案行（小程序备案号点击复制，验收④）。
 * 数据接线不动：useSiteData + getStats（既有 service 回调模式，不新增 hook）。
 */
import { Image, View, Text } from "@tarojs/components";
import { useEffect, useMemo, useState } from "react";
import Taro, { useDidShow, usePageScroll } from "@tarojs/taro";

import NavBar, { navAlpha } from "@/components/NavBar/NavBar";
import PageBackdrop from "@/components/deco/PageBackdrop";
import SectionTitle from "@/components/deco/SectionTitle";
import { getStats } from "@/services/api/collections";
import { useSiteData } from "@/hooks/useCollection";
import { useManifest } from "@/hooks/useManifest";
import { useRootClass, useTheme } from "@/hooks/useTheme";
import {
  ACCENT_KEYS,
  accentHex,
  accentRgba,
  getAccent,
  setAccent,
  type AccentKey,
} from "@/config/accent";
import { setSelectedTab } from "@/custom-tab-bar/store";
import { BEIAN_SITE_URL, MINI_PROGRAM_BEIAN } from "@/config/site";
import { currentBase } from "@/services/api/manifest";
import { setPrefs } from "@/utils/prefs";
import { fullHeatmap, heatLevel, pruneMonthLabels } from "@/utils/statsData";
import {
  PREFERENCE,
  aboutUrl,
  archiveUrl,
  contactUrl,
  disclaimerUrl,
  favoriteUrl,
  friendsUrl,
  historyUrl,
  projectsUrl,
  statsUrl,
} from "@/utils/routes";
import type { Stats } from "@/types/api";
import { navigatePage } from "@/utils/nav";
import "./mine.scss";

/** 功能列表行（design.md §3；路由 M2 偏好 / M4 已就绪八行，「关于」为步 5 新增） */
const ROWS = [
  { key: "archive", label: "归档" },
  { key: "favorites", label: "我的收藏" },
  { key: "history", label: "阅读记录" },
  { key: "friends", label: "友链" },
  { key: "projects", label: "项目" },
  { key: "stats", label: "数据看板" },
  { key: "prefs", label: "偏好设置" },
  { key: "contact", label: "联系站长" },
  { key: "about", label: "关于" },
  { key: "disclaimer", label: "免责声明" },
];

/** 字数缩写（万） */
function formatWords(n: number): string {
  return n >= 10000 ? `${(n / 10000).toFixed(1)}w` : String(n);
}

/** 贡献日历窗口：近 53 周（GitHub 日历口径） */
const HEAT_WEEKS = 53;

export default function Mine() {
  const rootCls = useRootClass();
  const theme = useTheme();
  // 同步 tabBar 选中态（组件内不可用页面级 hook）
  useDidShow(() => setSelectedTab(4));
  const { manifest } = useManifest();
  const buildId = manifest?.buildId ?? null;
  const { data: site } = useSiteData(buildId);
  const [stats, setStats] = useState<Stats | null>(null);
  const [accent, setAccentState] = useState<AccentKey>(getAccent());
  // 导航滚动渐显（0.05 档量化，控制重渲染频率）
  const [alpha, setAlpha] = useState(0);
  usePageScroll(p => setAlpha(navAlpha(p.scrollTop)));

  useEffect(() => {
    if (!buildId) return;
    // 既有 service 回调模式（同 getMoments/getGalleryDetail），不新增 hook
    getStats(buildId, s => setStats(s));
  }, [buildId]);

  /** 热力图强度分级：四档 alpha 取 margin gh-level-1..4 原值（32 / 56 / 78 / 100%） */
  const heatColors = useMemo(
    () => [
      "transparent", // 0 级不走这里：空格无内联色，由 .heat-cell 的 --c-fg-16 承担
      accentRgba(accent, theme, 0.32),
      accentRgba(accent, theme, 0.56),
      accentRgba(accent, theme, 0.78),
      accentRgba(accent, theme, 1),
    ],
    [accent, theme]
  );

  /** 近 53 周密集网格（GitHub 日历口径）：周日起始、缺文日补 0、未来日不渲染。
   *  L11 去重：网格构建与月份标签防碰撞改用 utils/statsData 的 fullHeatmap /
   *  pruneMonthLabels（原为 mine 页内联副本，与 stats 页已经分叉）。 */
  const heat = useMemo(() => {
    const grid = fullHeatmap(stats?.heatmap ?? [], HEAT_WEEKS);
    return {
      cols: grid.cols,
      months: pruneMonthLabels(grid.months),
      max: grid.max,
    };
  }, [stats]);
  const weeks = heat.cols;

  /** 单日强度：按窗口内最大值线性分 1–4 档（共用 statsData.heatLevel） */
  const levelOf = (count: number) => heatLevel(count, heat.max);

  /** 小节计数 = 窗口内贡献数（标题已标「近一年」，与 GitHub「N contributions in the
   * last year」同口径；全量 74 在上方统计卡） */
  const windowContrib = useMemo(
    () => weeks.flat().reduce((s, c) => s + c, 0),
    [weeks]
  );

  const onRow = (key: string) => {
    // M2 偏好 / M4 步 1/3/4/5 归档·友链·项目·关于·免责已就绪；其余（收藏/历史/联系）后续步骤
    if (key === "prefs") {
      navigatePage(PREFERENCE);
      return;
    }
    if (key === "favorites") {
      navigatePage(favoriteUrl());
      return;
    }
    if (key === "history") {
      navigatePage(historyUrl());
      return;
    }
    if (key === "archive") {
      navigatePage(archiveUrl());
      return;
    }
    if (key === "friends") {
      navigatePage(friendsUrl());
      return;
    }
    if (key === "projects") {
      navigatePage(projectsUrl());
      return;
    }
    if (key === "stats") {
      navigatePage(statsUrl());
      return;
    }
    if (key === "contact") {
      navigatePage(contactUrl());
      return;
    }
    if (key === "about") {
      navigatePage(aboutUrl());
      return;
    }
    if (key === "disclaimer") {
      navigatePage(disclaimerUrl());
      return;
    }
  };

  /** 备案号复制（验收④：可见可复制；备案号 + 工信部网址一并进剪贴板，compliance §9） */
  const copyBeian = () => {
    void Taro.setClipboardData({
      data: `${MINI_PROGRAM_BEIAN}\n${BEIAN_SITE_URL}`,
    });
    void Taro.showToast({ title: "已复制备案号", icon: "none" });
  };

  const copyLink = (url: string) => {
    void Taro.setClipboardData({ data: url });
  };

  return (
    <View className={`page page-bg ${rootCls}`}>
      <PageBackdrop />
      <NavBar alpha={alpha} />
      <View className='page-body mine'>
        {/* hero：头像 accent 描边 + glow 昵称 + 简介 + 社交行 */}
        <View className='mine-hero'>
          <View className='mine-avatar-ring'>
            <Image
              className='mine-avatar'
              src={site?.avatar || `${currentBase()}/avatar.png`}
              mode='aspectFill'
            />
          </View>
          <Text className='mine-name glow-text'>{site?.author ?? ""}</Text>
          <Text className='mine-desc'>{site?.desc ?? ""}</Text>
          {site?.socials && site.socials.length > 0 ? (
            <View className='mine-socials'>
              {site.socials.map(s => (
                <Text
                  key={s.name}
                  className='mine-social'
                  onClick={() => copyLink(s.url)}
                >
                  {s.name}
                </Text>
              ))}
            </View>
          ) : null}
        </View>

        {/* 统计卡（margin SiteStats：border 25% + muted 10% 底 + mono accent 数） */}
        <View className='mine-stats'>
          <View className='mine-stat'>
            <Text className='mine-stat-num'>{stats?.postCount ?? "–"}</Text>
            <Text className='mine-stat-label'>篇文章</Text>
          </View>
          <View className='mine-stat'>
            <Text className='mine-stat-num'>
              {stats ? formatWords(stats.totalWords) : "–"}
            </Text>
            <Text className='mine-stat-label'>字数</Text>
          </View>
          <View className='mine-stat'>
            <Text className='mine-stat-num'>{stats?.streakMonths ?? "–"}</Text>
            <Text className='mine-stat-label'>连续月</Text>
          </View>
        </View>

        {/* 贡献日历（stats heatmap 视图网格，横向滚动） */}
        <SectionTitle title='Activity · 近一年' count={windowContrib > 0 ? `${windowContrib}` : undefined} />
        <View className='mine-heat card'>
          {weeks.length > 0 ? (
            <View className='heat-scroll'>
              <View className='heat-months'>
                {heat.months.map((m, i) => (
                  <View key={i} className='heat-month-slot'>
                    {m ? <Text className='heat-month-label'>{m}</Text> : null}
                  </View>
                ))}
              </View>
              <View className='heat-grid'>
                {weeks.map((col, ci) => (
                  <View key={ci} className='heat-col'>
                    {col.map((count, di) => (
                      <View
                        key={di}
                        className='heat-cell'
                        style={
                          count > 0
                            ? { backgroundColor: heatColors[levelOf(count)] }
                            : undefined
                        }
                      />
                    ))}
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <Text className='heat-empty'>暂无活动数据</Text>
          )}
        </View>

        {/* 功能列表行（surface-2 底圆角行） */}
        <SectionTitle title='More' />
        <View className='mine-rows'>
          {ROWS.map(row => (
            <View
              key={row.key}
              className='mine-row'
              hoverClass='row-press'
              hoverStayTime={80}
              onClick={() => onRow(row.key)}
            >
              <Text className='mine-row-label'>{row.label}</Text>
              <Text className='mine-row-arrow'>›</Text>
            </View>
          ))}
        </View>

        {/* accent 五色圆点（margin accent-dots 形态，即点即换；持久化留 M2） */}
        <SectionTitle title='Accent' />
        <View className='accent-dots'>
          {ACCENT_KEYS.map(k => (
            <View
              key={k}
              className={`accent-dot ${accent === k ? "accent-dot-active" : ""}`}
              style={{ backgroundColor: accentHex(k, theme) }}
              hoverClass='row-press'
              onClick={() => {
                setAccent(k);
                setPrefs({ accent: k }); // D23：accent 持久化闭合（启动水合见 app.ts）
                setAccentState(k);
              }}
            />
          ))}
        </View>

        {/* 版权/备案行（验收④落点之一：备案号可见可复制，M4 步 5） */}
        <View className='mine-footer'>
          <Text className='mine-footer-text'>
            © {new Date().getFullYear()} {site?.title ?? "Margin"} · {site?.author}
          </Text>
          <Text className='mine-footer-beian' onClick={copyBeian}>
            {MINI_PROGRAM_BEIAN}
          </Text>
        </View>
      </View>
    </View>
  );
}
