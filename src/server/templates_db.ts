import fs from 'fs';
import path from 'path';

const TEMPLATES_FILE = path.join(process.cwd(), 'templates_db.json');

export interface Template {
  id: string;
  title: string;
  category: string;
  image?: string;
  coverImage: string;
  gallery: string[];
  desktopImage?: string;
  tabletImage?: string;
  mobileImage?: string;
  price?: string;
  description: string;
  shortDescription?: string;
  technology: string[];
  features?: string[];
  demoUrl?: string;
  liveUrl?: string;
  githubUrl?: string;
  deliveryTime: string;
  startingPrice: number;
  offerPrice?: number;
  minAdvancePercentage: number;
  lastUpdated: string;
  status: 'Live' | 'Demo';
  urgentDeliveryPossible?: boolean;
  urgentDeliveryCharge?: number;
  installmentAvailable?: boolean;
  installmentOptions?: string[];
  downPaymentAmount?: number;
  adminStatus?: 'Active' | 'Hidden' | 'Draft';
  totalOrders?: number;
  isFeatured?: boolean;
  featured?: boolean;
  isClientProject?: boolean;
  visibility?: 'Public' | 'Hidden';
  displayOrder?: number;
}

export const INITIAL_SERVER_TEMPLATES: Template[] = [
  {
    id: 'wcs-101',
    title: 'প্রো ড্রপশিপিং ও ই-কমার্স স্টোর',
    category: 'ড্রপশিপিং ওয়েবসাইট',
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1600&auto=format&fit=crop&q=80',
    desktopImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1600&auto=format&fit=crop&q=80',
    tabletImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000&auto=format&fit=crop&q=80',
    mobileImage: 'https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?w=800&auto=format&fit=crop&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?w=800&auto=format&fit=crop&q=80'
    ],
    startingPrice: 25000,
    offerPrice: 22000,
    minAdvancePercentage: 20,
    downPaymentAmount: 5000,
    installmentAvailable: true,
    installmentOptions: ['3 Months', '6 Months'],
    deliveryTime: '5-7 Days',
    adminStatus: 'Active',
    status: 'Live',
    totalOrders: 18,
    isFeatured: true,
    lastUpdated: 'Today',
    description: 'আধুনিক ড্রপশিপিং ও ই-কমার্স ওয়েবসাইট। অটোমেটেড অর্ডার প্রসেসিং, bKash/Nagad/Card পেমেন্ট গেটওয়ে, ইনভেন্টরি ট্র্যাকিং এবং পূর্ণাঙ্গ অ্যাডমিন ড্যাশবোর্ড অন্তর্ভুক্ত। মোবাইল, ট্যাবলেট ও ডেস্কটপে ১০০% রেসপনসিভ।',
    technology: ['React', 'Next.js', 'Tailwind', 'Node.js', 'PostgreSQL'],
    liveUrl: 'https://demo-ecommerce.webcodestudio.com'
  },
  {
    id: 'wcs-102',
    title: 'প্রিমিয়াম অনলাইন নিউজ ও ম্যাগাজিন পোর্টাল',
    category: 'নিউজ পোর্টাল',
    coverImage: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1600&auto=format&fit=crop&q=80',
    desktopImage: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1600&auto=format&fit=crop&q=80',
    tabletImage: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1000&auto=format&fit=crop&q=80',
    mobileImage: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&auto=format&fit=crop&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&auto=format&fit=crop&q=80'
    ],
    startingPrice: 30000,
    offerPrice: 28000,
    minAdvancePercentage: 20,
    downPaymentAmount: 6000,
    installmentAvailable: true,
    installmentOptions: ['3 Months', '6 Months', '12 Months'],
    deliveryTime: '7-10 Days',
    adminStatus: 'Active',
    status: 'Live',
    totalOrders: 12,
    isFeatured: true,
    lastUpdated: 'Yesterday',
    description: 'দ্রুতগতির এসইও ফ্রেন্ডলি নিউজ পোর্টাল। ক্যাটাগরি ম্যানেজমেন্ট, লাইভ ব্রেকিং নিউজ টিকার, ফটো গ্যালারি, সোশ্যাল শেয়ারিং এবং গুগল অ্যাডসেন্স রেডি ফ্রেমওয়ার্ক।',
    technology: ['Next.js', 'TypeScript', 'Tailwind', 'PostgreSQL'],
    liveUrl: 'https://demo-news.webcodestudio.com'
  },
  {
    id: 'wcs-103',
    title: 'স্মার্ট রেস্টুরেন্ট ও ফুড ডেলিভারি প্ল্যাটফর্ম',
    category: 'রেস্টুরেন্ট ওয়েবসাইট',
    coverImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80',
    desktopImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80',
    tabletImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80',
    mobileImage: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?w=800&auto=format&fit=crop&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1526367790999-0150786686a2?w=800&auto=format&fit=crop&q=80'
    ],
    startingPrice: 20000,
    offerPrice: 18000,
    minAdvancePercentage: 20,
    downPaymentAmount: 4000,
    installmentAvailable: true,
    installmentOptions: ['3 Months'],
    deliveryTime: '5-7 Days',
    adminStatus: 'Active',
    status: 'Live',
    totalOrders: 9,
    isFeatured: false,
    lastUpdated: '2 days ago',
    description: 'অনলাইন ফুড মেন্যু, টেবিল বুকিং, অনলাইন অর্ডার ও ডেলিভারি ট্র্যাকিং সিস্টেম। রেস্টুরেন্ট মালিকদের জন্য সহজ ম্যানেজমেন্ট প্যানেল।',
    technology: ['React', 'Node.js', 'Express', 'Tailwind', 'MongoDB'],
    liveUrl: 'https://demo-restaurant.webcodestudio.com'
  },
  {
    id: 'wcs-104',
    title: 'করপোরেট বিজনেস ও এজেন্সি পোর্টাল',
    category: 'ব্যবসায়িক ওয়েবসাইট',
    coverImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&auto=format&fit=crop&q=80',
    desktopImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&auto=format&fit=crop&q=80',
    tabletImage: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1000&auto=format&fit=crop&q=80',
    mobileImage: 'https://images.unsplash.com/photo-1522199755839-a2bacb67c546?w=800&auto=format&fit=crop&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1522199755839-a2bacb67c546?w=800&auto=format&fit=crop&q=80'
    ],
    startingPrice: 22000,
    offerPrice: 20000,
    minAdvancePercentage: 20,
    downPaymentAmount: 4400,
    installmentAvailable: true,
    installmentOptions: ['3 Months', '6 Months'],
    deliveryTime: '4-6 Days',
    adminStatus: 'Active',
    status: 'Live',
    totalOrders: 15,
    isFeatured: true,
    lastUpdated: '3 days ago',
    description: 'এলিগ্যান্ট করপোরেট পোর্টফোলিও ও সার্ভিসেস ওয়েবসাইট। লিড জেনারেশন ফর্ম, ক্লায়েন্ট টেস্টিমোনিয়াল, কেস স্টাডিজ এবং হোয়াটসঅ্যাপ চ্যাট ইন্টিগ্রেশন।',
    technology: ['React', 'Tailwind', 'Vite'],
    liveUrl: 'https://demo-corporate.webcodestudio.com'
  }
];

