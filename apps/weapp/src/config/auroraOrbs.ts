/**
 * 光球素材表（L11 去重：原 AuroraHero 与 about 页各复制一份 22 条 import + 映射）。
 * margin hero-aurora 同款预渲染 PNG：orb1 / orb3 跟 accent（25% / 12% 峰值已烘焙），
 * orb2 跟主题。纯数据模块，两处消费方共用同一份，避免 accent 档位增改时漂移。
 */
import type { AccentKey } from "@/config/accent";

import orb1BlueLight from "@/assets/aurora/orb-1-blue-light.png";
import orb1BlueDark from "@/assets/aurora/orb-1-blue-dark.png";
import orb1GreenLight from "@/assets/aurora/orb-1-green-light.png";
import orb1GreenDark from "@/assets/aurora/orb-1-green-dark.png";
import orb1PurpleLight from "@/assets/aurora/orb-1-purple-light.png";
import orb1PurpleDark from "@/assets/aurora/orb-1-purple-dark.png";
import orb1OrangeLight from "@/assets/aurora/orb-1-orange-light.png";
import orb1OrangeDark from "@/assets/aurora/orb-1-orange-dark.png";
import orb1RoseLight from "@/assets/aurora/orb-1-rose-light.png";
import orb1RoseDark from "@/assets/aurora/orb-1-rose-dark.png";
import orb3BlueLight from "@/assets/aurora/orb-3-blue-light.png";
import orb3BlueDark from "@/assets/aurora/orb-3-blue-dark.png";
import orb3GreenLight from "@/assets/aurora/orb-3-green-light.png";
import orb3GreenDark from "@/assets/aurora/orb-3-green-dark.png";
import orb3PurpleLight from "@/assets/aurora/orb-3-purple-light.png";
import orb3PurpleDark from "@/assets/aurora/orb-3-purple-dark.png";
import orb3OrangeLight from "@/assets/aurora/orb-3-orange-light.png";
import orb3OrangeDark from "@/assets/aurora/orb-3-orange-dark.png";
import orb3RoseLight from "@/assets/aurora/orb-3-rose-light.png";
import orb3RoseDark from "@/assets/aurora/orb-3-rose-dark.png";
import orb2Light from "@/assets/aurora/orb-2-light.png";
import orb2Dark from "@/assets/aurora/orb-2-dark.png";

/** 明暗一对素材 */
export type OrbPair = { light: string; dark: string };

/** orb1：跟 accent */
export const ORB1: Record<AccentKey, OrbPair> = {
  blue: { light: orb1BlueLight, dark: orb1BlueDark },
  green: { light: orb1GreenLight, dark: orb1GreenDark },
  purple: { light: orb1PurpleLight, dark: orb1PurpleDark },
  orange: { light: orb1OrangeLight, dark: orb1OrangeDark },
  rose: { light: orb1RoseLight, dark: orb1RoseDark },
};

/** orb3：跟 accent */
export const ORB3: Record<AccentKey, OrbPair> = {
  blue: { light: orb3BlueLight, dark: orb3BlueDark },
  green: { light: orb3GreenLight, dark: orb3GreenDark },
  purple: { light: orb3PurpleLight, dark: orb3PurpleDark },
  orange: { light: orb3OrangeLight, dark: orb3OrangeDark },
  rose: { light: orb3RoseLight, dark: orb3RoseDark },
};

/** orb2：跟主题（与 accent 无关） */
export const ORB2: OrbPair = { light: orb2Light, dark: orb2Dark };
