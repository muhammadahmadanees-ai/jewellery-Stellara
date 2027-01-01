import {aliases,pages} from './src/lib/gardenRoutes.mjs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader:false,
  async redirects(){
    const routes={...aliases,...Object.fromEntries(pages.map(p=>[p,'/'+p]))};
    return [
      {source:'/artificial-jewellery-punjab', destination:'/artificial-jewellery-lahore', permanent:true},
      {source:'/garden',destination:'/',permanent:false},
      ...Object.entries(routes).map(([path,destination])=>({source:'/garden/'+path,destination,permanent:false})),
      ...['products','collections','guides'].map(group=>({source:'/garden/'+group+'/:slug',destination:'/'+group+'/:slug',permanent:false})),
    ];
  },
  async headers() {
    return [{
      source:'/:path*',
      headers:[
        {key:'Content-Security-Policy-Report-Only',value:"base-uri 'self'; object-src 'none'; frame-ancestors 'self'"},
        {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
        {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
        {key:'X-Frame-Options',value:'SAMEORIGIN'},
      ],
    },{
      source: '/stellara-variants/v1/:hash/:file',
      headers: [{key:'Cache-Control',value:'public, max-age=31536000, immutable'}],
    }];
  },
  images: {
    // Allow Next.js to optimize images served from Supabase Storage
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'demctbygmsrlycyaewwy.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
    // Aggressive caching: browsers cache optimized images for 1 year
    minimumCacheTTL: 31536000,
    // Serve modern formats (60-80% smaller, visually identical)
    formats: ['image/webp', 'image/avif'],
  },
};

export default nextConfig;

