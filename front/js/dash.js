// =========================
// 📤 PUBLICAR BLOG
// =========================

async function publicarPost() {
    try {
        const titulo = document.querySelector('#blog input[type="text"]').value;
        const categoria = document.querySelectorAll('#blog input[type="text"]')[1].value;

        const conteudo = editors['#editor-blog'].getData();

        const imageUrl = document.getElementById('image-url').value;
        const imageFile = document.getElementById('image-file').files[0];

        const formData = new FormData();

        formData.append('titulo', titulo);
        formData.append('categoria', categoria);
        formData.append('conteudo', conteudo);

        // escolhe URL ou upload
        if (imageMode === 'upload' && imageFile) {
            formData.append('imagem', imageFile);
        } else {
            formData.append('imagemUrl', imageUrl);
        }

        const res = await fetch('/blog', {
            method: 'POST',
            body: formData
        });

        const data = await res.json();

        if (data.ok) {
            alert('✅ Post publicado com sucesso!');
            limparFormulario();
        } else {
            alert('❌ Erro ao publicar');
            console.error(data);
        }

    } catch (err) {
        console.error(err);
        alert('❌ Erro na requisição');
    }
}

// =========================
// 🧹 LIMPAR FORM
// =========================

function limparFormulario() {
    document.querySelector('#blog input[type="text"]').value = '';
    document.querySelectorAll('#blog input[type="text"]')[1].value = '';
    document.getElementById('image-url').value = '';
    document.getElementById('image-file').value = '';
    document.getElementById('preview').style.display = 'none';

    editors['#editor-blog'].setData('');
}

// =========================
// 🧠 FUNÇÕES GLOBAIS DO DASHBOARD
// =========================

window.mostrarAbaBlog = async function(tipo) {
    const criar = document.getElementById('aba-criar');
    const lista = document.getElementById('aba-lista');

    criar.style.display = tipo === 'criar' ? 'block' : 'none';
    lista.style.display = tipo === 'lista' ? 'block' : 'none';

    if (tipo === 'lista') {
        await carregarPosts();
    }
};

window.mostrarAbaCordel = async function(tipo) {
    const criar = document.getElementById('aba-criar-cordel');
    const lista = document.getElementById('aba-lista-cordel');

    criar.style.display = tipo === 'criar' ? 'block' : 'none';
    lista.style.display = tipo === 'lista' ? 'block' : 'none';

    if (tipo === 'lista') {
        await carregarCordeis();
    }
};

window.excluirPost = async function(id) {
    if (!confirm('Deseja realmente excluir este post?')) return;

    try {
        const res = await fetch(`/blog/${id}`, { method: 'DELETE' });
        const data = await res.json();

        if (data.ok) {
            alert('Post excluído com sucesso.');
            carregarPosts();
        } else {
            alert('Erro ao excluir post.');
            console.error(data);
        }
    } catch (err) {
        console.error('Erro ao excluir post:', err);
        alert('Erro ao excluir post.');
    }
};

window.destacarPost = async function(id) {
    try {
        const res = await fetch(`/blog/destaque/${id}`, { method: 'PUT' });
        const data = await res.json();

        if (data.ok) {
            alert('Post marcado como destaque.');
            carregarPosts();
        } else {
            alert('Erro ao marcar destaque.');
            console.error(data);
        }
    } catch (err) {
        console.error('Erro ao destacar post:', err);
        alert('Erro ao marcar destaque.');
    }
};

