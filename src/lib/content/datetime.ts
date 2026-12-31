function getPaddedDateParts(value: Date, timeZone: string) {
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
  const { year, month, day } = getPaddedDateParts(value, timeZone);
  return `${year}年${month}月${day}日`;
}

export function formatDottedDate(value: Date, timeZone: string): string {
  const { year, month, day } = getPaddedDateParts(value, timeZone);
  return `${year}.${month}.${day}`;
}
