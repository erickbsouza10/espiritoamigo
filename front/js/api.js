// =========================

// 🌐 CONFIG BASE URL
// =========================

// =========================
// 📰 CARREGAR BLOG
// =========================
async function carregarBlog() {
    try {
        const res = await fetch(`${BASE_URL}/blog`);
        const posts = await res.json();

        // =========================
        // ⭐ DESTAQUE
        // =========================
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

        // =========================
        // 📚 GRID (SEM O DESTAQUE)
        // =========================
        const grid = document.querySelector('.blog-grid');
        if (!grid) return;

        grid.innerHTML = '';

        posts
            .filter(p => p.destaque != 1) // remove destaque da lista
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
// 🚀 INICIAR
// =========================
function htmlToVerseText(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    return doc.body.innerText.trim();
}

function formatarHorario(horario) {
    if (!horario) return '';

    const [hora, minuto] = horario.split(':');

    return `${hora}h${minuto}`;
}
async function carregarCordelPublico() {
    try {
        const res = await fetch(`${BASE_URL}/cordel/latest`);
        const cordel = await res.json();
        const target = document.getElementById('cordel-publico-text');

        if (!target) return;

        if (!cordel || !cordel.texto) {
            target.innerHTML = '<p>Nenhum cordel disponível no momento.</p>';
            return;
        }

        target.innerHTML = `
            <div class="cordel-texto-publico">
                ${cordel.texto}
                <p><strong>— ${cordel.autor || 'Anônimo'}</strong></p>
            </div>
        `;

    } catch (err) {
        console.error('Erro ao carregar cordel público:', err);
    }
}
async function carregarMensagem() {
    try {
        const res = await fetch('http://localhost:3008/mensagem/dia');
        const data = await res.json();

        const el = document.getElementById('mensagem-dia');

        if (!data || !data.texto) {
            el.innerText = 'Nenhuma mensagem disponível hoje.';
            return;
        }

        // renderiza HTML (permite formatação do editor)
        el.innerHTML = data.texto;

    } catch (err) {
        console.error('Erro ao carregar mensagem:', err);
        document.getElementById('mensagem-dia').innerText = 'Erro ao carregar mensagem.';
    }
}

/* =========================
   📅 GERAR PRÓXIMAS DATAS
========================= */
function gerarProximasDatas(item, limite = 5) {
    const datas = [];

    let base = new Date(item.dia);
    const hoje = new Date();

    // clonar para não alterar original
    let atual = new Date(base);

    // avançar até o futuro
    while (atual < hoje) {
        if (!item.fixa) break;

        if (item.frequencia === 'semanal') {
            atual.setDate(atual.getDate() + 7);
        } else if (item.frequencia === 'quinzenal') {
            atual.setDate(atual.getDate() + 14); // 🔥 importante (não 15!)
        } else if (item.frequencia === 'mensal') {
            atual.setMonth(atual.getMonth() + 1);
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

/* =========================
   📆 FORMATAR DATA
========================= */
function formatarData(d) {
    const dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    return dias[d.getDay()];
}
// =========================