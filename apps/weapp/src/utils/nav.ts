/**
 * 统一站内跳转（D6 / L6 / P2-4）：全仓 navigateTo 的唯一入口。
 *
 * 口径（D8 个人主体、只读端）：
 *  · navigateTo 失败（页面栈满 10 层是唯一现实场景——「文章 → 标签 → 文章 →
 *    标签」可以链式到达）自动降级 redirectTo：换页而非无反应；
 *  · redirectTo / switchTab 再失败给 toast（导航彻底不可用时的兜底反馈）；
 *  · 分包页跳转走 navigateTo 即可（preloadRule 已配，无等待感知）。
 */
import Taro from "@tarojs/taro";

const HOME_TAB = "/pages/home/index";

/** 站内跳转：栈满自动 redirectTo 换页；彻底失败 toast 提示 */
export function navigatePage(url: string): void {
  const go = (): Promise<unknown> =>
    Taro.navigateTo({
      url,
      fail: () => {
        // 栈满（fail 回调内不能再拿完整上下文，按无栈兜底换页）
        return Taro.redirectTo({ url }).catch(() => {
          void Taro.showToast({ title: "页面打开失败，请重试", icon: "none" });
        });
      },
    });
  void go();
}

/** 回到首页 tab（SubNavBar 栈底兜底用） */
export function goHomeTab(): void {
  void Taro.switchTab({ url: HOME_TAB }).catch(() => {
    void Taro.showToast({ title: "返回失败，请重试", icon: "none" });
  });
}
