import process from 'node:process';
import path from 'node:path';
import sharp from 'sharp';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ size: '96' }, { size: '180' }];
}

export async function GET(_request, { params }) {
  const { size } = await params;
  if (!['96', '180'].includes(size)) return new Response(null, { status: 404 });
  const png = await sharp(path.join(process.cwd(), 'public', 'logo.png'))
    .resize(Number(size), Number(size), { fit: 'contain' })
    .png()
    .toBuffer();
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
}