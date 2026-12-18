import {lookup} from 'node:dns/promises';
import {service} from '../src/lib/mediaServer.js';

const host = 'demctbygmsrlycyaewwy.supabase.co';
async function check() {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '') !== 'https://' + host)
    throw Error('Check NEXT_PUBLIC_SUPABASE_URL in .env.local. Expected the STELLARA project.');
  const results = await Promise.all([host, 'mcp.supabase.com', 'registry.npmjs.org'].map(async name => {
    try { await lookup(name); return 'OK'; } catch (e) { return e.code || 'failed'; }
  }));
  console.log('DNS (project, MCP, npm):', results.join(', '));
  if (results[0] !== 'OK') throw Error(results.includes('OK')
    ? 'Project hostname unavailable. Check project status and URL in Supabase.'
    : 'Network DNS unavailable here. Run this check on a connected computer.');
  const db = service();
  let ready = true;
  for (const table of ['collections','products','image_assets','image_variants','image_processing_jobs']) {
    const {error,status,count} = await db.from(table).select('*',{count:'exact'}).limit(0)
      .abortSignal(AbortSignal.timeout(10000));
    console.log(table, error ? 'Failed HTTP ' + status + ' ' + (error.code || 'request failed') : 'OK, rows ' + (count ?? 'unknown'));
    if (error) ready = false;
    if (status === 401 || !status) throw Error('Check the project key and HTTPS connectivity.');
  }
  for (const [name, expected] of [['stellara-originals',false],['stellara-variants',true],['stellara-receipts',false]]) {
    const {data,error} = await db.storage.getBucket(name);
    const ok = !error && data?.public === expected;
    console.log(name,ok ? 'OK' : (error?.code || 'Check existence, access and bucket visibility'));
    if(!ok) ready = false;
  }
  if(!ready) throw Error('Media prerequisites incomplete. Review the checks above before migration.');
  console.log('Read-only checks passed. No uploads or database changes made.');
}
check().catch(error => {
  console.error(error instanceof Error ? error.message : 'Supabase request failed');
  process.exitCode=1;
});
