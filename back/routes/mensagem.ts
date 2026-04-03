import { Router } from 'express';
import { pool } from '../db';

const router = Router();

/* =========================
   📥 SALVAR MENSAGEM
========================= */
router.post('/', async (req, res) => {
  try {
    const { texto } = req.body;

    if (!texto) {
      return res.status(400).json({ ok: false, erro: 'Texto obrigatório' });
    }

    await pool.query(
      'INSERT INTO mensagem (texto) VALUES (?)',
      [texto]
    );

    res.json({ ok: true });

  } catch (err) {
    console.error('ERRO MENSAGEM:', err);
    res.status(500).json({ ok: false });
  }
});

/* =========================
   📤 PEGAR MENSAGEM DO DIA
========================= */
router.get('/dia', async (req, res) => {
  try {
    const [rows]: any = await pool.query(
      'SELECT * FROM mensagem ORDER BY id DESC LIMIT 1'
    );

    res.json(rows[0] || { texto: 'Nenhuma mensagem cadastrada' });

  } catch (err) {
    res.status(500).json({ ok: false });
  }
});

export default router;