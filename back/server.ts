import express from 'express';
import cors from 'cors';
import path from 'path';
import './db';
import agendaRoutes from './routes/agenda';
import blogRoutes from './routes/blog';
import cordelRoutes from './routes/cordel';
import mensagemRoutes from './routes/mensagem';
import evangelhoRoutes from './routes/evangelho';

const app = express();

app.use(cors());
app.use(express.json());

/* =========================
   📁 UPLOADS
========================= */
app.use('/uploads', express.static(path.resolve('uploads')));

/* =========================
   📁 FRONT (SITE)
========================= */
app.use(express.static(path.join(__dirname, '../front')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../front/index.html'));
});

/* =========================
   📊 DASHBOARD
========================= */
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, '../front/dashboard/index.html'));
});

/* =========================
   🔗 API
========================= */
app.use('/agenda', agendaRoutes);
app.use('/blog', blogRoutes); // ✅ ATIVADO
app.use('/cordel', cordelRoutes);
app.use('/mensagem', mensagemRoutes);
app.use('/evangelho', evangelhoRoutes);

/* =========================
   🚀 SERVER
========================= */

app.listen(3008, () => {
  console.log('🚀 Servidor rodando:');
  console.log('🌐 Site: http://localhost:3008');
  console.log('📊 Dashboard: http://localhost:3008/dashboard');
});