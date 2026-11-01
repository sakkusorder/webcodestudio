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

export const CATEGORIES = [
  'ড্রপশিপিং ওয়েবসাইট',
  'ই-কমার্স ওয়েবসাইট',
  'নিউজ পোর্টাল',
  'রেস্টুরেন্ট ওয়েবসাইট',
  'হোটেল ও রিসোর্ট ওয়েবসাইট',
  'হাসপাতাল ওয়েবসাইট',
  'ক্লিনিক ওয়েবসাইট',
  'ফার্মেসি ওয়েবসাইট',
  'ডায়াগনস্টিক সেন্টার ওয়েবসাইট',
  'শিক্ষা প্রতিষ্ঠান ওয়েবসাইট',
  'ফুড ডেলিভারি ওয়েবসাইট',
  'ট্রাভেল ও ট্যুরিজম ওয়েবসাইট',
  'গাড়ি ভাড়া ওয়েবসাইট',
  'ব্যবসায়িক ওয়েবসাইট',
  'ব্যক্তিগত পোর্টফোলিও',
  'অনলাইন বুকিং ও অ্যাপয়েন্টমেন্ট',
  'জিম ও ফিটনেস',
  'বিউটি পার্লার ও স্যালন',
  'ব্লগ ও ম্যাগাজিন',
  'কাস্টম ওয়েব অ্যাপ্লিকেশন'
];

export const TECHNOLOGIES = [
  'HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Vue.js', 
  'Node.js', 'Express', 'PHP', 'Laravel', 'WordPress', 
  'PostgreSQL', 'MySQL', 'MongoDB', 'Firebase', 'Tailwind', 'Bootstrap'
];


export const DEFAULT_TEMPLATES: Template[] = [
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
    description: 'আধুনিক ড্রপশিপিং ও ই-কমার্স ওয়েবসাইট। অটোমেটেড অর্ডার প্রসেসিং, bKash/Nagad/Card পেমেন্ট গেটওয়ে, ইনভেন্টরি ট্র্যাকিং এবং পূর্ণাঙ্গ অ্যাডমিন ড্যাশবোর্ড অন্তর্ভুক্ত। মোবাইল ও ট্যাবলেটে ১০০% রেসপনসিভ।',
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
    description: 'দ্রুতগতির এসইও ফ্রেন্ডলি নিউজ পোর্টাল। ক্যাটাগরি ম্যানেজমেন্ট, লাইভ ব্রেকিং নিউজ টিকার, ভিডিও গ্যালারি, সোশ্যাল শেয়ারিং এবং গুগল অ্যাডসেন্স রেডি ফ্রেমওয়ার্ক।',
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

export const getStoredTemplates = (): Template[] => {
  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem('wcs_templates');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item: Template) => ({
            ...item,
            desktopImage: item.desktopImage || item.coverImage || item.image || '',
            tabletImage: item.tabletImage || item.coverImage || item.image || '',
            mobileImage: item.mobileImage || item.coverImage || item.image || '',
          }));
        }
      } catch (e) {
        console.error('Error reading templates from localStorage', e);
      }
    }
    // If not found or empty, seed with rich DEFAULT_TEMPLATES
    localStorage.setItem('wcs_templates', JSON.stringify(DEFAULT_TEMPLATES));
    return DEFAULT_TEMPLATES;
  }
  return DEFAULT_TEMPLATES;
};
export const MOCK_TEMPLATES: Template[] = getStoredTemplates();



export interface CategoryInfo {
  id: string;
  name: string;
  icon?: string;
  description?: string;
  status: 'Active' | 'Inactive';
}

export const fetchTemplates = async (): Promise<Template[]> => {
  try {
    const res = await fetch('/api/templates');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.templates) && data.templates.length > 0) {
        localStorage.setItem('wcs_templates', JSON.stringify(data.templates));
        return data.templates;
      }
    }
  } catch (err) {
    console.warn('Server fetch error for templates, using local cache', err);
  }
  return getStoredTemplates();
};

export const createTemplateOnServer = async (templateData: Partial<Template>): Promise<Template> => {
  const res = await fetch('/api/templates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(templateData)
  });
  if (!res.ok) throw new Error('Failed to create template on server');
  const data = await res.json();
  if (data.templates) {
    localStorage.setItem('wcs_templates', JSON.stringify(data.templates));
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new CustomEvent('wcs_templates_updated'));
  }
  return data.template;
};

export const updateTemplateOnServer = async (id: string, updates: Partial<Template>): Promise<Template> => {
  const res = await fetch(`/api/templates/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  if (!res.ok) throw new Error('Failed to update template on server');
  const data = await res.json();
  if (data.templates) {
    localStorage.setItem('wcs_templates', JSON.stringify(data.templates));
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new CustomEvent('wcs_templates_updated'));
  }
  return data.template;
};

export const deleteTemplateOnServer = async (id: string): Promise<void> => {
  const res = await fetch(`/api/templates/${id}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete template on server');
  const data = await res.json();
  if (data.templates) {
    localStorage.setItem('wcs_templates', JSON.stringify(data.templates));
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new CustomEvent('wcs_templates_updated'));
  }
};

export const saveTemplate = async (template: Template) => {
  try {
    const existing = getStoredTemplates().find(t => t.id === template.id);
    if (existing) {
      await updateTemplateOnServer(template.id, template);
    } else {
      await createTemplateOnServer(template);
    }
  } catch (e) {
    const current = getStoredTemplates();
    const existingIndex = current.findIndex(t => t.id === template.id);
    if (existingIndex >= 0) {
      current[existingIndex] = template;
    } else {
      current.push(template);
    }
    localStorage.setItem('wcs_templates', JSON.stringify(current));
  }
};

export const deleteTemplate = async (id: string) => {
  try {
    await deleteTemplateOnServer(id);
  } catch (e) {
    const current = getStoredTemplates().filter(t => t.id !== id);
    localStorage.setItem('wcs_templates', JSON.stringify(current));
  }
};

export const getStoredCategories = (): CategoryInfo[] => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('wcs_categories');
    if (stored) return JSON.parse(stored);
    
    const defaults = CATEGORIES.map((name, i) => ({
      id: `cat-${i}`,
      name,
      status: 'Active' as const
    }));
    localStorage.setItem('wcs_categories', JSON.stringify(defaults));
    return defaults;
  }
  return [];
};
