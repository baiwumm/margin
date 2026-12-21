/**
 * music 块：黑胶风格播放卡（margin Music.astro + music.css 同族）。
 *
 * 数据 = `{platform, id, audio?, name?, artist?, cover?}`。后三个是 margin 构建期从
 * music-cache.json 同源下发的；未缓存的 id 会三个字段一起缺席（导出层禁联网，不为了
 * 补字段在构建期发请求），此时退回「曲库 ID + 占位盘心」，不编造歌名。
 *
 * 能不能播：`audio` 是自托管在同域的 `/audio/<id>.mp3`（实测 200、audio/mpeg、约 2.4MB，
 * 已在域名白名单内）⇒ 用 InnerAudioContext 直接播；没有 audio 或播放出错时按 R4/D8
 * 降级成「复制链接」。同一篇文章里多张卡互斥（margin 用全局音频单例，这里同族做法）。
 */
import { Image, Text, View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useEffect, useRef, useState } from "react";

import { currentBase } from "@/services/api/manifest";
import type { Block } from "@/types/api";
import "./MusicBlock.scss";

type MusicBlockProps = { block: Extract<Block, { t: "music" }> };

const PLATFORM_LABEL: Record<"netease" | "qq", string> = {
  netease: "网易云音乐",
  qq: "QQ音乐",
};

/** 当前在播的实例（模块级，保证同页只有一张卡在响；margin 用全局音频单例，同族做法） */
let currentCtx: ReturnType<typeof Taro.createInnerAudioContext> | null = null;

function fmt(sec: number): string {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function MusicBlock({ block }: MusicBlockProps) {
  // L9：audio 若已是绝对地址就不重复拼 base
  const src = block.audio
    ? block.audio.startsWith("http")
      ? block.audio
      : `${currentBase()}${block.audio}`
    : "";
  // L9：无 audio 时的回退链接按平台给（原恒为网易域名，QQ 曲目会复制错地址）
  const fallbackUrl =
    block.platform === "qq"
      ? `https://y.qq.com/n/ryqq/songDetail/${block.id}`
      : `https://music.163.com/#/song?id=${block.id}`;
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(0);
  const [total, setTotal] = useState(0);
  const [broken, setBroken] = useState(!src);
  const ctxRef = useRef<ReturnType<typeof Taro.createInnerAudioContext> | null>(null);

  useEffect(() => {
    // L9：同一实例换块时重置播放/进度/错误态（原只换 src 不重置）
    setPlaying(false);
    setNow(0);
    setTotal(0);
    if (!src) {
      setBroken(true);
      return undefined;
    }
    setBroken(false);
    const ctx = Taro.createInnerAudioContext();
    ctx.src = src;
    ctx.onPlay(() => setPlaying(true));
    ctx.onPause(() => setPlaying(false));
    ctx.onStop(() => setPlaying(false));
    ctx.onEnded(() => {
      setPlaying(false);
      setNow(0);
    });
    ctx.onTimeUpdate(() => {
      setNow(ctx.currentTime);
      if (ctx.duration) setTotal(ctx.duration);
    });
    ctx.onError(() => {
      setBroken(true);
      setPlaying(false);
    });
    ctxRef.current = ctx;
    return () => {
      if (currentCtx === ctx) currentCtx = null;
      ctx.destroy();
      ctxRef.current = null;
    };
  }, [src]);

  const copySource = () => {
    void Taro.setClipboardData({
      data: src || fallbackUrl,
    });
    void Taro.showToast({ title: "已复制歌曲地址", icon: "none" });
  };

  const toggle = () => {
    const ctx = ctxRef.current;
    if (!ctx || broken) {
      copySource();
      return;
    }
    if (playing) {
      ctx.pause();
      return;
    }
    if (currentCtx && currentCtx !== ctx) currentCtx.pause();
    currentCtx = ctx;
    ctx.play();
  };

  const pct = total > 0 ? Math.min(100, Math.round((now / total) * 100)) : 0;

  return (
    <View className={`music-card ${playing ? "music-playing" : ""}`}>
      <View className='music-vinyl'>
        <View className={`music-disc ${playing ? "music-spin" : ""}`}>
          <View className='music-grooves' />
          {block.cover ? (
            /* 封面是平台 CDN 的远程图（music.163.com / y.gtimg.cn），不走 request 域名
             * 白名单那套校验；万一端上取不到，Image 只是留空，盘面纹路 + 占位底色仍在，
             * 不会塌成空卡（同 margin 的 .music-cover-placeholder 降级）。 */
            <Image className='music-cover' src={block.cover} mode='aspectFill' />
          ) : (
            <View className='music-cover-hole' />
          )}
        </View>
      </View>
      <View className='music-body'>
        <View className='music-title-row'>
          <View className='music-titles'>
            <Text className='music-platform'>{PLATFORM_LABEL[block.platform]}</Text>
            <Text className='music-name'>{block.name ?? `曲库 ID ${block.id}`}</Text>
            {block.artist ? (
              <Text className='music-artist'>{block.artist}</Text>
            ) : null}
          </View>
          <View className='music-toggle' hoverClass='row-press' onClick={toggle}>
            <Text className='music-toggle-icon'>{playing ? "❙❙" : "▶"}</Text>
          </View>
        </View>
        <View className='music-progress'>
          <View className='music-progress-fill' style={{ width: `${pct}%` }} />
        </View>
        <View className='music-meta-row'>
          <Text className='music-time'>
            {fmt(now)} / {broken ? "--:--" : fmt(total)}
          </Text>
          <Text className='music-note'>
            {broken ? "暂不可播 · 点左侧复制" : playing ? "正在播放" : "站内播放"}
          </Text>
        </View>
      </View>
    </View>
  );
}
