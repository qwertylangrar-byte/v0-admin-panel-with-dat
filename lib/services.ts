/**
 * Service Types and Configuration
 * These match the services available in the Telegram bot
 */

import {
  MessageSquare,
  Cloud,
  FileCode2,
  Landmark,
  Nfc,
  CreditCard,
  Webhook,
  TrendingUp,
  ShoppingBag,
  Radio,
  Mail,
  type LucideIcon,
} from 'lucide-react'

export interface Service {
  id: string;
  name: string;
  icon: LucideIcon;
  description: string;
  category: 'call' | 'payment' | 'utility';
  enabled: boolean;
}

export const SERVICES: Service[] = [
  {
    id: 'social-media',
    name: 'Social Media',
    icon: MessageSquare,
    description: 'Calls for social networks and messengers',
    category: 'call',
    enabled: true,
  },
  {
    id: 'cloud-services',
    name: 'Cloud Services',
    icon: Cloud,
    description: 'Calls for cloud services',
    category: 'call',
    enabled: true,
  },
  {
    id: 'custom-script',
    name: 'Custom Script',
    icon: FileCode2,
    description: 'Custom call scripts',
    category: 'utility',
    enabled: true,
  },
  {
    id: 'banks',
    name: 'Banks',
    icon: Landmark,
    description: 'Calls for banking systems',
    category: 'call',
    enabled: true,
  },
  {
    id: 'nfc-mode',
    name: 'NFC Mode',
    icon: Nfc,
    description: 'Contactless payment mode',
    category: 'payment',
    enabled: true,
  },
  {
    id: 'payment-services',
    name: 'Payment Services',
    icon: CreditCard,
    description: 'Payment processing services',
    category: 'payment',
    enabled: true,
  },
  {
    id: 'payment-gateway',
    name: 'Payment Gateway',
    icon: Webhook,
    description: 'Payment gateways',
    category: 'payment',
    enabled: true,
  },
  {
    id: 'brokerage',
    name: 'Brokerage',
    icon: TrendingUp,
    description: 'Brokerage services',
    category: 'call',
    enabled: true,
  },
  {
    id: 'stores',
    name: 'Stores',
    icon: ShoppingBag,
    description: 'Online stores',
    category: 'call',
    enabled: true,
  },
  {
    id: 'carriers',
    name: 'Carriers',
    icon: Radio,
    description: 'Mobile carriers',
    category: 'call',
    enabled: true,
  },
  {
    id: 'email',
    name: 'Email',
    icon: Mail,
    description: 'Email services',
    category: 'call',
    enabled: true,
  },
];

export function getServiceById(id: string): Service | undefined {
  return SERVICES.find(service => service.id === id);
}

export function getServicesByCategory(category: Service['category']): Service[] {
  return SERVICES.filter(service => service.category === category);
}
