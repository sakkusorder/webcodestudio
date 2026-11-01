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
  containerMode: 'boxed' | 'full';
  autoplay: boolean;
  interval: number; // in seconds
}

export const DEFAULT_SLIDER_SETTINGS: SliderSettings = {
  height: 'standard',
  aspectRatio: '3/1',
  containerMode: 'boxed',
  autoplay: true,
  interval: 5
};

export const DEFAULT_SLIDES: HomeSlide[] = [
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

export const getStoredSlides = (): HomeSlide[] => {
  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem('wcs_home_slides');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.sort((a, b) => a.order - b.order);
        }
      } catch (e) {
        console.error('Error reading slides from localStorage', e);
      }
    }
  }
  return DEFAULT_SLIDES;
};

export const getStoredSliderSettings = (): SliderSettings => {
  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem('wcs_slider_settings');
    if (raw) {
      try {
        return { ...DEFAULT_SLIDER_SETTINGS, ...JSON.parse(raw) };
      } catch (e) {
        console.error('Error reading slider settings', e);
      }
    }
  }
  return DEFAULT_SLIDER_SETTINGS;
};

// Real-time server communication functions
export const fetchSlidersFromServer = async (): Promise<{ slides: HomeSlide[]; settings: SliderSettings }> => {
  try {
    const res = await fetch('/api/sliders');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.slides)) {
        localStorage.setItem('wcs_home_slides', JSON.stringify(data.slides));
      }
      if (data.settings) {
        localStorage.setItem('wcs_slider_settings', JSON.stringify(data.settings));
      }
      return data;
    }
  } catch (error) {
    console.warn('Could not fetch from /api/sliders, using cache', error);
  }
  return {
    slides: getStoredSlides(),
    settings: getStoredSliderSettings()
  };
};

export const createSlideOnServer = async (slideData: Partial<HomeSlide>): Promise<HomeSlide> => {
  const res = await fetch('/api/sliders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(slideData)
  });
  if (!res.ok) throw new Error('Failed to create slide');
  const data = await res.json();
  if (data.slides) {
    localStorage.setItem('wcs_home_slides', JSON.stringify(data.slides));
    window.dispatchEvent(new Event('storage'));
  }
  return data.slide;
};

export const updateSlideOnServer = async (id: string, slideData: Partial<HomeSlide>): Promise<HomeSlide> => {
  const res = await fetch(`/api/sliders/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(slideData)
  });
  if (!res.ok) throw new Error('Failed to update slide');
  const data = await res.json();
  if (data.slides) {
    localStorage.setItem('wcs_home_slides', JSON.stringify(data.slides));
    window.dispatchEvent(new Event('storage'));
  }
  return data.slide;
};

export const deleteSlideOnServer = async (id: string): Promise<void> => {
  const res = await fetch(`/api/sliders/${id}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete slide');
  const data = await res.json();
  if (data.slides) {
    localStorage.setItem('wcs_home_slides', JSON.stringify(data.slides));
    window.dispatchEvent(new Event('storage'));
  }
};

export const reorderSlidesOnServer = async (slides: HomeSlide[]): Promise<void> => {
  localStorage.setItem('wcs_home_slides', JSON.stringify(slides));
  window.dispatchEvent(new Event('storage'));
  try {
    await fetch('/api/sliders/reorder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slides })
    });
  } catch (error) {
    console.warn('Failed to persist reorder to server', error);
  }
};

export const updateSliderSettingsOnServer = async (settings: Partial<SliderSettings>): Promise<SliderSettings> => {
  const res = await fetch('/api/sliders-settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings)
  });
  if (!res.ok) throw new Error('Failed to update slider settings');
  const data = await res.json();
  if (data.settings) {
    localStorage.setItem('wcs_slider_settings', JSON.stringify(data.settings));
    window.dispatchEvent(new Event('storage'));
  }
  return data.settings;
};
