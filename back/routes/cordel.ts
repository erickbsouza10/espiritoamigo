import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { pool } from '../db';

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const nome = Date.now() + path.extname(file.originalname);
    cb(null, nome);
  }
});

const upload = multer({ storage });

router.post('/', upload.single('imagem'), async (req, res) => {
  try {
    const { titulo, autor, texto, imagemUrl } = req.body;
    if (!texto || !texto.trim()) {
      return res.status(400).json({ ok: false, erro: 'Texto do cordel é obrigatório' });
    }

    let imagemFinal = imagemUrl;
    if (req.file) {
      imagemFinal = `/uploads/${req.file.filename}`;
    }

    const [result]: any = await pool.query(
      `INSERT INTO cordel (titulo, autor, imagem, texto) VALUES (?, ?, ?, ?)`,
      [titulo ? titulo.trim() : null, autor ? autor.trim() : 'Anônimo', imagemFinal, texto]
    );

    res.json({ ok: true, id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, erro: err });
  }
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, titulo, autor, imagem, texto, destaque, created_at FROM cordel ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: err });
  }
});

router.get('/latest', async (req, res) => {
  try {
    const [rows]: any = await pool.query(
      `SELECT id, titulo, autor, imagem, texto, destaque, created_at FROM cordel ORDER BY destaque DESC, created_at DESC LIMIT 1`
    );
    if (!rows.length) {
      return res.json(null);
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: err });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [rows]: any = await pool.query(
      `SELECT id, titulo, autor, imagem, texto, created_at FROM cordel WHERE id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ erro: 'Cordel não encontrado' });
    }

    res.json(rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: err });
  }
});
router.put('/destaque/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(`UPDATE cordel SET destaque = 0`);
    await pool.query(`UPDATE cordel SET destaque = 1 WHERE id = ?`, [id]);

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: err });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query(`DELETE FROM cordel WHERE id = ?`, [id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: err });
  }
});

export default router;