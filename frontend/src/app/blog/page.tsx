'use client';

import LandingNavbar from '@/components/LandingNavbar';
import LandingFooter from '@/components/LandingFooter';
import PremiumPlaceholder from '@/components/PremiumPlaceholder';

export default function BlogPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#0a0a0a]">
      <LandingNavbar />
      <main className="flex-1 pt-20">
        <PremiumPlaceholder 
          title="Engineering Blog" 
          description="Deep technical dives into cryptography, Rust backends, and Next.js optimization. Our first articles are being peer-reviewed."
          category="Technical Writing"
        />
      </main>
      <LandingFooter />
    </div>
  );
}
