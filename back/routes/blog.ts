import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { pool } from '../db';
import fs from 'fs';
const router = Router();

/* =========================
   CONFIG UPLOAD
========================= */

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

/* =========================
   CRIAR POST
========================= */

// aceita: imagem via upload OU url
router.post('/', upload.single('imagem'), async (req, res) => {
  try {
    const { titulo, categoria, conteudo, imagemUrl } = req.body;

    let imagemFinal = imagemUrl;

    // se enviou arquivo
    if (req.file) {
      imagemFinal = `/uploads/${req.file.filename}`;
    }

    const [result]: any = await pool.query(
      `INSERT INTO blog (titulo, categoria, imagem, conteudo)
       VALUES (?, ?, ?, ?)`,
      [titulo, categoria, imagemFinal, conteudo]
    );

    res.json({
      ok: true,
      id: result.insertId
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, erro: err });
  }
});

/* =========================
    LISTAR POSTS
========================= */

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM blog ORDER BY created_at DESC`
    );

    res.json(rows);

  } catch (err) {
    res.status(500).json({ erro: err });
  }
});

/* =========================
   🔍 BUSCAR POR ID
========================= */

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [rows]: any = await pool.query(
      `SELECT * FROM blog WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ msg: 'Post não encontrado' });
    }

    res.json(rows[0]);

  } catch (err) {
    res.status(500).json({ erro: err });
  }
});

/* =========================
 DELETAR POST
========================= */
/* =========================
   📤 UPLOAD DE IMAGEM (EDITOR)
========================= */

router.post('/upload', upload.fields([
  { name: 'imagem', maxCount: 1 },
  { name: 'upload', maxCount: 1 }
]), (req, res) => {
  try {
    let file = null;

    if (req.files && (req.files as any).imagem && (req.files as any).imagem.length) {
      file = (req.files as any).imagem[0];
    } else if (req.files && (req.files as any).upload && (req.files as any).upload.length) {
      file = (req.files as any).upload[0];
    }

    if (!file) {
      return res.status(400).json({ erro: 'Nenhuma imagem enviada' });
    }

    const url = `/uploads/${file.filename}`;

    return res.json({
      uploaded: 1,
      fileName: file.filename,
      url
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: err });
  }
});
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // 🔍 1. Buscar o post
    const [rows]: any = await pool.query(
      `SELECT imagem FROM blog WHERE id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ erro: 'Post não encontrado' });
    }

    const imagem = rows[0].imagem;

    // 🗑️ 2. Se for imagem local, apagar do servidor
    if (imagem && imagem.startsWith('/uploads')) {
      const caminho = path.join(__dirname, '..', imagem);

      if (fs.existsSync(caminho)) {
        fs.unlinkSync(caminho);
      }
    }

    // ❌ 3. Deletar do banco
    await pool.query(
      `DELETE FROM blog WHERE id = ?`,
      [id]
    );

    res.json({ ok: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: err });
  }
});
router.put('/destaque/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // ❗ opcional: deixar só 1 destaque por vez
    await pool.query(`UPDATE blog SET destaque = 0`);

    await pool.query(
      `UPDATE blog SET destaque = 1 WHERE id = ?`,
      [id]
    );

    res.json({ ok: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: err });
  }
});
export default router;