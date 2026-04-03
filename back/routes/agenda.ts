import { Router } from 'express';
import { pool } from '../db';

const router = Router();

/* =========================
   📌 CRIAR ATIVIDADE
========================= */
router.post('/', async (req, res) => {
    try {
        const { atividade, dia, horario, local, fixa, frequencia } = req.body;

        if (!atividade || !dia || !horario || !local) {
            return res.status(400).json({
                ok: false,
                erro: 'Campos obrigatórios não preenchidos'
            });
        }

        const [result]: any = await pool.query(
            `INSERT INTO agenda 
            (atividade, dia, horario, local, fixa, frequencia) 
            VALUES (?, ?, ?, ?, ?, ?)`,
            [atividade, dia, horario, local, fixa, frequencia]
        );

        res.json({
            ok: true,
            id: result.insertId
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ ok: false, erro: 'Erro ao salvar agenda' });
    }
});


/* =========================
   📋 LISTAR AGENDA
========================= */
router.get('/', async (req, res) => {
    try {
        const [rows]: any = await pool.query(
            `SELECT * FROM agenda ORDER BY dia ASC`
        );

        res.json(rows);

    } catch (err) {
        console.error(err);
        res.status(500).json({ ok: false });
    }
});


/* =========================
   ❌ DELETAR
========================= */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        await pool.query(`DELETE FROM agenda WHERE id = ?`, [id]);

        res.json({ ok: true });

    } catch (err) {
        console.error(err);
        res.status(500).json({ ok: false });
    }
});

export default router;