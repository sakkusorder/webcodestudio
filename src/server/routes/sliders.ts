import { Router, Request, Response } from 'express';
import { getSlidersFromDb, saveSlidersToDb, HomeSlide, SliderSettings } from '../sliders_db';

const router = Router();

// GET all slides & settings (public)
router.get('/sliders', (req: Request, res: Response) => {
  try {
    const data = getSlidersFromDb();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sliders' });
  }
});

// POST a new slide
router.post('/sliders', (req: Request, res: Response) => {
  try {
    const { image, title, link, status } = req.body;
    if (!image) {
      return res.status(400).json({ error: 'Image is required' });
    }

    const { slides, settings } = getSlidersFromDb();
    const newSlide: HomeSlide = {
      id: `slide-${Date.now()}`,
      image,
      title: title || 'নতুন ব্যানার স্লাইডার',
      link: link || '#',
      status: status || 'Active',
      order: slides.length + 1
    };

    const updatedSlides = [...slides, newSlide];
    saveSlidersToDb(updatedSlides, settings);

    res.status(201).json({ slide: newSlide, slides: updatedSlides });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create slide' });
  }
});

// PUT update a slide
router.put('/sliders/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { image, title, link, status, order } = req.body;

    const { slides, settings } = getSlidersFromDb();
    const existingIndex = slides.findIndex(s => s.id === id);

    if (existingIndex === -1) {
      return res.status(404).json({ error: 'Slide not found' });
    }

    const updatedSlide: HomeSlide = {
      ...slides[existingIndex],
      ...(image !== undefined && { image }),
      ...(title !== undefined && { title }),
      ...(link !== undefined && { link }),
      ...(status !== undefined && { status }),
      ...(order !== undefined && { order })
    };

    slides[existingIndex] = updatedSlide;
    saveSlidersToDb(slides, settings);

    res.json({ slide: updatedSlide, slides });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update slide' });
  }
});

// DELETE a slide
router.delete('/sliders/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { slides, settings } = getSlidersFromDb();

    const filtered = slides.filter(s => s.id !== id);
    saveSlidersToDb(filtered, settings);

    res.json({ message: 'Slide deleted successfully', slides: filtered });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete slide' });
  }
});

// PUT update slider settings
router.put('/sliders-settings', (req: Request, res: Response) => {
  try {
    const { height, aspectRatio, containerMode, autoplay, interval } = req.body;
    const { slides, settings } = getSlidersFromDb();

    const updatedSettings: SliderSettings = {
      ...settings,
      ...(height !== undefined && { height }),
      ...(aspectRatio !== undefined && { aspectRatio }),
      ...(containerMode !== undefined && { containerMode }),
      ...(autoplay !== undefined && { autoplay }),
      ...(interval !== undefined && { interval })
    };

    saveSlidersToDb(slides, updatedSettings);
    res.json({ settings: updatedSettings });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update slider settings' });
  }
});

// POST reorder slides
router.post('/sliders/reorder', (req: Request, res: Response) => {
  try {
    const { slides: reorderedSlides } = req.body;
    if (!Array.isArray(reorderedSlides)) {
      return res.status(400).json({ error: 'Slides array required' });
    }

    const { settings } = getSlidersFromDb();
    saveSlidersToDb(reorderedSlides, settings);

    res.json({ slides: reorderedSlides });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reorder slides' });
  }
});

export default router;
