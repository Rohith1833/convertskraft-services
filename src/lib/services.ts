import servicesData from '../data/services.json';
import { site, portfolioContactUrl, whatsappIsPlaceholder } from './site';

export interface CreativeService {
  id: string;
  name: string;
  price: string;
}

export interface AiFullStackService {
  id: string;
  name: string;
  buildFee: string;
  monthlyFee: string;
}

export interface MonthlyPackage {
  id: string;
  name: string;
  price: string;
  highlighted: boolean;
  deliverables: string[];
}

export interface ServicesData {
  pageTitle: string;
  pageDescription: string;
  creative: {
    index: string;
    title: string;
    pricePrefix: string;
    items: CreativeService[];
  };
  aiFullStack: {
    index: string;
    title: string;
    subtitle: string;
    pricePrefix: string;
    items: AiFullStackService[];
  };
  packages: {
    index: string;
    title: string;
    pricePrefix: string;
    items: MonthlyPackage[];
  };
  notes: string[];
}

export interface ServiceEnquiryCta {
  label: string;
  href: string;
  external: boolean;
}

export const services = servicesData as ServicesData;

export function getServiceWhatsappUrl(serviceName: string): string | null {
  if (whatsappIsPlaceholder) return null;
  const digits = site.whatsappNumber.replace(/[^\d]/g, '');
  if (!digits) return null;
  const text = `Hi ${site.brand}, I'd like to enquire about: ${serviceName}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function getServiceEnquiryCta(serviceName: string): ServiceEnquiryCta {
  const whatsappUrl = getServiceWhatsappUrl(serviceName);
  if (whatsappUrl) {
    return {
      label: 'Enquire on WhatsApp',
      href: whatsappUrl,
      external: true,
    };
  }
  return {
    label: 'Enquire',
    href: portfolioContactUrl,
    external: false,
  };
}
