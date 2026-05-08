'use client';

import LandingNavbar from '@/components/LandingNavbar';
import LandingFooter from '@/components/LandingFooter';
import PremiumPlaceholder from '@/components/PremiumPlaceholder';

export default function PricingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#0a0a0a]">
      <LandingNavbar />
      <main className="flex-1 pt-20">
        <PremiumPlaceholder 
          title="Pricing for every scale" 
          description="From solo developers to global enterprises. We're finalizing our decentralized billing infrastructure. Get notified when we launch."
          category="Secure Billing"
        />
      </main>
      <LandingFooter />
    </div>
  );
}
