import express from 'express';
import * as noteController from '../controllers/noteController';
import { upload } from '../middleware/upload';

const router = express.Router();

router.get('/', noteController.getAllNotes);
router.get('/week/:weekStart', noteController.getNotesByWeek);
router.get('/:id', noteController.getNoteById);
router.post('/', upload.single('image') as any, noteController.createNote);
router.put('/:id', upload.single('image') as any, noteController.updateNote);
router.delete('/:id', noteController.deleteNote);

export default router;

