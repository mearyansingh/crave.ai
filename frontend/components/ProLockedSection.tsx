"use client";

import PricingModal from "@/components/PricingModal";
import { Button } from "@/components/ui/button";

interface ProLockedSectionProps {
  isPro: boolean;
  lockText: string;
  ctaText?: string;
  children: React.ReactNode;
}

export default function ProLockedSection({
  isPro,
  lockText,
  ctaText = "Upgrade to Pro →",
  children,
}: ProLockedSectionProps) {
  return (
    <div className="relative">
      {/* LOCKED CONTENT */}
      <div className={!isPro ? "blur-sm pointer-events-none" : ""}>
        {children}
      </div>

      {/* OVERLAY */}
      {!isPro && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <div className="bg-white/90 border border-stone-200 rounded-xl px-4 py-3 text-center shadow-sm">
            <div className="text-sm font-semibold text-stone-900 mb-2">
              🔒 {lockText}
            </div>
            <PricingModal>
              <Button
                // variant="ghost"
                className="text-lime-600 bg-lime-50 hover:bg-lime-200 hover:text-lime-700"
              >
                {ctaText}
              </Button>
            </PricingModal>
          </div>
        </div>
      )}
    </div>
  );
}
