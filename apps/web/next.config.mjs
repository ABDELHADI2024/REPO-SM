/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@sms/core', '@sms/i18n', '@sms/ui'],
};
export default nextConfig;