const initDb = () => {
  if (!fs.existsSync(TEMPLATES_FILE)) {
    fs.writeFileSync(TEMPLATES_FILE, JSON.stringify(INITIAL_SERVER_TEMPLATES, null, 2));
  }
};

export const getTemplatesFromDb = (): Template[] => {
  initDb();
  try {
    const data = fs.readFileSync(TEMPLATES_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_SERVER_TEMPLATES;
  } catch (error) {
    return INITIAL_SERVER_TEMPLATES;
  }
};

export const saveTemplatesToDb = (templates: Template[]) => {
  initDb();
  fs.writeFileSync(TEMPLATES_FILE, JSON.stringify(templates, null, 2));
};

export const addTemplateToDb = (templateData: Partial<Template>): Template => {
  const templates = getTemplatesFromDb();
  const startingPrice = Number(templateData.startingPrice) || 20000;
  const minAdvancePercentage = Number(templateData.minAdvancePercentage) || 20;
  const downPaymentAmount = Number(templateData.downPaymentAmount) || Math.round((startingPrice * minAdvancePercentage) / 100);

  const newTemplate: Template = {
    id: templateData.id || `wcs-${Date.now()}`,
    title: templateData.title || 'নতুন ওয়েবসাইট',
    category: templateData.category || 'ব্যবসায়িক ওয়েবসাইট',
    coverImage: templateData.coverImage || templateData.image || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1600&auto=format&fit=crop&q=80',
    desktopImage: templateData.desktopImage || templateData.coverImage || templateData.image || '',
    tabletImage: templateData.tabletImage || templateData.coverImage || templateData.image || '',
    mobileImage: templateData.mobileImage || templateData.coverImage || templateData.image || '',
    gallery: templateData.gallery || [templateData.coverImage || ''],
    startingPrice,
    offerPrice: templateData.offerPrice ? Number(templateData.offerPrice) : undefined,
    minAdvancePercentage,
    downPaymentAmount,
    installmentAvailable: templateData.installmentAvailable ?? true,
    installmentOptions: templateData.installmentOptions || ['3 Months', '6 Months'],
    deliveryTime: templateData.deliveryTime || '5-7 Days',
    adminStatus: templateData.adminStatus || 'Active',
    status: templateData.status || 'Live',
    totalOrders: templateData.totalOrders || 0,
    isFeatured: templateData.isFeatured || false,
    lastUpdated: 'Just now',
    description: templateData.description || 'সম্পূর্ণ রেসপন্সিভ প্রফেশনাল ওয়েবসাইট।',
    shortDescription: templateData.shortDescription || '',
    technology: templateData.technology || ['React', 'Tailwind', 'Node.js'],
    features: templateData.features || [],
    liveUrl: templateData.liveUrl || '',
    demoUrl: templateData.demoUrl || '',
    githubUrl: templateData.githubUrl || '',
    visibility: templateData.visibility || 'Public',
    displayOrder: templateData.displayOrder || templates.length + 1
  };

  const updated = [newTemplate, ...templates];
  saveTemplatesToDb(updated);
  return newTemplate;
};

export const updateTemplateInDb = (id: string, updates: Partial<Template>): Template => {
  const templates = getTemplatesFromDb();
  const index = templates.findIndex(t => t.id === id);
  if (index === -1) {
    throw new Error('Template not found');
  }

  const existing = templates[index];
  const startingPrice = updates.startingPrice !== undefined ? Number(updates.startingPrice) : existing.startingPrice;
  const minAdvancePercentage = updates.minAdvancePercentage !== undefined ? Number(updates.minAdvancePercentage) : existing.minAdvancePercentage;
  const downPaymentAmount = updates.downPaymentAmount !== undefined ? Number(updates.downPaymentAmount) : Math.round((startingPrice * minAdvancePercentage) / 100);

  const updated: Template = {
    ...existing,
    ...updates,
    startingPrice,
    minAdvancePercentage,
    downPaymentAmount,
    lastUpdated: 'Just now'
  };

  templates[index] = updated;
  saveTemplatesToDb(templates);
  return updated;
};

export const deleteTemplateFromDb = (id: string): void => {
  const templates = getTemplatesFromDb();
  const filtered = templates.filter(t => t.id !== id);
  saveTemplatesToDb(filtered);
};
