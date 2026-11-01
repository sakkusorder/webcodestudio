import fs from 'fs';
import path from 'path';

const SLIDERS_FILE = path.join(process.cwd(), 'sliders_db.json');

export interface HomeSlide {
  id: string;
  image: string;
  title: string;
  link?: string;
  status: 'Active' | 'Inactive';
  order: number;
}

export interface SliderSettings {
  height: string; // 'standard' | 'panoramic' | 'classic' | 'compact'
  aspectRatio: string; // '3/1' | '3.3/1' | '2.6/1' | '3.6/1'
  containerMode: 'boxed' | 'full'; // 'boxed' (max-w-7xl) or 'full' (w-full)
  autoplay: boolean;
  interval: number; // in seconds
}

export const INITIAL_SLIDES: HomeSlide[] = [
  {
    id: 'slide-1',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1920&h=640',
    title: 'আপনার ব্যবসার জন্য রেডিমেড ওয়েবসাইট বেছে নিন ও সরাসরি অর্ডার করুন',
    link: '/templates',
    status: 'Active',
    order: 1
  },
  {
    id: 'slide-2',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1920&h=640',
    title: 'মাত্র ২০% ডাউন পেমেন্টে ওয়েবসাইট তৈরি ও ডেলিভারির পর সহজ কিস্তি সুবিধা',
    link: '/templates',
    status: 'Active',
    order: 2
  },
  {
    id: 'slide-3',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=1920&h=640',
    title: 'সম্পূর্ণ কাস্টম ওয়েবসাইট ও সফটওয়্যার ডেভেলপমেন্ট অর্ডার',
    link: '/custom-project',
    status: 'Active',
    order: 3
  }
];

export const INITIAL_SETTINGS: SliderSettings = {
  height: 'standard', // 3:1 Standard Wide Banner matching user screenshot
  aspectRatio: '3/1',
  containerMode: 'boxed',
  autoplay: true,
  interval: 5
};

const initDb = () => {
  if (!fs.existsSync(SLIDERS_FILE)) {
    fs.writeFileSync(SLIDERS_FILE, JSON.stringify({ 
      slides: INITIAL_SLIDES,
      settings: INITIAL_SETTINGS
    }, null, 2));
  }
};

export const getSlidersFromDb = (): { slides: HomeSlide[]; settings: SliderSettings } => {
  initDb();
  try {
    const data = fs.readFileSync(SLIDERS_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    return {
      slides: parsed.slides && parsed.slides.length > 0 ? parsed.slides : INITIAL_SLIDES,
      settings: { ...INITIAL_SETTINGS, ...(parsed.settings || {}) }
    };
  } catch (error) {
    return {
      slides: INITIAL_SLIDES,
      settings: INITIAL_SETTINGS
    };
  }
};

export const saveSlidersToDb = (slides: HomeSlide[], settings?: SliderSettings) => {
  initDb();
  const current = getSlidersFromDb();
  const dataToSave = {
    slides,
    settings: settings || current.settings
  };
  fs.writeFileSync(SLIDERS_FILE, JSON.stringify(dataToSave, null, 2));
};
