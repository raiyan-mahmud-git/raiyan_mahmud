const USER = 'raiyan-mahmud-git';
const GRAPHQL_URL = 'https://api.github.com/graphql';
const REST = 'https://api.github.com';
const CACHE_SECONDS = 900;
const query = `query($login:String!, $from:DateTime!, $to:DateTime!, $after:String) {
  user(login:$login) {
    repositories(first:100, after:$after, privacy:PUBLIC, ownerAffiliations:OWNER, orderBy:{field:UPDATED_AT,direction:DESC}) {
      totalCount pageInfo { hasNextPage endCursor }
      nodes { name description url stargazerCount forkCount primaryLanguage { name } }
    }
    contributionsCollection(from:$from,to:$to) {
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount date } } }
    }
  }
}`;
async function ghFetch(url, token) {
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'raiyan-portfolio-stats' } });
  if (!r.ok) { const e = new Error(`GitHub API returned ${r.status}`); e.status = r.status; throw e; }
  return r.json();
}
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=3600`);
  if (req.method !== 'GET') { res.setHeader('Allow','GET'); return res.status(405).json({error:'Method not allowed'}); }
  const token = process.env.GITHUB_TOKEN;
  if (!token) return res.status(503).json({error:'GitHub statistics are not configured yet.'});
  try {
    const profile = await ghFetch(`${REST}/users/${USER}`, token);
    const now = new Date();
    const fromYear = new Date(Date.UTC(now.getUTCFullYear(), 0, 1)).toISOString();
    const from12 = new Date(Date.UTC(now.getUTCFullYear()-1, now.getUTCMonth(), now.getUTCDate()+1)).toISOString();
    const to = now.toISOString();
    let after = null, count = 0, totalStars = 0, totalForks = 0, latest = [], calendarYear = null, calendar12 = null;
    do {
      const payload = await fetch(GRAPHQL_URL, { method:'POST', headers:{Authorization:`Bearer ${token}`, 'Content-Type':'application/json', 'User-Agent':'raiyan-portfolio-stats'}, body:JSON.stringify({query,variables:{login:USER,from:fromYear,to,after}}) });
      if (!payload.ok) { const e=new Error(`GitHub GraphQL returned ${payload.status}`);e.status=payload.status;throw e; }
      const result = await payload.json();
      if (result.errors?.length) { const e=new Error('GitHub could not provide contribution data. Check the token and try again.');e.status=502;throw e; }
      const user = result.data?.user; if (!user) { const e=new Error('GitHub profile was not found.');e.status=404;throw e; }
      const repos = user.repositories;
      count = repos.totalCount;
      for (const repo of repos.nodes) { totalStars += repo.stargazerCount; totalForks += repo.forkCount; if(latest.length<6)latest.push({name:repo.name,description:repo.description,url:repo.url,stars:repo.stargazerCount,forks:repo.forkCount,language:repo.primaryLanguage?.name||null}); }
      calendarYear ||= user.contributionsCollection.contributionCalendar;
      if (!calendar12) {
        const q12 = `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{totalContributions weeks{contributionDays{contributionCount date}}}}}}`;
        const rr=await fetch(GRAPHQL_URL,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json','User-Agent':'raiyan-portfolio-stats'},body:JSON.stringify({query:q12,variables:{login:USER,from:from12,to}})});
        if(!rr.ok) {const e=new Error(`GitHub GraphQL returned ${rr.status}`);e.status=rr.status;throw e;}
        const jj=await rr.json();if(jj.errors?.length||!jj.data?.user){const e=new Error('GitHub could not provide contribution data.');e.status=502;throw e;}
        calendar12=jj.data.user.contributionsCollection.contributionCalendar;
      }
      after = repos.pageInfo.hasNextPage ? repos.pageInfo.endCursor : null;
    } while(after);
    const days = calendarYear.weeks.flatMap(w=>w.contributionDays);
    const last12Days = calendar12.weeks.flatMap(w=>w.contributionDays);
    return res.status(200).json({profile:{publicRepos:count,totalStars,totalForks,followers:profile.followers,following:profile.following},contributions:{year:calendarYear.totalContributions,last12Months:calendar12.totalContributions,days},repositories:latest,fetchedAt:now.toISOString()});
  } catch (error) {
    console.error('GitHub stats request failed:', error.status || 'network');
    return res.status(error.status===404?404:error.status===401||error.status===403?502:error.status||502).json({error:error.status===401||error.status===403?'GitHub authorization failed. Check the server token permissions.':'GitHub statistics are temporarily unavailable.'});
  }
};
