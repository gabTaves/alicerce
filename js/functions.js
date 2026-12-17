// Funções que qualquer página pode usar. Cada uma é exportada e o main.js escolhe quais ligar.

// CABEÇALHO AO ROLAR
// Coloca a classe .scrolled no header depois de rolar a altura informada e tira abaixo disso.
// Uso no main.js: marcarRolagem(30);
export function marcarRolagem(altura) {
    const atualizar = () => $('header').toggleClass('scrolled', window.scrollY > altura);
    window.addEventListener('scroll', atualizar, { passive: true });
    atualizar();
}

// IMAGEM CARREGADA
// Roda a função quando cada imagem selecionada estiver carregada.
// Uso: aoCarregarImagem('img', function () { console.log('Imagem carregada', this); });
export function aoCarregarImagem(seletor, tarefa) {
    $(seletor).each(function () {
        if (this.complete) {
            tarefa.apply(this);
        } else {
            $(this).one('load', tarefa);
        }
    });
}

// MAPAS SEM ZOOM ACIDENTAL
// Evita o zoom acidental ao rolar a página sobre um mapa: o mapa só responde depois de um clique.
// Uso: coloque as classes .maps.disable-scroll em volta do iframe e chame travarMapas() no main.js.
export function travarMapas() {
    const $mapas = $('.maps.disable-scroll');
    const travar = (mapa, travado) =>
        $(mapa)
            .find('iframe')
            .css('pointer-events', travado ? 'none' : 'auto');
    $mapas.each((_, mapa) => travar(mapa, true));
    $mapas.on('click', (evento) => travar(evento.currentTarget, false));
    $mapas.on('mouseleave', (evento) => travar(evento.currentTarget, true));
}

// ANIMAÇÃO AO APARECER
// Coloca a classe .in-view no elemento quando ele aparece na tela (veja as animações .a-el em _presets.scss).
// distancia: quantos pixels acima do fim da tela ele precisa estar. manter: true mantém a classe ao sair da tela.
// Uso no main.js: mostrarAoRolar('.a-el', 100, true);
export function mostrarAoRolar(seletor, distancia = 0, manter = false) {
    const observador = new IntersectionObserver(
        (itens) => {
            itens.forEach((item) => {
                if (item.isIntersecting || !manter) {
                    item.target.classList.toggle('in-view', item.isIntersecting);
                }
            });
        },
        { rootMargin: `0px 0px -${distancia}px 0px` },
    );
    document.querySelectorAll(seletor).forEach((elemento) => observador.observe(elemento));
}

// GALERIA
// Abre fotos e vídeos com a GLightbox. Os vídeos usam o player do YouTube, do Vimeo ou do navegador:
// o padrão dela é baixar um player de outro site, que a regra de segurança do .htaccess bloqueia.
// Uso no main.js: galeria('.glightbox');
export function galeria(seletor) {
    document.querySelectorAll(seletor).forEach((link) => {
        const video = enderecoDoVideo(link.href);
        if (!video) return; // é uma foto
        link.href = video;
        Object.assign(link.dataset, { type: 'external', width: '960px', height: '540px' });
    });
    const lightbox = GLightbox({ selector: seletor });
    lightbox.on('slide_after_load', ({ slideNode }) => permitirTelaCheia(slideNode.querySelector('iframe')));
    return lightbox;
}

// O endereço que toca o vídeo dentro da página. Vazio quando o link não é de um vídeo.
function enderecoDoVideo(link) {
    const youtube = link.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]+)/);
    if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}?rel=0`;

    const vimeo = link.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;

    const arquivoDeVideo = /\.(mp4|webm)($|\?)/i.test(link);
    return arquivoDeVideo ? link : '';
}

function permitirTelaCheia(iframe) {
    if (!iframe || iframe.allowFullscreen) return;
    iframe.allowFullscreen = true;
    iframe.src = String(iframe.src); // a permissão só vale depois de carregar de novo
}

// Deixa as funções disponíveis no main.js e nos scripts das páginas

// MENU DO CELULAR: fecha ao escolher um item, ao tocar fora dele e com a tecla Esc
export function fecharMenuDoCelular() {
    const estaAberto = () => $('#collapse-menu').hasClass('show');
    const fechar = () => bootstrap.Collapse.getInstance('#collapse-menu')?.hide();

    $('.header-menu').on('click', 'a', fechar); // aberto, ele cobriria a parte da página que a pessoa pediu

    let tocouFora = false;
    $(document).on('pointerdown', ({ target }) => {
        // O botão do menu fica no cabeçalho e já abre e fecha sozinho
        tocouFora = estaAberto() && !target.closest('.header');
        if (tocouFora) fechar();
    });
    // O toque que fecha o menu não abre o link que estava embaixo do dedo
    const segurarLink = (evento) => {
        if (tocouFora) evento.preventDefault();
        tocouFora = false;
    };
    document.addEventListener('click', segurarLink, true);

    $(document).on('keydown', ({ key }) => {
        if (key !== 'Escape' || !estaAberto()) return;
        fechar();
        $('.header-mobile-toggle').trigger('focus'); // quem usa o teclado continua de onde abriu
    });
}

// Deixa as funções disponíveis no ready.js e nos scripts das páginas
