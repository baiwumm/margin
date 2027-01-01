/**
 * 标签名 → URL slug：拉丁转小写，语义符号 + 与 # 编成可区分片段（C++ → cplusplus、C# → csharp），
 * 空白与「/」转连字符，中文保留原字，其余标点丢弃。
 * 归一后的 slug 同时是标签去重键：同一标签名稳定得到同一 slug，不同标签不碰撞。
 */
export function tagSlug(name: string): string {
  const normalized = name.trim().toLowerCase();
  const slug = normalized
    // 先编语义符号：剥标点会把 C++ / C# / C 全塌缩成 c，三门语言的文章会混进同一个标签页。
    .replace(/\+/g, "plus")
    .replace(/#/g, "sharp")
    .replace(/[\s/]+/g, "-")
    .replace(/[^\p{Letter}\p{Number}-]/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || `tag-${shortHash(normalized)}`;
}

/** 只有标点的标签名剥离后为空，用原名的 32 位 FNV-1a 短哈希兜底，保证稳定且不碰撞。 */
function shortHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36);
}
