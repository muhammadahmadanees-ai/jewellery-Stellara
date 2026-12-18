import {service,checked} from '../src/lib/mediaServer.js';
import {processJob} from './process-job.mjs';
const db=service();
for(let i=0;i<20;i++){
  const [job]=await checked(db.rpc('claim_image'));
  if(!job) break;
  if(!await processJob(db,job)) process.exitCode=1;
}
