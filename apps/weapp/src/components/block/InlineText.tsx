/**
 * Inline 文本渲染：text / code / br + bold / italic / strike / link 修饰。
 * link 点击口径（D80，沿用 linkcard 的 D8 规则）：站内文章 / 标签进对应详情页，
 * 其余复制地址 + toast。头注释原「长按复制」与外层 userSelect 的长按选择手势
 * 冲突，放弃；<Text> 不支持按压态类，不加按压反馈。
 */
import { Text } from "@tarojs/components";
import Taro from "@tarojs/taro";

import { postDetailUrl, tagDetailUrl } from "@/utils/routes";
import { resolveInlineLink } from "@/utils/inlineLink";
import type { Inline } from "@/types/api";
import { navigatePage } from "@/utils/nav";

export function InlineText({ inlines }: { inlines: Inline[] }) {
  return (
    <Text userSelect>
      {inlines.map((inline, i) => (
        <InlineNode key={i} inline={inline} />
      ))}
    </Text>
  );
}

function InlineNode({ inline }: { inline: Inline }) {
  if (inline.t === "br") return <Text>{"\n"}</Text>;
  if (inline.t === "code") {
    return <Text className='inline-code'>{inline.v}</Text>;
  }
  const cls = [
    inline.bold ? "is-bold" : "",
    inline.italic ? "is-italic" : "",
    inline.strike ? "is-strike" : "",
    inline.link ? (inline.link.external ? "link-ext" : "link-int") : "",
  ]
    .filter(Boolean)
    .join(" ");
  const link = inline.link;
  if (!link) return <Text className={cls || undefined}>{inline.v}</Text>;
  const onClick = () => {
    const target = resolveInlineLink(link.href);
    if (target.kind === "post") {
      navigatePage(postDetailUrl(target.slug));
      return;
    }
    if (target.kind === "tag") {
      navigatePage(tagDetailUrl(target.name));
      return;
    }
    void Taro.showToast({ title: "已复制链接", icon: "none" });
    void Taro.setClipboardData({ data: target.url });
  };
  return (
    <Text className={cls || undefined} onClick={onClick}>
      {inline.v}
    </Text>
  );
}
