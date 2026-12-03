import { SITE } from "@/config";
import type { ContentEntry } from "./contentEntry";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

const postFilter = ({ data }: ContentEntry) => {
  if (data.draft) return false;

  const postTimezone = "timezone" in data ? data.timezone : undefined;
  const pubDatetime = dayjs(data.pubDatetime).tz(postTimezone || SITE.timezone);

  const isPublishTimePassed =
    dayjs().tz(SITE.timezone).valueOf() >
    pubDatetime.valueOf() - SITE.scheduledPostMargin;
  // 兼容 node:test（无 Vite env 注入）与 Astro 构建：dev 下不做定时过滤
  return import.meta.env?.DEV === true || isPublishTimePassed;
};

export default postFilter;
