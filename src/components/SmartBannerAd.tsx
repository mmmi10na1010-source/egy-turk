import React from 'react';
import { AdSlot } from './AdSlot';

export const DEFAULT_SMARTLINK_URL = 'https://directyp.org/4/d31be90179f3df70157b4a3f55ac2970';

interface SmartBannerAdProps {
  customHtml?: string;
  isCustomEnabled?: boolean;
  smartlinkUrl?: string;
  variant?: 'home' | 'player' | 'episodes';
  titleHint?: string;
  className?: string;
}

export const SmartBannerAd: React.FC<SmartBannerAdProps> = ({
  customHtml,
  isCustomEnabled = true,
  className = ''
}) => {
  const hasCustomBanner = Boolean(isCustomEnabled && customHtml && customHtml.trim());

  if (!hasCustomBanner) {
    return null;
  }

  return (
    <div className={className}>
      <AdSlot htmlContent={customHtml} label="إعلان ممول" className="my-0" />
    </div>
  );
};
