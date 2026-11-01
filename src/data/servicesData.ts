export interface ServiceItem {
  id: string;
  nameBn: string;
  nameEn: string;
  shortDesc: string;
  iconName: string;
  iconType: 'cart' | 'store' | 'newspaper' | 'restaurant' | 'hotel' | 'hospital' | 'clinic' | 'pharmacy' | 'custom';
  startingPrice: number;
  deliveryDays: string;
  popular?: boolean;
  features: string[];
  deliverables: string[];
  templateCategory?: string;
}

export const SERVICES_LIST: ServiceItem[] = [
  {
    id: 'custom-website',
    nameBn: 'কাস্টম ওয়েবসাইট',
    nameEn: 'Custom Website Development',
    shortDesc: 'আপনার নিজস্ব ব্যবসায়িক পরিকল্পনা অনুযায়ী সম্পূর্ণ কাস্টমাইজড ও প্রিমিয়াম ওয়েবসাইট সল্যুশন।',
    iconName: 'Code',
    iconType: 'custom',
    startingPrice: 15000,
    deliveryDays: '৭-১৫ দিন',
    popular: true,
    features: [
      'সম্পূর্ণ ইউনিক ইউজার ইন্টারফেস ও কাস্টম ডিজাইন',
      'রিয়েক্ট ও নেক্সটজেএস বা আধুনিক ফ্রেমওয়ার্ক',
      'অ্যাডভান্সড অ্যাডমিন ড্যাশবোর্ড ও অ্যানালিটিক্স',
      'বিকাশ, নগদ, ভিসা/মাস্টারকার্ড পেমেন্ট গেটওয়ে',
      '১০০% মোবাইল রেসপনসিভ ও এসইও ফ্রেন্ডলি'
    ],
    deliverables: [
      'সম্পূর্ণ সোর্স কোড ও মালিকানা',
      '১ বছর ফ্রি ডোমেইন ও ক্লাউড হোস্টিং কনফিগ',
      '৩ মাস ফ্রি টেকনিক্যাল সাপোর্ট',
      'লাইভ ট্রেনিং ও ভিডিও গাইডলাইন'
    ],
    templateCategory: 'কাস্টম অর্ডার'
  },
  {
    id: 'dropshipping-website',
    nameBn: 'ড্রপশিপিং ওয়েবসাইট',
    nameEn: 'Dropshipping Website',
    shortDesc: 'ইনভেন্টরি ছাড়া স্বয়ংক্রিয় প্রোডাক্ট সিঙ্ক, কার্ট ও ড্রপশিপিং অর্ডার ম্যানেজমেন্ট ওয়েবসাইট।',
    iconName: 'ShoppingCart',
    iconType: 'cart',
    startingPrice: 9500,
    deliveryDays: '৩-৫ দিন',
    features: [
      'অটো প্রোডাক্ট ইমপোর্ট ও সাপ্লায়ার কানেকশন',
      'অটো কার্ট, ক্যাশ অন ডেলিভারি ও গেটওয়ে',
      'সোশ্যাল মিডিয়া পিক্সেল ও কনভার্সন ট্র্যাকিং',
      'ফাস্ট ও অপ্টিমাইজড চেকআউট পেজ'
    ],
    deliverables: [
      'ড্রপশিপিং রেডি স্টোর',
      'প্রোডাক্ট আপলোড ও প্রাইসিং গাইডলাইন',
      'অর্ডার ফুলফিলমেন্ট অটোমেশন সেটআপ'
    ],
    templateCategory: 'ড্রপশিপিং ওয়েবসাইট'
  },
  {
    id: 'ecommerce-website',
    nameBn: 'ই-কমার্স ওয়েবসাইট',
    nameEn: 'E-Commerce Website',
    shortDesc: 'সহজ প্রোডাক্ট ম্যানেজমেন্ট, স্টক ট্র্যাকিং, অনলাইন পেমেন্ট ও ইনভয়েস জেনারেটরসহ প্রফেশনাল অনলাইন শপ।',
    iconName: 'Store',
    iconType: 'store',
    startingPrice: 12000,
    deliveryDays: '৫-৭ দিন',
    popular: true,
    features: [
      'আনলিমিটেড প্রোডাক্ট ও ক্যাটাগরি ম্যানেজমেন্ট',
      'বিকাশ, নগদ, রকেট, কার্ড অটো পেমেন্ট',
      'কুরিয়ার এপিআই (Pathao, Steadfast) ইন্টিগ্রেশন',
      'ইনভেন্টরি, ডিসকাউন্ট কুপন ও ইনভয়েস প্রিন্ট'
    ],
    deliverables: [
      'সম্পূর্ণ রেডি ই-কমার্স প্ল্যাটফর্ম',
      'কাস্টমার ডাটাবেস ও সেলস রিপোর্ট',
      'অ্যান্ড্রয়েড অ্যাপ কানেক্টিভিটি রেডি'
    ],
    templateCategory: 'ই-কমার্স ওয়েবসাইট'
  },
  {
    id: 'news-portal',
    nameBn: 'নিউজ পোর্টাল',
    nameEn: 'News Portal Website',
    shortDesc: 'ব্রেকিং নিউজ, ক্যাটাগরিওয়াইজ রিপোর্ট, গুগল অ্যাডসেন্স রেডি ও লক্ষাধিক ভিজিটর হ্যান্ডেলিং সক্ষম আধুনিক নিউজ সাইট।',
    iconName: 'Newspaper',
    iconType: 'newspaper',
    startingPrice: 10000,
    deliveryDays: '৪-৬ দিন',
    features: [
      'ব্রেকিং নিউজ টিকার ও ক্যাটাগরিভিত্তিক লেআউট',
      'গুগল অ্যাডসেন্স ও ব্যানার অ্যাড স্পেস রেডি',
      'রিপোর্টার ও এডিটর রোল ম্যানেজমেন্ট',
      'সোশ্যাল অটো শেয়ার ও সুপারফাস্ট মোবাইল এএমপি'
    ],
    deliverables: [
      'নিউজ পোর্টাল অ্যাডমিন প্যানেল',
      'লাইভ টিভি বা ভিডিও ইন্টিগ্রেশন',
      'এসইও মেটা ট্যাগ অটোমেশন'
    ],
    templateCategory: 'নিউজ পোর্টাল'
  },
  {
    id: 'restaurant-website',
    nameBn: 'রেস্টুরেন্ট ওয়েবসাইট',
    nameEn: 'Restaurant Website',
    shortDesc: 'ডিজিটাল ফুড মেন্যু, টেবিল বুকিং ও হোম ডেলিভারি অর্ডার সিস্টেমসহ আকর্ষণীয় রেস্টুরেন্ট ওয়েবসাইট।',
    iconName: 'UtensilsCrossed',
    iconType: 'restaurant',
    startingPrice: 8500,
    deliveryDays: '৩-৫ দিন',
    features: [
      'ছবি ও দামসহ আকর্ষণীয় ডিজিটাল মেন্যু',
      'অনলাইন টেবিল বুকিং ও শিডিউলিং',
      'হোম ডেলিভারি কার্ট ও লোকেশন সিলেকশন',
      'কিচেন অর্ডার নোটিফিকেশন সিস্টেম'
    ],
    deliverables: [
      'রেস্টুরেন্ট ওয়েবসাইট ও কিউআর মেন্যু',
      'অর্ডার ট্র্যাকিং সিস্টেম',
      'গুগল ম্যাপ লোকেশন ইন্টিগ্রেশন'
    ],
    templateCategory: 'রেস্টুরেন্ট ওয়েবসাইট'
  },
  {
    id: 'hotel-resort-website',
    nameBn: 'হোটেল ও রিসোর্ট ওয়েবসাইট',
    nameEn: 'Hotel & Resort Website',
    shortDesc: 'রুম প্রিভিউ, ডেটওয়াইজ রুম বুকিং ক্যালেন্ডার ও গেস্ট ম্যানেজমেন্টসহ প্রিমিয়াম হোটেল পোর্টাল।',
    iconName: 'Building2',
    iconType: 'hotel',
    startingPrice: 14000,
    deliveryDays: '৫-৮ দিন',
    features: [
      'রুম ও স্যুট ফটো গ্যালারি ও অ্যামেনিটিস',
      'লাইভ ডেট চেকার ও বুকিং ক্যালেন্ডার',
      'অ্যাডভান্স পেমেন্ট রিসিভ অপশন',
      'গেস্ট রিভিউ ও কন্ট্যাক্ট ইনকোয়ারি'
    ],
    deliverables: [
      'হোটেল ওয়েবসাইট ও বুকিং ইঞ্জিন',
      'গেস্ট ইনভয়েস ও রসিদ সিস্টেম',
      'ভার্চুয়াল ট্যুর ও ম্যাপ কানেকশন'
    ],
    templateCategory: 'হোটেল ও রিসোর্ট ওয়েবসাইট'
  },
  {
    id: 'hospital-website',
    nameBn: 'হাসপাতাল ওয়েবসাইট',
    nameEn: 'Hospital Website',
    shortDesc: 'ডিপার্টমেন্ট ইনফো, ডক্টর লিস্ট, টেস্ট প্রাইস লিস্ট ও এমার্জেন্সি হেল্পলাইনসহ মাল্টি-স্পেশালিটি হাসপাতাল ওয়েবসাইট।',
    iconName: 'Building',
    iconType: 'hospital',
    startingPrice: 16000,
    deliveryDays: '৭-১০ দিন',
    features: [
      'ডিপার্টমেন্ট ও বিশেষজ্ঞ ডাক্তারদের প্রোফাইল',
      'অনলাইন অ্যাপয়েন্টমেন্ট রিকুয়েস্ট ফর্ম',
      'মেডিকেল সার্ভিস ও হেলথ প্যাকেজ লিস্ট',
      '২৪/৭ এমার্জেন্সি ডায়াল বাটন ও অ্যাম্বুলেন্স সাপোর্ট'
    ],
    deliverables: [
      'কমপ্লিট হাসপাতাল পোর্টাল',
      'ডক্টর রোস্টার ম্যানেজমেন্ট',
      'রোগীদের অনুসন্ধান ও ফিডব্যাক সিস্টেম'
    ],
    templateCategory: 'হাসপাতাল ওয়েবসাইট'
  },
  {
    id: 'clinic-website',
    nameBn: 'ক্লিনিক ওয়েবসাইট',
    nameEn: 'Clinic Website',
    shortDesc: 'ডক্টর শিডিউল, পেশেন্ট অ্যাপয়েন্টমেন্ট ও কনসালটেন্সি বুকিংয়ের জন্য ক্লিনিক ওয়েবসাইট।',
    iconName: 'Stethoscope',
    iconType: 'clinic',
    startingPrice: 9000,
    deliveryDays: '৩-৫ দিন',
    features: [
      'ডাক্তারদের শিডিউল ও টাইমিং ডিসপ্লে',
      'এসএমএস বা হোয়াটসঅ্যাপ অ্যাপয়েন্টমেন্ট কনফার্মেশন',
      'ক্লিনিক ট্রিটমেন্ট ও ফি বিবরণী',
      'রোগীদের প্রেসক্রিপশন ও ফলো-আপ গাইড'
    ],
    deliverables: [
      'ক্লিনিক ওয়েবসাইট ও অ্যাপয়েন্টমেন্ট লগবুক',
      'কনসাল্টেশন রিকুয়েস্ট নোটিফিকেশন',
      'সোশ্যাল মিডিয়া ও গুগল বিজনেস লিংক'
    ],
    templateCategory: 'ক্লিনিক ওয়েবসাইট'
  },
  {
    id: 'pharmacy-website',
    nameBn: 'ফার্মেসি ওয়েবসাইট',
    nameEn: 'Pharmacy Website',
    shortDesc: 'প্রেসক্রিপশন আপলোড, মেডিসিন ক্যাটালগ ও হোম ডেলিভারি অর্ডার সহ আধুনিক অনলাইন ফার্মেসি।',
    iconName: 'Pill',
    iconType: 'pharmacy',
    startingPrice: 9500,
    deliveryDays: '৪-৬ দিন',
    features: [
      'ছবি তুলে প্রেসক্রিপশন আপলোড অপশন',
      'ওটিসি ও জেনেরিক মেডিসিন সার্চ',
      'ডেলিভারি এরিয়া ও ক্যাশ অন ডেলিভারি',
      'ফার্মাসিস্ট হোয়াটসঅ্যাপ ডিরেক্ট চ্যাট'
    ],
    deliverables: [
      'ফার্মেসি অনলাইন শপ',
      'প্রেসক্রিপশন ম্যানেজমেন্ট মডিউল',
      'ইনভেন্টরি ও সেলস লগ'
    ],
    templateCategory: 'ফার্মেসি ওয়েবসাইট'
  }
];