window.publicarCordel = async function() {
    try {
        const titulo = document.getElementById('cordel-titulo').value.trim();
        const autor = document.getElementById('cordel-autor').value.trim();
        const texto = editors['#editor-cordel'].getData();
        const imagemUrl = document.getElementById('cordel-image-url').value.trim();
        const imagemFile = document.getElementById('cordel-image-file').files[0];

        const formData = new FormData();
        formData.append('titulo', titulo);
        formData.append('autor', autor);
        formData.append('texto', texto);
        formData.append('imagemUrl', imagemUrl);

        if (imagemFile) {
            formData.append('imagem', imagemFile);
        }

        const res = await fetch('/cordel', {
            method: 'POST',
            body: formData
        });

        const data = await res.json();
        if (data.ok) {
            alert('Cordel salvo com sucesso!');
            document.getElementById('cordel-titulo').value = '';
            document.getElementById('cordel-autor').value = '';
            document.getElementById('cordel-image-url').value = '';
            document.getElementById('cordel-image-file').value = '';
            document.getElementById('cordel-preview').style.display = 'none';
            editors['#editor-cordel'].setData('');
            carregarCordeis();
        } else {
            alert('Erro ao salvar cordel.');
            console.error(data);
        }
    } catch (err) {
        console.error('Erro ao salvar cordel:', err);
        alert('Erro ao salvar cordel.');
    }
};

function htmlToVerseText(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    return doc.body.innerText.trim();
}

