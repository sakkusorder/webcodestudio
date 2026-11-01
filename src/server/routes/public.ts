import { Router, Request, Response } from 'express';
import { 
  getTemplatesFromDb, 
  addTemplateToDb, 
  updateTemplateInDb, 
  deleteTemplateFromDb 
} from '../templates_db';

const router = Router();

router.get('/homepage', (req: Request, res: Response) => {
  res.json({ message: 'Homepage data' });
});

router.get('/categories', (req: Request, res: Response) => {
  const templates = getTemplatesFromDb();
  const categories = Array.from(new Set(templates.map(t => t.category)));
  res.json({ categories });
});

// GET all templates / websites (Real-time from server database)
router.get('/templates', (req: Request, res: Response) => {
  try {
    const templates = getTemplatesFromDb();
    res.json({ templates });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load templates' });
  }
});

// GET single template by id
router.get('/template/:id', (req: Request, res: Response) => {
  try {
    const templates = getTemplatesFromDb();
    const template = templates.find(t => t.id === req.params.id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json({ template });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load template' });
  }
});

// POST new website template (server-persisted)
router.post('/templates', (req: Request, res: Response) => {
  try {
    const newTemplate = addTemplateToDb(req.body);
    const allTemplates = getTemplatesFromDb();
    res.status(201).json({ template: newTemplate, templates: allTemplates });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to create template' });
  }
});

// PUT update website template (server-persisted)
router.put('/templates/:id', (req: Request, res: Response) => {
  try {
    const updated = updateTemplateInDb(req.params.id, req.body);
    const allTemplates = getTemplatesFromDb();
    res.json({ template: updated, templates: allTemplates });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update template' });
  }
});

// DELETE website template (server-persisted)
router.delete('/templates/:id', (req: Request, res: Response) => {
  try {
    deleteTemplateFromDb(req.params.id);
    const allTemplates = getTemplatesFromDb();
    res.json({ message: 'Template deleted', templates: allTemplates });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to delete template' });
  }
});

router.get('/featured', (req: Request, res: Response) => {
  const templates = getTemplatesFromDb().filter(t => t.isFeatured || t.featured);
  res.json({ templates });
});

router.get('/popular', (req: Request, res: Response) => {
  const templates = [...getTemplatesFromDb()].sort((a, b) => (b.totalOrders || 0) - (a.totalOrders || 0));
  res.json({ templates });
});

router.get('/recent', (req: Request, res: Response) => {
  const templates = getTemplatesFromDb();
  res.json({ templates });
});

router.get('/reviews', (req: Request, res: Response) => {
  res.json({ reviews: [] });
});

router.get('/faqs', (req: Request, res: Response) => {
  res.json({ faqs: [] });
});

export default router;

