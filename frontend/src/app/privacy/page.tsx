'use client';

import LandingNavbar from '@/components/LandingNavbar';
import LandingFooter from '@/components/LandingFooter';
import PremiumPlaceholder from '@/components/PremiumPlaceholder';

export default function PrivacyPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#0a0a0a]">
      <LandingNavbar />
      <main className="flex-1 pt-20">
        <PremiumPlaceholder 
          title="Privacy Policy" 
          description="Your data privacy is our absolute priority. We're finalizing our zero-knowledge data handling legal framework."
          category="Legal & Trust"
        />
      </main>
      <LandingFooter />
    </div>
  );
}
