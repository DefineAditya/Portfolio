export function resolveOrigin(config,env=process.env){
  const configured=env.SITE_ORIGIN||config.origin;
  const deploymentHost=env.VERCEL_PROJECT_PRODUCTION_URL||env.VERCEL_URL;
  if(env.VERCEL&&!configured&&!deploymentHost)throw Error('Enable Vercel system environment variables, or set SITE_ORIGIN to your public https:// address.');
  const url=new URL(configured||(deploymentHost?'https://'+deploymentHost:'http://localhost:4173'));
  const local=!env.VERCEL&&url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname);
  if((url.protocol!=='https:'&&!local)||url.username||url.password)throw Error('Public SITE_ORIGIN must be an HTTPS origin, e.g. https://example.com');
  return url.origin;
}
