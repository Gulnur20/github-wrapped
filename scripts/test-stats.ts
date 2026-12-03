

import { computeStats, longestStreak, nextDay } from "../lib/stats";
import type { ContributionDay, GitHubData } from "../lib/types";


let passed = 0;
function check(name: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? "✅" : "❌"} ${name}${ok ? "" : `\n   beklenen: ${JSON.stringify(expected)}\n   gelen:    ${JSON.stringify(actual)}`}`);
  if (ok) passed++;
  else process.exitCode = 1;
}

check("nextDay normal gün", nextDay("2026-03-14"), "2026-03-15");
check("nextDay ay sonu", nextDay("2026-02-28"), "2026-03-01");
check("nextDay yıl sonu", nextDay("2025-12-31"), "2026-01-01");

const mini: ContributionDay[] = [
  { date: "2026-01-01", contributionCount: 2, weekday: 4 },
  { date: "2026-01-02", contributionCount: 1, weekday: 5 },
  { date: "2026-01-03", contributionCount: 0, weekday: 6 },
  { date: "2026-01-04", contributionCount: 5, weekday: 0 },
  { date: "2026-01-05", contributionCount: 3, weekday: 1 },
  { date: "2026-01-06", contributionCount: 1, weekday: 2 },
];
check("en uzun seri (3 gün, 4-6 Ocak)", longestStreak(mini), { length: 3, start: "2026-01-04", end: "2026-01-06" });
check("hiç katkı yoksa seri 0", longestStreak([{ date: "2026-01-01", contributionCount: 0, weekday: 4 }]),
  { length: 0, start: null, end: null });


let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const days: ContributionDay[] = [];
let date = "2026-01-01";
while (date.startsWith("2026")) {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  const inSummerBurst = date >= "2026-07-01" && date <= "2026-07-20"; // 20 günlük kesin seri
  const count = inSummerBurst ? 1 + Math.floor(rand() * 8) : rand() < 0.45 ? Math.floor(rand() * 10) : 0;
  days.push({ date, contributionCount: count, weekday });
  date = nextDay(date);
}

const fake: GitHubData = {
  login: "ornek-kullanici",
  name: "Örnek Kullanıcı",
  avatarUrl: "https://avatars.githubusercontent.com/u/0",
  totalCommits: 512, totalPullRequests: 14, totalIssues: 6, newRepos: 9, privateContributions: 40,
  days,
  repos: [
    { name: "desen-olusturucu", stargazerCount: 12, createdAt: "2026-11-28", languages: [
      { name: "Python", color: "#3572A5", size: 40000 }] },
    { name: "kombin-app", stargazerCount: 5, createdAt: "2026-03-01", languages: [
      { name: "C#", color: "#178600", size: 90000 }, { name: "HTML", color: "#e34c26", size: 10000 }] },
    { name: "github-wrapped", stargazerCount: 30, createdAt: "2026-11-28", languages: [
      { name: "TypeScript", color: "#3178c6", size: 50000 }, { name: "CSS", color: "#563d7c", size: 8000 },
      { name: "JavaScript", color: "#f1e05a", size: 2000 }] },
  ],
};

const stats = computeStats(fake, 2026);
check("365 günün hepsi işlendi", days.length, 365);
check("en uzun seri en az 20 gün", stats.longestStreak.length >= 20, true);
check("en çok yıldızlı repo", stats.topRepo, { name: "github-wrapped", stars: 30 });
check("dil yüzdeleri toplamı ~100", Math.round(stats.languages.reduce((s, l) => s + l.percent, 0)), 100);
check("ilk dil C#", stats.languages[0].name, "C#");
check("ısı haritasında 365 hücre", stats.heatmap.length, 365);
check("serideki hücre sayısı = seri uzunluğu", stats.heatmap.filter((c) => c.inStreak).length, stats.longestStreak.length);
check("katkısız gün seviyesi 0", stats.heatmap.every((c, i) => (days[i].contributionCount === 0) === (c.level === 0)), true);

console.log(`\n${passed} test geçti.\n`);
console.log("Örnek özet çıktısı:");
console.log(JSON.stringify({ ...stats, weekdayTotals: undefined, monthTotals: undefined, heatmap: undefined }, null, 2));