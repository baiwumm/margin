/** 所有复制类反馈统一停留时长（代码块、链接等），与 ui-spec §7.3 一致。 */
export const COPIED_DURATION = 1600;

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
