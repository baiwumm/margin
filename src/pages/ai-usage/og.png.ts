import type { APIRoute } from "astro";
import { getAiUsage } from "@/utils/aiUsage";
import {
  generateOgImageForAiUsage,
  generateOgImageForSite,
} from "@/utils/generateOgImages";

/** 无快照时退回全站默认分享卡，保证 og:image 永远可用。 */
export const GET: APIRoute = async () => {
  const snapshot = await getAiUsage();
  const buffer = snapshot
    ? await generateOgImageForAiUsage(snapshot)
    : await generateOgImageForSite();

  return new Response(new Uint8Array(buffer), {
    headers: { "Content-Type": "image/png" },
  });
};
