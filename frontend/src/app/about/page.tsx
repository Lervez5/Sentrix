'use client';

import LandingNavbar from '@/components/LandingNavbar';
import LandingFooter from '@/components/LandingFooter';
import PremiumPlaceholder from '@/components/PremiumPlaceholder';

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#0a0a0a]">
      <LandingNavbar />
      <main className="flex-1 pt-20">
        <PremiumPlaceholder 
          title="The Sentrix Mission" 
          description="We are building the decentralized foundation for the future of secrets management. From a dorm room experiment to enterprise security."
          category="Our Mission"
        />
      </main>
      <LandingFooter />
    </div>
  );
}
