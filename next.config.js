/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required by the Dockerfile, which copies .next/standalone into the runtime image.
  output: 'standalone',
  eslint: {
    // Linting runs as its own CI step.
    ignoreDuringBuilds: true,
  },
}

module.exports = nextConfig
