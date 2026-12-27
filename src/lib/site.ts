import siteData from '../data/site.json';
import { SITE_URL, PORTFOLIO_URL, getDisplayHost } from '../config/urls.mjs';

export const site = siteData;
export const siteUrl = SITE_URL;
export const portfolioUrl = PORTFOLIO_URL;
export const displayHost = getDisplayHost(SITE_URL);

export const portfolioNav = [
  { label: 'Work', href: `${PORTFOLIO_URL}/#work` },
  { label: 'Capabilities', href: `${PORTFOLIO_URL}/#capabilities` },
  { label: 'Process', href: `${PORTFOLIO_URL}/#process` },
  { label: 'Studio', href: `${PORTFOLIO_URL}/#studio` },
];

export const portfolioContactUrl = `${PORTFOLIO_URL}/#contact`;

export function isPlaceholderValue(value: string | undefined | null, token: string): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return trimmed === '' || trimmed === token || trimmed.toUpperCase().includes('PLACEHOLDER');
}

export const whatsappIsPlaceholder = isPlaceholderValue(site.whatsappNumber, 'WHATSAPP_NUMBER');
export const linkedinIsPlaceholder = isPlaceholderValue(site.linkedinUrl, 'LINKEDIN_URL');

export function getLinkedinUrl(): string | null {
  if (linkedinIsPlaceholder) return null;
  return site.linkedinUrl;
}
