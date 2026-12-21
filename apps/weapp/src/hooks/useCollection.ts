/**
 * 集合数据 hooks：onData 回调模式（首启缓存立即渲染 + 网络到达回填）。
 *
 * 失败态（M3 / P1-1）：loader 吞掉网络错误（collections.ts 现状），视图层能
 * 表达的只有「超时仍无数据」——3 秒未到达判 failed，与详情页同口径；retry
 * 通过递增 reloadKey 重新订阅（loader 签名不变，services 不动）。buildId 为
 * null（manifest 未到）时同样走超时判失败；buildId 后续到达会重跑 effect
 * 并自动复位 failed。
 */
import { useEffect, useState } from "react";

import {
  getGalleriesIndex,
  getPostsIndex,
  getSite,
  getTags,
  type GallerySummary,
} from "@/services/api/collections";
import type { PostMeta, SitePayload, Tag } from "@/types/api";

export interface CollectionState<T> {
  data: T | null;
  /** 3 秒仍无数据（含 buildId 为 null）——网络不通或数据未同步 */
  failed: boolean;
  /** 重新订阅（重试） */
  retry: () => void;
}

/** 超时判失败的等待窗口（与详情页 detail.tsx 同值） */
const FAILED_TIMEOUT_MS = 3000;

/** 通用订阅：buildId 变化或组件卸载时安全回填 */
function useCollectionData<T>(
  buildId: string | null,
  loader: (buildId: string, onData: (d: T) => void) => void
): CollectionState<T> {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    let alive = true;
    let got = false;
    setFailed(false);
    if (buildId) {
      loader(buildId, d => {
        if (alive && d) {
          got = true;
          setData(d);
        }
      });
    }
    const timer = setTimeout(() => {
      if (alive && !got) setFailed(true);
    }, FAILED_TIMEOUT_MS);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [buildId, loader, reloadKey]);
  return { data, failed, retry: () => setReloadKey(k => k + 1) };
}

export function useSiteData(buildId: string | null) {
  return useCollectionData<SitePayload>(buildId, getSite);
}

export function usePostsIndex(buildId: string | null) {
  return useCollectionData<PostMeta[]>(buildId, getPostsIndex);
}

export function useTags(buildId: string | null) {
  return useCollectionData<Tag[]>(buildId, getTags);
}

export function useGalleriesIndex(buildId: string | null) {
  return useCollectionData<GallerySummary[]>(buildId, getGalleriesIndex);
}
