import { Router } from 'express';
import { pool } from '../db';

const router = Router();

/* =========================
   📥 SALVAR EVANGELHO
========================= */
router.post('/', async (req, res) => {
    try {
        const {
            capitulo,
            titulo_capitulo,
            item,
            titulo_item,
            trecho,
            explicacao
        } = req.body;

        await pool.query(
            `INSERT INTO evangelho 
            (capitulo, titulo_capitulo, item, titulo_item, trecho, explicacao)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [capitulo, titulo_capitulo, item, titulo_item, trecho, explicacao]
        );

        res.json({ ok: true });

    } catch (err) {
        console.error('ERRO SALVAR EVANGELHO:', err);
        res.status(500).json({ ok: false });
    }
});

export default router;