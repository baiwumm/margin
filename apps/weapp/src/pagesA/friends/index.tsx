/**
 * 友链页（M4 步 3；requirements §6.2 分包 A，对应站点 /friends）。
 * 站点结构：hero（徽章 + glow Friends + N 个分组/N 位友人）+ FriendGroup
 * （组标题 + 友卡：头像/昵称/域名/描述）+ 大段互友准则 info 面板。
 * 端上：准则面板内容重且与「联系站长」重复 ⇒ 只做分组 + 友卡，偏差记档；
 * 点卡 = 复制网址（D8 个人主体无 web-view，外链一律剪贴板）。
 * 头像 = 远程图直穿（同 music 封面口径：不走 request 白名单、失败留空叠首字母）。
 */
import { Image, Text, View } from "@tarojs/components";
import Taro, { usePageScroll } from "@tarojs/taro";
import { useEffect, useMemo, useState } from "react";

import PageBackdrop from "@/components/deco/PageBackdrop";
import SubNavBar from "@/components/NavBar/SubNavBar";
import { navAlpha } from "@/components/NavBar/NavBar";
import { getFriends } from "@/services/api/collections";
import { useManifest } from "@/hooks/useManifest";
import { useRootClass } from "@/hooks/useTheme";
import type { FriendGroupPayload } from "@/types/api";
import "./index.scss";

/** 友链头像（L16）：加载失败时回退首字母（线上有失效头像，原只处理 null 不处理 onError） */
function FriendAvatar({ avatar, name }: { avatar: string | null; name: string }) {
  const [broken, setBroken] = useState(false);
  if (!avatar || broken) {
    return <Text className='friend-avatar-fallback'>{name.slice(0, 1)}</Text>;
  }
  return (
    <Image
      className='friend-avatar-img'
      src={avatar}
      mode='aspectFill'
      onError={() => setBroken(true)}
    />
  );
}

export default function FriendsPage() {
  const rootCls = useRootClass();
  const { manifest } = useManifest();
  const buildId = manifest?.buildId ?? null;
  const [groups, setGroups] = useState<FriendGroupPayload[] | null>(null);
  // 失败态（M3 / P1-1）：getFriends 吞错误，超时仍无数据判失败；重试 = 重新拉取
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [alpha, setAlpha] = useState(0);
  usePageScroll(p => setAlpha(navAlpha(p.scrollTop)));

  useEffect(() => {
    let got = false;
    setFailed(false);
    if (buildId) {
      // 既有 service 回调模式（同 getMoments/getGalleryDetail），不新增 hook；
      // 回调到达才置 got，超时仍无数据判失败（同集合层口径）
      getFriends(buildId, d => {
        got = true;
        setGroups(d);
      });
    }
    const timer = setTimeout(() => {
      if (!got) setFailed(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, [buildId, reloadKey]);

  const total = useMemo(
    () => (groups ?? []).reduce((s, g) => s + g.items.length, 0),
    [groups]
  );

  const copy = (url: string) => {
    void Taro.setClipboardData({ data: url });
    void Taro.showToast({ title: "已复制友链地址", icon: "none" });
  };

  const host = (url: string) =>
    url.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <View className={`page page-bg ${rootCls}`}>
      <PageBackdrop />
      <SubNavBar title='友链' alpha={alpha} />
      <View className='page-body friends'>
        {groups === null && failed ? (
          <View className='empty'>
            <Text className='empty-title'>友链没能加载出来</Text>
            <Text className='empty-desc'>网络不通或数据还没同步，可以重试一下。</Text>
            <View
              className='empty-retry'
              hoverClass='row-press'
              hoverStayTime={80}
              onClick={() => setReloadKey(k => k + 1)}
            >
              重试
            </View>
          </View>
        ) : groups === null ? (
          <Text className='friends-loading'>加载中…</Text>
        ) : (
          <>
            <View className='friends-stats'>
              <Text className='friends-stats-text'>{groups.length} 个分组</Text>
              <Text className='friends-stats-dot'>·</Text>
              <Text className='friends-stats-text'>{total} 位友人</Text>
            </View>

            {groups.map(g => (
              <View key={g.title} className='friends-group'>
                <View className='friends-group-head'>
                  <View className='friends-group-dot' />
                  <Text className='friends-group-title'>{g.title}</Text>
                  <View className='friends-group-line' />
                  <Text className='friends-group-count'>{g.items.length} 个</Text>
                </View>
                <View className='friends-grid'>
                  {g.items.map(f => (
                    <View
                      key={f.url}
                      className='friend-card'
                      hoverClass='card-press'
                      hoverStayTime={80}
                      onClick={() => copy(f.url)}
                    >
                      <View className='friend-row'>
                        <View className='friend-avatar'>
                          <FriendAvatar avatar={f.avatar} name={f.name} />
                        </View>
                        <View className='friend-info'>
                          <Text className='friend-name'>{f.name}</Text>
                          <Text className='friend-host'>{host(f.url)}</Text>
                        </View>
                      </View>
                      <Text className='friend-desc'>{f.desc}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}

            {total === 0 ? (
              <View className='empty'>
                <Text className='empty-title'>这里还什么都没有</Text>
                <Text className='empty-desc'>友链正在路上，敬请期待。</Text>
              </View>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}
