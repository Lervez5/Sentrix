'use client';

import LandingNavbar from '@/components/LandingNavbar';
import LandingFooter from '@/components/LandingFooter';
import PremiumPlaceholder from '@/components/PremiumPlaceholder';

export default function ShowcasePage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#0a0a0a]">
      <LandingNavbar />
      <main className="flex-1 pt-20">
        <PremiumPlaceholder 
          title="Sentrix Showcase" 
          description="A gallery of world-class engineering teams building with Sentrix. High-fidelity case studies and infrastructure benchmarks are arriving soon."
          category="Engineering Excellence"
        />
      </main>
      <LandingFooter />
    </div>
  );
}
