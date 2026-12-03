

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

export function languageBreakdown(repos: Repo[], top = 5) {

  const map = new Map<string, { color: string; size: number }>();
  for (const repo of repos) {
    for (const lang of repo.languages) {
      const prev = map.get(lang.name);
      map.set(lang.name, { color: lang.color, size: (prev?.size ?? 0) + lang.size });
    }
  }

  
  const total = [...map.values()].reduce((sum, l) => sum + l.size, 0);
  if (total === 0) return [];


  const sorted = [...map.entries()]
    .map(([name, v]) => ({ name, color: v.color, percent: (v.size / total) * 100 }))
    .sort((a, b) => b.percent - a.percent);


  const result = sorted.slice(0, top);
  const rest = sorted.slice(top).reduce((sum, l) => sum + l.percent, 0);
  if (rest > 0) result.push({ name: "Diğer", color: "#8b8b8b", percent: rest });


  return result.map((l) => ({ ...l, percent: Math.round(l.percent * 10) / 10 }));
}

export function personality(days: ContributionDay[], streak: number) {
  const total = days.reduce((s, d) => s + d.contributionCount, 0);
  const active = days.filter((d) => d.contributionCount > 0).length;
  const weekend = days
    .filter((d) => d.weekday === 0 || d.weekday === 6)
    .reduce((s, d) => s + d.contributionCount, 0);

  if (total === 0)
    return { title: "Sessiz Gözlemci", emoji: "🌙", description: "Bu yıl kod yerine fikir biriktirdin. Seneye senin yılın!" };
  if (streak >= 30)
    return { title: "Durdurulamaz", emoji: "🔥", description: `Tam ${streak} gün üst üste kod yazdın. Bu bir alışkanlık değil, yaşam tarzı!` };
  if (weekend / total > 0.4)
    return { title: "Hafta Sonu Savaşçısı", emoji: "⚔️", description: "Herkes dinlenirken sen kod yazıyordun." };
  if (active / days.length > 0.6)
    return { title: "İstikrar Abidesi", emoji: "🏛️", description: "Yılın çoğu gününde bir şeyler ürettin." };
  return { title: "Dengeli Geliştirici", emoji: "⚖️", description: "Kodla hayatı dengelemeyi bildin." };
}

export function heatmapCells(
  days: ContributionDay[],
  streak: { start: string | null; end: string | null },
): HeatmapCell[] {

  const counts = days.map((d) => d.contributionCount).filter((c) => c > 0).sort((a, b) => a - b);

  const quantile = (p: number) => (counts.length ? counts[Math.floor((counts.length - 1) * p)] : 0);
  const [q1, q2, q3] = [quantile(0.25), quantile(0.5), quantile(0.75)];
  return days.map((d) => {
    const c = d.contributionCount;
    const level = (c === 0 ? 0 : c <= q1 ? 1 : c <= q2 ? 2 : c <= q3 ? 3 : 4) as HeatmapCell["level"];
    const inStreak = streak.start !== null && streak.end !== null && d.date >= streak.start && d.date <= streak.end;
    return { date: d.date, level, inStreak };
  });
}

export function computeStats(data: GitHubData, year: number): WrappedStats {

  const days = data.days.filter((d) => d.date.startsWith(String(year)));


  const totalContributions = days.reduce((s, d) => s + d.contributionCount, 0);
  const streak = longestStreak(days);
  const weekdays = weekdayTotals(days);
  const months = monthTotals(days);


  const busiest = days.reduce<ContributionDay | null>(
    (best, d) => (!best || d.contributionCount > best.contributionCount ? d : best), null);


  const maxBy = <T extends { count: number }>(arr: T[]) =>
    arr.reduce((a, b) => (b.count > a.count ? b : a));


  const topRepo = data.repos.length
    ? data.repos.reduce((a, b) => (b.stargazerCount > a.stargazerCount ? b : a))
    : null;


  return {
    user: { login: data.login, name: data.name, avatarUrl: data.avatarUrl },
    year,
    totalContributions,
    totalCommits: data.totalCommits,
    totalPullRequests: data.totalPullRequests,
    totalIssues: data.totalIssues,
    newRepos: data.newRepos,
    activeDays: days.filter((d) => d.contributionCount > 0).length,
    longestStreak: streak,
    busiestDay: { date: busiest?.date ?? null, count: busiest?.contributionCount ?? 0 },
    bestWeekday: maxBy(weekdays),
    weekdayTotals: weekdays,
    busiestMonth: maxBy(months),
    monthTotals: months,
    languages: languageBreakdown(data.repos),
    topRepo: topRepo ? { name: topRepo.name, stars: topRepo.stargazerCount } : null,
    personality: personality(days, streak.length),
    heatmap: heatmapCells(days, streak),
  };
}