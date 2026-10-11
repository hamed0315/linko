
import withSerwistInit from '@serwist/next';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'qrmenu-media.s3.ir-thr-at1.arvanstorage.ir',
      },
    ],
  },
};

const withSerwist = withSerwistInit({
  swSrc: 'src/app/sw.ts',
  swDest: 'public/sw-pwa.js',
  disable: process.env.NODE_ENV === 'development',
  reloadOnOnline: true,
  cacheOnNavigation: true,
  // فقط پنل — قالب مشتری/لندینگ/ادمین precache نشن
  exclude: [/^\/admin/, /^\/m\//, /^\/$/],
});

export default withSerwist(nextConfig);