window.carregarCordeis = async function() {
        try {
            const res = await fetch('/cordel');
            const cordels = await res.json();
            const container = document.getElementById('lista-cordeis');

            if (!container) return;
            container.innerHTML = '';

            if (!Array.isArray(cordels) || cordels.length === 0) {
                container.innerHTML = '<p>Nenhum cordel cadastrado ainda.</p>';
                return;
            }

            cordels.forEach(cordel => {
                        const isDestaque = cordel.destaque == 1;
                        const destaqueTag = isDestaque ? '<span class="tag destaque">DESTAQUE</span>' : '';
                        const cordelTexto = htmlToVerseText(cordel.texto);
                        let imagem = '/assets/img/padrao.jpg';

                        if (cordel.imagem) {
                            imagem = cordel.imagem.startsWith('http') ? cordel.imagem : cordel.imagem;
                        }

                        const article = document.createElement('article');
                        article.className = 'dashboard-post-card';
                        article.innerHTML = `
                <img src="${imagem}" alt="Capa do cordel" />
                <div class="dashboard-post-body">
                    <div>
                        <div class="dashboard-post-header">
                            ${destaqueTag}
                            <span class="category">${cordel.autor || 'Anônimo'}</span>
                        </div>
                        <h3 class="dashboard-post-title">${cordel.titulo ? cordel.titulo : `Cordel #${cordel.id}`}</h3>
                        <div class="cordel-texto"></div>
                    </div>
                    <div class="dashboard-post-actions">
                        <button type="button" class="secondary" onclick="excluirCordel(${cordel.id})">Excluir</button>
                        ${isDestaque ? '<button class="secondary" disabled>Já é destaque</button>' : `<button type="button" class="secondary" onclick="destacarCordel(${cordel.id})">Destacar</button>`}
                    </div>
                </div>
            `;

            const textoElement = article.querySelector('.cordel-texto');
            if (textoElement) {
                textoElement.textContent = cordelTexto;
            }

            container.appendChild(article);
        });
    } catch (err) {
        console.error('Erro ao carregar cordeis do dashboard:', err);
        const container = document.getElementById('lista-cordeis');
        if (container) container.innerHTML = '<p>Erro ao carregar cordeis.</p>';
    }
};

window.excluirCordel = async function(id) {
    if (!confirm('Deseja realmente excluir este cordel?')) return;

    try {
        const res = await fetch(`/cordel/${id}`, { method: 'DELETE' });
        const data = await res.json();

        if (data.ok) {
            alert('Cordel excluído com sucesso.');
            carregarCordeis();
        } else {
            alert('Erro ao excluir cordel.');
            console.error(data);
        }
    } catch (err) {
        console.error('Erro ao excluir cordel:', err);
        alert('Erro ao excluir cordel.');
    }
};

window.destacarCordel = async function(id) {
    try {
        const res = await fetch(`/cordel/destaque/${id}`, { method: 'PUT' });
        const data = await res.json();

        if (data.ok) {
            alert('Cordel marcado como destaque.');
            carregarCordeis();
        } else {
            alert('Erro ao marcar destaque.');
            console.error(data);
        }
    } catch (err) {
        console.error('Erro ao destacar cordel:', err);
        alert('Erro ao marcar destaque.');
    }
};

// =========================
// 📄 CARREGAR POSTS (DASHBOARD)
// =========================

async function carregarPosts() {
    try {
        const res = await fetch('/blog');
        const posts = await res.json();
        const container = document.getElementById('lista-posts');

        if (!container) return;
        container.innerHTML = '';

        if (!Array.isArray(posts)) {
            container.innerHTML = '<p>Erro ao carregar postagens.</p>';
            return;
        }

        if (posts.length === 0) {
            container.innerHTML = '<p>Nenhum post cadastrado ainda.</p>';
            return;
        }

        posts.forEach(post => {
            const imagem = post.imagem ?
                (post.imagem.startsWith('http') ? post.imagem : `${window.location.origin}${post.imagem}`) :
                '/assets/img/padrao.jpg';

            const isDestaque = post.destaque == 1;
            const resumo = (post.conteudo || '')
                .replace(/<[^>]+>/g, '')
                .substring(0, 120);

            const destaqueTag = isDestaque ? '<span class="tag destaque">DESTAQUE</span>' : '';
            const btnDestaque = isDestaque ?
                '<button class="secondary" disabled>Já é destaque</button>' :
                `<button class="secondary" onclick="destacarPost(${post.id})">Destacar</button>`;

            const html = `
                <article class="dashboard-post-card">
                    <img src="${imagem}" alt="${post.titulo}" />
                    <div class="dashboard-post-body">
                        <div>
                            <div class="dashboard-post-header">
                                ${destaqueTag}
                                <span class="category">${post.categoria || 'Geral'}</span>
                            </div>
                            <h3 class="dashboard-post-title">${post.titulo}</h3>
                            <p>${resumo}...</p>
                        </div>
                        <div class="dashboard-post-actions">
                            <a href="/blog-publico/index.html?id=${post.id}" target="_blank" class="primary">Abrir post</a>
                            <button type="button" class="secondary" onclick="excluirPost(${post.id})">Excluir</button>
                            ${btnDestaque}
                        </div>
                    </div>
                </article>
            `;

            container.innerHTML += html;
        });

    } catch (err) {
        console.error('Erro ao carregar posts do dashboard:', err);
        const container = document.getElementById('lista-posts');
        if (container) container.innerHTML = '<p>Erro ao carregar postagens.</p>';
    }
}

async function salvarEvangelho() {
    try {
        const data = {
            capitulo: document.getElementById('capitulo').value,
            titulo_capitulo: document.getElementById('titulo_capitulo').value,
            item: document.getElementById('item').value,
            titulo_item: document.getElementById('titulo_item').value,
            trecho: editors['#editor-trecho'].getData(),
            explicacao: editors['#editor-explicacao'].getData()
        };

        // validação básica
        if (!data.capitulo || !data.trecho) {
            alert('Preencha pelo menos capítulo e trecho');
            return;
        }

        const res = await fetch('http://localhost:3008/evangelho', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const json = await res.json();

        if (json.ok) {
            alert('Evangelho salvo com sucesso! 🙏');

            // limpar campos
            document.getElementById('capitulo').value = '';
            document.getElementById('titulo_capitulo').value = '';
            document.getElementById('item').value = '';
            document.getElementById('titulo_item').value = '';

            editors['#editor-trecho'].setData('');
            editors['#editor-explicacao'].setData('');
        } else {
            alert('Erro ao salvar');
        }

    } catch (err) {
        console.error(err);
        alert('Erro no servidor');
    }
}

async function salvarMensagem() {
    try {
        const texto = editors['#editor-mensagem'].getData();

        if (!texto) {
            alert('Digite a mensagem');
            return;
        }

        const res = await fetch('http://localhost:3008/mensagem', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ texto })
        });

        const json = await res.json();

        if (json.ok) {
            alert('Mensagem salva com sucesso ✨');
            editors['#editor-mensagem'].setData('');
        } else {
            alert('Erro ao salvar');
        }

    } catch (err) {
        console.error(err);
        alert('Erro no servidor');
    }
}