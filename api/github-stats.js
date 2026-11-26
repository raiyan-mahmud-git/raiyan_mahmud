const USER = 'raiyan-mahmud-git';
const GRAPHQL_URL = 'https://api.github.com/graphql';
const CACHE_SECONDS = 900;
const query = `query($login:String!, $yearFrom:DateTime!, $yearTo:DateTime!, $twelveFrom:DateTime!, $after:String) {
  user(login:$login) {
    followers { totalCount }
    following { totalCount }
    repositories(first:100, after:$after, privacy:PUBLIC, ownerAffiliations:OWNER, orderBy:{field:UPDATED_AT,direction:DESC}) {
      totalCount pageInfo { hasNextPage endCursor }
      nodes { name description url stargazerCount forkCount primaryLanguage { name } }
    }
    year: contributionsCollection(from:$yearFrom,to:$yearTo) { contributionCalendar { totalContributions weeks { contributionDays { contributionCount date } } } }
    twelve: contributionsCollection(from:$twelveFrom,to:$yearTo) { contributionCalendar { totalContributions } }
  }
}`;

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=3600`);
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({error:'Method not allowed'}); }
  const token = process.env.GITHUB_TOKEN;
  if (!token) return res.status(503).json({error:'GitHub statistics are not configured yet.'});
  try {
    const now = new Date();
    const yearFrom = new Date(Date.UTC(now.getUTCFullYear(), 0, 1)).toISOString();
    const twelveFrom = new Date(Date.UTC(now.getUTCFullYear()-1, now.getUTCMonth(), now.getUTCDate()+1)).toISOString();
    const yearTo = now.toISOString();
    let after = null, totalStars = 0, totalForks = 0, latest = [], reposCount = 0, user = null;
    do {
      const response = await fetch(GRAPHQL_URL, {method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json','User-Agent':'raiyan-portfolio-stats'},body:JSON.stringify({query,variables:{login:USER,yearFrom,yearTo,twelveFrom,after}})});
      if (!response.ok) { const e = new Error('GitHub API request failed'); e.status=response.status; throw e; }
      const result = await response.json();
      if (result.errors?.length) { const e = new Error('GitHub query failed'); e.status=502; throw e; }
      user=result.data?.user;
      if (!user) { const e = new Error('GitHub profile unavailable'); e.status=404; throw e; }
      const repos=user.repositories; reposCount=repos.totalCount;
      for (const repo of repos.nodes) {
        totalStars += repo.stargazerCount; totalForks += repo.forkCount;
        if (latest.length<6) latest.push({name:repo.name,description:repo.description,url:repo.url,stars:repo.stargazerCount,forks:repo.forkCount,language:repo.primaryLanguage?.name||null});
      }
      after=repos.pageInfo.hasNextPage?repos.pageInfo.endCursor:null;
    } while(after);
    const year=user.year;
    const calendar=year.contributionCalendar;
    return res.status(200).json({profile:{publicRepos:reposCount,totalStars,totalForks,followers:user.followers.totalCount,following:user.following.totalCount},contributions:{year:calendar.totalContributions,last12Months:user.twelve.contributionCalendar.totalContributions,days:calendar.weeks.flatMap(w=>w.contributionDays)},repositories:latest,fetchedAt:now.toISOString()});
  } catch (error) {
    console.error('GitHub stats request failed:', error.status || 'network');
    const status=error.status===404?404:error.status===401||error.status===403?502:error.status||502;
    return res.status(status).json({error:status===502?'GitHub statistics are temporarily unavailable.':'GitHub statistics are temporarily unavailable.'});
  }
};
