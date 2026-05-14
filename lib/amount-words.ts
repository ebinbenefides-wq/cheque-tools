/**
 * Convert a number to words using the international system (Thousand / Million / Billion).
 */
export function numberToWordsInternational(num: number): string {
  if (num === 0) return "Zero";

  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
  ];

  function twoDigit(n: number): string {
    if (n < 20) return ones[n];
    return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
  }

  function threeDigit(n: number): string {
    let r = "";
    if (n >= 100) {
      r += ones[Math.floor(n / 100)] + " Hundred";
      n %= 100;
      if (n > 0) r += " ";
    }
    if (n > 0) r += twoDigit(n);
    return r;
  }

  let words = "";
  const billion = Math.floor(num / 1_000_000_000);
  num %= 1_000_000_000;
  const million = Math.floor(num / 1_000_000);
  num %= 1_000_000;
  const thousand = Math.floor(num / 1_000);
  num %= 1_000;
  const hundred = num;

  if (billion) words += threeDigit(billion) + " Billion ";
  if (million) words += threeDigit(million) + " Million ";
  if (thousand) words += threeDigit(thousand) + " Thousand ";
  if (hundred) words += threeDigit(hundred);

  return words.trim();
}

/**
 * Convert a UAE Dirham amount to its written equivalent.
 *
 * @example
 *   amountToWords(4567.50)
 *   // "UAE Dirhams Four Thousand Five Hundred Sixty Seven and Fifty Fils Only"
 */
export function amountToWords(amount: number): string {
  const dirhams = Math.floor(amount);
  const fils = Math.round((amount - dirhams) * 100);
  let r = "UAE Dirhams " + numberToWordsInternational(dirhams);
  if (fils > 0) r += " and " + numberToWordsInternational(fils) + " Fils";
  r += " Only";
  return r;
}

export function splitWords(words: string, maxLen = 50): [string, string] {
  if (words.length <= maxLen) return [words, ""];
  const mid = words.lastIndexOf(" ", maxLen);
  if (mid === -1) return [words, ""];
  return [words.slice(0, mid), words.slice(mid + 1)];
}
