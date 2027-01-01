export interface DateParts {
  year: string;
  month: string;
  day: string;
}

/** 按指定时区取补零的年月日，供日期格式化与归档分组共用。 */
export function getDateParts(value: Date, timeZone: string): DateParts {
  const parts = new Intl.DateTimeFormat("zh-CN", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);
  const getPart = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((part) => part.type === type)?.value ?? "0");

  return {
    year: String(getPart("year")).padStart(4, "0"),
    month: String(getPart("month")).padStart(2, "0"),
    day: String(getPart("day")).padStart(2, "0"),
  };
}

export function formatChineseDate(value: Date, timeZone: string): string {
  const { year, month, day } = getDateParts(value, timeZone);
  return `${year}年${month}月${day}日`;
}

export function formatDottedDate(value: Date, timeZone: string): string {
  const { year, month, day } = getDateParts(value, timeZone);
  return `${year}.${month}.${day}`;
}

export function formatMonthDay(value: Date, timeZone: string): string {
  const { month, day } = getDateParts(value, timeZone);
  return `${month}.${day}`;
}
