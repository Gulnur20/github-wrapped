
export interface ContributionDay {
  date: string;             
  contributionCount: number; 
  weekday: number;           
}

export interface RepoLanguage {
  name: string;  
  color: string;  
  size: number;  
}


export interface Repo {
  name: string;              
  stargazerCount: number;     
  createdAt: string;         
  languages: RepoLanguage[];  
}

export interface GitHubData {
  login: string;                
  name: string | null;          
  avatarUrl: string;            
  totalCommits: number;         
  totalPullRequests: number;    
  totalIssues: number;          
  newRepos: number;             
  privateContributions: number; 
  days: ContributionDay[];      
  repos: Repo[];                
}


export interface HeatmapCell {
  date: string;
  level: 0 | 1 | 2 | 3 | 4; 
  inStreak: boolean;       
}


export interface WrappedStats {
  // 👤 Giriş kartı
  user: { login: string; name: string | null; avatarUrl: string };
  year: number;

  totalContributions: number;
  totalCommits: number;
  totalPullRequests: number;
  totalIssues: number;
  newRepos: number;


  activeDays: number;
  longestStreak: { length: number; start: string | null; end: string | null };
  heatmap: HeatmapCell[];


  busiestDay: { date: string | null; count: number };
  bestWeekday: { name: string; count: number };
  weekdayTotals: { name: string; count: number }[];
  busiestMonth: { name: string; count: number };
  monthTotals: { name: string; count: number }[];

 
  languages: { name: string; color: string; percent: number }[];


  topRepo: { name: string; stars: number } | null;


  personality: { title: string; emoji: string; description: string };
}