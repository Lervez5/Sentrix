'use client';

import LandingNavbar from '@/components/LandingNavbar';
import LandingFooter from '@/components/LandingFooter';
import PremiumPlaceholder from '@/components/PremiumPlaceholder';

export default function EnterprisePage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#0a0a0a]">
      <LandingNavbar />
      <main className="flex-1 pt-20">
        <PremiumPlaceholder 
          title="Sentrix for Enterprise" 
          description="SAML SSO, SCIM provisioning, and absolute data sovereignty. Secure your organization with the world's most advanced secret platform."
          category="Corporate Security"
        />
      </main>
      <LandingFooter />
    </div>
  );
}
