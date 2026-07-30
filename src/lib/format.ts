// maxLength を超える場合、末尾を "..." に置き換えて切り詰める
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength)}...`;
}
