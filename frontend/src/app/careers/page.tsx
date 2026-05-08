'use client';

import LandingNavbar from '@/components/LandingNavbar';
import LandingFooter from '@/components/LandingFooter';
import PremiumPlaceholder from '@/components/PremiumPlaceholder';

export default function CareersPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#0a0a0a]">
      <LandingNavbar />
      <main className="flex-1 pt-20">
        <PremiumPlaceholder 
          title="Join the Security Revolution" 
          description="We're always looking for cryptographers, Rust experts, and UI enthusiasts. Check back soon for our open roles."
          category="Join Us"
        />
      </main>
      <LandingFooter />
    </div>
  );
}
