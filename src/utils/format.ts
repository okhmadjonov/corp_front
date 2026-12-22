/** "901234567" -> "90 123 45 67" (998 dan keyingi 9 ta raqam) */
export function formatPhone(digits: string): string {
  const d = digits.slice(0, 9);
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");
}
