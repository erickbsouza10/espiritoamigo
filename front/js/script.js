// =========================
// 🌐 CONFIG BASE URL
// =========================
const BASE_URL = window.location.origin;
const API = window.location.origin;

// =========================
// 📰 CARREGAR BLOG
// =========================
async function carregarBlog() {
    try {
        const res = await fetch(`${BASE_URL}/blog`);
        const posts = await res.json();

        const destaque = posts.find(p => p.destaque == 1);
        const featured = document.querySelector('.featured');

        if (featured && destaque) {
            let imagem = '/assets/img/padrao.jpg';

            if (destaque.imagem) {
                imagem = destaque.imagem.startsWith('http') ?
                    destaque.imagem :
                    `${BASE_URL}${destaque.imagem}`;
            }

            featured.innerHTML = `
                <div class="featured-image">
                    <img src="${imagem}" alt="${destaque.titulo}">
                    <div class="overlay"></div>

                    <div class="featured-text">
                        <span class="tag">DESTAQUE</span>
                        <h2>${destaque.titulo}</h2>
                        <p class="date">
                            ${new Date(destaque.created_at).toLocaleDateString('pt-BR')}
                        </p>
                        <a href="/blog-publico/index.html?id=${destaque.id}" class="btn">
                            Saber mais
                        </a>
                    </div>
                </div>
            `;
        }

        const grid = document.querySelector('.blog-grid');
        if (!grid) return;

        grid.innerHTML = '';

        posts
            .filter(p => p.destaque != 1)
            .slice(0, 4)
            .forEach(post => {
                let imagem = '/assets/img/padrao.jpg';

                if (post.imagem) {
                    imagem = post.imagem.startsWith('http') ?
                        post.imagem :
                        `${BASE_URL}${post.imagem}`;
                }

                const textoLimpo = (post.conteudo || '')
                    .replace(/<[^>]+>/g, ' ')
                    .replace(/&nbsp;|&#160;/gi, ' ')
                    .replace(/\s+/g, ' ')
                    .trim()
                    .substring(0, 120);

                const html = `
                    <article class="blog-card">
                        <img src="${imagem}" alt="${post.titulo}">
                        <div class="blog-content">
                            <span class="category">${post.categoria || 'Geral'}</span>
                            <h3>${post.titulo}</h3>
                            <p>${textoLimpo}...</p>
                            <a href="/blog-publico/index.html?id=${post.id}">
                                Ler mais →
                            </a>
                        </div>
                    </article>
                `;

                grid.innerHTML += html;
            });

    } catch (err) {
        console.error('Erro ao carregar blog:', err);
    }
}

// =========================
// ✍️ UTIL
// =========================
function htmlToVerseText(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    return doc.body.innerText.trim();
}

// =========================
// 📜 CARREGAR CORDEL
// =========================
async function carregarCordelPublico() {
    try {
        const res = await fetch(`${BASE_URL}/cordel/latest`);
        const cordel = await res.json();
        const target = document.getElementById('cordel-publico-text');

        if (!target) return;

        if (!cordel) {
            target.innerHTML = '<p>Nenhum cordel disponível no momento.</p>';
            return;
        }

        const cordelTexto = htmlToVerseText(cordel.texto);

        target.innerHTML = '';
        const cordelContainer = document.createElement('div');
        cordelContainer.className = 'cordel-texto-publico';
        cordelContainer.textContent = cordelTexto;

        const autorElement = document.createElement('p');
        autorElement.innerHTML = `<strong>— ${cordel.autor || 'Anônimo'}</strong>`;
        cordelContainer.appendChild(autorElement);

        target.appendChild(cordelContainer);
    } catch (err) {
        console.error('Erro ao carregar cordel público:', err);
    }
}

// =========================
// 💬 CARREGAR MENSAGEM
// =========================
async function carregarMensagem() {
    try {
        const res = await fetch(`${BASE_URL}/mensagem/dia`);
        const data = await res.json();

        const el = document.getElementById('mensagem-dia');
        if (!el) return;

        if (!data || !data.texto) {
            el.innerText = 'Nenhuma mensagem disponível hoje.';
            return;
        }

        el.innerHTML = data.texto;
    } catch (err) {
        console.error('Erro ao carregar mensagem:', err);
        const el = document.getElementById('mensagem-dia');
        if (el) el.innerText = 'Erro ao carregar mensagem.';
    }
}

// =========================
// 📅 GERAR PRÓXIMAS DATAS
// =========================
function gerarProximasDatas(item, limite = 5) {
    const datas = [];
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    let atual = new Date(item.dia);
    atual.setHours(0, 0, 0, 0);

    while (atual < hoje) {
        if (!item.fixa) break;

        if (item.frequencia === 'semanal') {
            atual.setDate(atual.getDate() + 7);
        } else if (item.frequencia === 'quinzenal') {
            atual.setDate(atual.getDate() + 14);
        } else if (item.frequencia === 'mensal') {
            atual.setMonth(atual.getMonth() + 1);
        } else {
            break;
        }
    }

    if (!item.fixa) {
        if (atual >= hoje) datas.push(new Date(atual));
        return datas;
    }

    for (let i = 0; i < limite; i++) {
        datas.push(new Date(atual));

        if (item.frequencia === 'semanal') {
            atual.setDate(atual.getDate() + 7);
        } else if (item.frequencia === 'quinzenal') {
            atual.setDate(atual.getDate() + 14);
        } else if (item.frequencia === 'mensal') {
            atual.setMonth(atual.getMonth() + 1);
        }
    }

    return datas;
}

// =========================
// 📆 FORMATAR DATA
// =========================
function formatarDataCompleta(d) {
    const dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

    const hoje = new Date();
    const inicioSemana = new Date(hoje);
    inicioSemana.setDate(hoje.getDate() - hoje.getDay());
    inicioSemana.setHours(0, 0, 0, 0);

    const fimSemana = new Date(inicioSemana);
    fimSemana.setDate(inicioSemana.getDate() + 6);
    fimSemana.setHours(23, 59, 59, 999);

    const diaSemana = dias[d.getDay()];

    if (d >= inicioSemana && d <= fimSemana) {
        return diaSemana;
    }

    const data = d.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit'
    });

    return `${data} (${diaSemana})`;
}

