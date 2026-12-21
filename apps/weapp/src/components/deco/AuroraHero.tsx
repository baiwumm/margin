/**
 * aurora hero 容器（margin tags/galleries/moments/about 页 *-hero 同构，
 * design.md §3/§10 步骤 7）：surface 底 + accent 12% 描边 + 48rpx 圆角，
 * 三枚预渲染光球 PNG（accent 跟随偏好，位置/位移动画 = margin
 * hero-aurora.css 降档：transform 位移保留、无运行时 blur）+
 * 终端徽章 + glow 标题 + 斜体描述 + hero-badge 统计行。
 */
import { View, Text, Image } from "@tarojs/components";
import type { ReactNode } from "react";

import { useTheme } from "@/hooks/useTheme";
import {
  getAccent,
  subscribeAccent,
  type AccentKey,
} from "@/config/accent";
import { useEffect, useState } from "react";


import { ORB1, ORB2, ORB3 } from "@/config/auroraOrbs";
import TerminalBadge from "./TerminalBadge";
import "./AuroraHero.scss";

/** 光球素材表已抽到 @/config/auroraOrbs（L11 去重），此处只保留数据消费 */

interface AuroraHeroProps {
  /** 终端徽章路径段（/tags、/galleries…） */
  path: string;
  /** 徽章尾随命令（如 ls -la） */
  trail?: string;
  title: string;
  desc?: string;
  /** hero-badge 统计行（margin：N 个标签 / N 篇文章） */
  badges?: string[];
  children?: ReactNode;
}

export default function AuroraHero({
  path,
  trail,
  title,
  desc,
  badges,
  children,
}: AuroraHeroProps) {
  const theme = useTheme();
  const [accent, setAccentState] = useState<AccentKey>(getAccent());
  useEffect(() => subscribeAccent(setAccentState), []);

  return (
    <View className='aurora-hero'>
      <Image className='aurora-orb aurora-orb-1' src={ORB1[accent][theme]} />
      <Image className='aurora-orb aurora-orb-2' src={ORB2[theme]} />
      <Image className='aurora-orb aurora-orb-3' src={ORB3[accent][theme]} />
      <View className='aurora-hero-body'>
        <TerminalBadge path={path} trail={trail} />
        <Text className='aurora-hero-title glow-text'>{title}</Text>
        {desc ? <Text className='aurora-hero-desc'>{desc}</Text> : null}
        {badges && badges.length > 0 ? (
          <View className='aurora-hero-badges'>
            {badges.map(b => (
              <View key={b} className='hero-badge'>
                <Text className='hero-badge-text'>{b}</Text>
              </View>
            ))}
          </View>
        ) : null}
        {children}
      </View>
    </View>
  );
}
