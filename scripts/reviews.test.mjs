import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {invitation,eligible,validReview,validToken,aggregate,digest,cleanPhoto} from '../src/lib/reviews.js';
import {imageUrls,productVideo} from '../src/lib/productMedia.js';

test('only delivered lines with the matching item qualify',()=>{
 const line={type:'Cart Order (example)',status:'delivered',id:'order',product_id:'item'};
 for(const status of ['new','confirmed','closed'])assert.equal(invitation({...line,status}),null);
 assert.equal(invitation({...line,type:'Sample Request'}),null);
 assert.equal(eligible(line,'other'),false);
 const a=invitation(line);
 assert.ok(validToken(a.token));
 assert.notEqual(a.token,invitation(line).token);
 assert.equal(a.row.token_hash,digest(a.token));
 assert.ok(!JSON.stringify(a.row).includes(a.token));
});
test('ratings require feedback and empty lists never generate stars',()=>{
 for(const n of [0,6,2.5,NaN])assert.equal(validReview(n,'good'),false);
 assert.equal(validReview(1,'   '),false);
 assert.equal(validReview(1,'Did not fit'),true);
 assert.equal(aggregate([]),undefined);
 assert.equal(aggregate([{rating:5},{rating:1}]).ratingValue,3);
});
test('photo conversion strips metadata and rejects disguised content',async()=>{
 const img=await sharp({create:{width:900,height:120,channels:3,background:'red'}}).jpeg().withMetadata().toBuffer();
 const info=await sharp(Buffer.from(await cleanPhoto(new Blob([img])),'base64')).metadata();
 assert.equal(info.width,800);assert.equal(info.exif,undefined);assert.equal(info.format,'webp');
 await assert.rejects(cleanPhoto(new Blob(['<svg/>'])));
 await assert.rejects(cleanPhoto(new Blob([Buffer.alloc(3000001)])));
});
test('image search includes distinct colour views and skips invalid sources',()=>{
 const p={defaultImg:'/a.jpg',images:['/a.jpg','data:,x'],colors:{red:'/b.jpg'}};
 assert.deepEqual(imageUrls(p,'https://test.com'),['https://test.com/a.jpg','https://test.com/b.jpg']);
 assert.equal(productVideo(p,'https://test.com'),null);
});

test('pendant films have matching local video and poster assets', async () => {
  const {access} = await import('node:fs/promises');
  for (const name of ['eternal-halo', 'princess-arch']) {
    const video = productVideo({slug:'the-' + name + '-pendant'}, 'https://example.org');
    assert.equal(video.duration, 'PT10S');
    for (const url of [video.contentUrl, video.thumbnailUrl]) {
      assert.ok(new URL(url).pathname.startsWith('/films/' + name + '.'));
      await access('public' + new URL(url).pathname);
    }
  }
  assert.equal(productVideo({slug:'midnight-eclipse-suite'}, 'https://example.org'), null);
});