// =========================
// 📥 CARREGAR AGENDA NO ASIDE
// =========================
async function carregarAgendaAside() {
    try {
        const aside = document.querySelector('.aside');
        if (!aside) return;

        const res = await fetch(`${API}/agenda`);
        const dados = await res.json();

        let eventos = [];

        dados.forEach(item => {
            const proximas = gerarProximasDatas(item, 3);

            proximas.forEach(data => {
                eventos.push({
                    atividade: item.atividade,
                    data,
                    horario: item.horario
                });
            });
        });

        eventos.sort((a, b) => a.data - b.data);

        renderAside(eventos.slice(0, 5));
    } catch (err) {
        console.error('Erro ao carregar agenda:', err);
    }
}

// =========================
// 🎨 RENDER NO ASIDE
// =========================
function renderAside(eventos) {
    const aside = document.querySelector('.aside');
    if (!aside) return;

    const antigos = aside.querySelectorAll('.aside-card');
    antigos.forEach(el => el.remove());

    const titulo = aside.querySelector('h4');
    if (!titulo) return;

    let referencia = titulo;

    eventos.forEach(ev => {
        const div = document.createElement('div');
        div.className = 'aside-card';

        div.innerHTML = `
            <div class="aside-content">
                <p><strong>${ev.atividade}</strong></p>
                <span>${formatarDataCompleta(ev.data)} - ${ev.horario}</span>
            </div>
        `;

        referencia.insertAdjacentElement('afterend', div);
        referencia = div;
    });
}

// =========================
// 🚀 INIT
// =========================
document.addEventListener('DOMContentLoaded', () => {
    carregarMensagem();
    carregarBlog();
    carregarCordelPublico();
    carregarAgendaAside();
});