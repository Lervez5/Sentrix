'use client';

import LandingNavbar from '@/components/LandingNavbar';
import LandingFooter from '@/components/LandingFooter';
import PremiumPlaceholder from '@/components/PremiumPlaceholder';

export default function ChangelogPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#0a0a0a]">
      <LandingNavbar />
      <main className="flex-1 pt-20">
        <PremiumPlaceholder 
          title="Changelog" 
          description="Every update, security patch, and performance optimization documented in real-time. We're migrating our historical logs to this new format."
          category="Platform Updates"
        />
      </main>
      <LandingFooter />
    </div>
  );
}
