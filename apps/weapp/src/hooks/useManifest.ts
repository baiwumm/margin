/**
 * useManifest：manifest 状态与启动流程（api-contract §7）。
 * 首次进入：读本地 manifest（0 等待）→ 无则同步拉一次 → 后台 checkForUpdate。
 *
 * 共享 bootstrap（D84/g / L4）：17 个页面实例不再各跑一次比对——模块级单例
 * promise + 30s 最小间隔；后进页面等待进行中/已完成的那一次，状态经订阅同步
 * （同 accent / theme 的订阅模式）。retry 仍可强制重跑（清间隔与单例）。
 */
import { useEffect, useState } from "react";

import type { Manifest } from "@/types/api";
import { enforceWaterMark } from "@/services/cache";
import {
  checkForUpdate,
  loadLocalManifest,
} from "@/services/api/manifest";

/** 共享 bootstrap 进行中/已完成的单例 promise（null = 尚未跑过） */
let sharedBootstrap: Promise<void> | null = null;
/** 上一次完成的时刻（最小间隔节流；tab 页频繁进出不再反复发请求） */
let lastRunAt = 0;
const MIN_INTERVAL_MS = 30_000;
/** 订阅者：bootstrap 拿到新 manifest 时广播 */
type Listener = (m: Manifest | null) => void;
const listeners = new Set<Listener>();

/** 测试隔离：清空共享状态（生产随 app 生命周期） */
export function resetSharedBootstrap(): void {
  sharedBootstrap = null;
  lastRunAt = 0;
  listeners.clear();
}

async function runSharedBootstrap(): Promise<void> {
  try {
    // ① 读缓存渲染（0 等待）——首帧数据由各订阅者自行 loadLocalManifest 拿
    // ② 后台版本比对（200 且 buildId 变 → 集合层写新清旧 + 广播刷新）
    const res = await checkForUpdate();
    if (res.ok) {
      const latest = await loadLocalManifest();
      if (latest) {
        for (const fn of listeners) fn(latest);
      }
    }
  } finally {
    // 收尾必达（H2）；水位接线（D84/b）：>70% 主动淘汰在此真正生效
    lastRunAt = Date.now();
    void enforceWaterMark();
  }
}

function ensureBootstrap(force: boolean): Promise<void> {
  if (sharedBootstrap && !force) return sharedBootstrap;
  if (!force && Date.now() - lastRunAt < MIN_INTERVAL_MS) {
    return sharedBootstrap ?? Promise.resolve();
  }
  sharedBootstrap = runSharedBootstrap();
  return sharedBootstrap;
}

export function useManifest() {
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [loading, setLoading] = useState(true);
  const [cacheHit, setCacheHit] = useState<boolean | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    listeners.add(handleUpdate);
    // ① 缓存立即渲染（每实例自己 loadLocalManifest，0 网络）
    void (async () => {
      const local = await loadLocalManifest();
      if (!alive) return;
      setCacheHit(Boolean(local));
      if (local) {
        setManifest(local);
        setLoading(false);
      }
    })();
    // ② 共享 bootstrap（等同一发；30s 内不重发）
    void ensureBootstrap(reloadKey > 0).catch(() => {});
    return () => {
      alive = false;
      listeners.delete(handleUpdate);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handleUpdate 为模块级稳定引用
  }, [reloadKey]);

  function handleUpdate(m: Manifest | null) {
    setManifest(prev =>
      prev?.buildId === m?.buildId ? prev : m
    );
    setLoading(false);
  }

  return { manifest, loading, cacheHit, retry: () => setReloadKey(k => k + 1) };
}
