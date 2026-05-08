'use client';

import LandingNavbar from '@/components/LandingNavbar';
import LandingFooter from '@/components/LandingFooter';
import PremiumPlaceholder from '@/components/PremiumPlaceholder';

export default function TermsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#0a0a0a]">
      <LandingNavbar />
      <main className="flex-1 pt-20">
        <PremiumPlaceholder 
          title="Terms of Service" 
          description="The legal foundation for the Sentrix platform. Clear, fair, and focused on protecting your infrastructure."
          category="Legal Core"
        />
      </main>
      <LandingFooter />
    </div>
  );
}
