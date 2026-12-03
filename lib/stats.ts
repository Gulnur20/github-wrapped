

import type { ContributionDay, GitHubData, HeatmapCell, Repo, WrappedStats } from "./types";

const WEEKDAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

export function nextDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function longestStreak(days: ContributionDay[]) {
  let best = { length: 0, start: null as string | null, end: null as string | null };
  let currentLength = 0;
  let currentStart: string | null = null;
  let prevDate: string | null = null;

  for (const day of days) {
   
    const isConsecutive = prevDate !== null && nextDay(prevDate) === day.date;

    if (day.contributionCount > 0) {
      if (currentLength > 0 && isConsecutive) {
        currentLength++;
      } else {
        currentLength = 1;
        currentStart = day.date;
      }
      if (currentLength > best.length) {
        best = { length: currentLength, start: currentStart, end: day.date };
      }
    } else {
      currentLength = 0;
    }
    prevDate = day.date;
  }
  return best;
}

export function weekdayTotals(days: ContributionDay[]) {
  const totals = new Array(7).fill(0);
  for (const d of days) totals[d.weekday] += d.contributionCount;
  const order = [1, 2, 3, 4, 5, 6, 0];
  return order.map((i) => ({ name: WEEKDAYS[i], count: totals[i] }));
}


export function monthTotals(days: ContributionDay[]) {
  const totals = new Array(12).fill(0);
  for (const d of days) {
    const month = Number(d.date.slice(5, 7)) - 1; 
    totals[month] += d.contributionCount;
  }
  return totals.map((count, i) => ({ name: MONTHS[i], count }));
}