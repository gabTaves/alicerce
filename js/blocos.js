// Comportamento dos blocos de inc/blocos/. Cada parte só age se o bloco estiver na página.
const UM_DIA = 24 * 60 * 60 * 1000; // em milissegundos
const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// BANNER
function ligarCarrossel(banner) {
    if (!window.Swiper) return null;
    return new Swiper(banner, {
        loop: true,
        effect: 'fade',
        fadeEffect: { crossFade: true },
        keyboard: true,
        autoplay: { delay: 5000, pauseOnMouseEnter: true, disableOnInteraction: false },
        pagination: { el: banner.querySelector('.swiper-pagination'), clickable: true },
        navigation: {
            prevEl: banner.querySelector('.swiper-button-prev'),
            nextEl: banner.querySelector('.swiper-button-next'),
        },
        a11y: {
            prevSlideMessage: 'Banner anterior',
            nextSlideMessage: 'Próximo banner',
            paginationBulletMessage: 'Ir para o banner {{index}}',
            slideLabelMessage: '{{index}} de {{slidesLength}}',
        },
    });
}

// Um botão para parar o carrossel e os vídeos. A acessibilidade pede, para tudo que se mexe sozinho.
function ligarPausa(banner) {
    const botao = banner.querySelector('.banner-pausa');
    const carrossel = banner.classList.contains('swiper') ? ligarCarrossel(banner) : null;
    if (!botao) return;

    const videos = banner.querySelectorAll('video');
    const mudar = (parado) => {
        botao.setAttribute('aria-pressed', String(parado));
        videos.forEach((video) => (parado ? video.pause() : video.play().catch(() => {})));
        if (parado) carrossel?.autoplay.stop();
        else carrossel?.autoplay.start();
    };

    botao.hidden = false;
    botao.addEventListener('click', () => mudar(botao.getAttribute('aria-pressed') !== 'true'));
    if (menosMovimento) mudar(true);
}

// POP-UP
function ligarPopup(popup) {
    if (!popup.showModal) return; // navegador antigo: a janela continua fechada

    const dias = Number(popup.dataset.dias);
    const memoria = dias ? 'localStorage' : 'sessionStorage'; // com 0 dias, vale só para esta visita
    const abrir = () => {
        const outroAberto = document.querySelector('dialog[open]');
        if (!outroAberto) popup.showModal();
    };

    popup.addEventListener('close', () => gravar(memoria, popup.id, Date.now()));
    popup.addEventListener('click', (evento) => {
        const foraDaJanela = evento.target === popup;
        if (foraDaJanela) popup.close();
    });

    const id = popup.id.replace('popup-', '');
    document.querySelectorAll(`[data-popup-abrir="${id}"]`).forEach((botao) => {
        botao.addEventListener('click', abrir);
    });

    const fechadoEm = Number(ler(memoria, popup.id));
    const aindaVale = !dias || Date.now() - fechadoEm < dias * UM_DIA;
    const jaViu = fechadoEm && aindaVale;
    if (popup.dataset.popup === 'automatico' && !jaViu) {
        setTimeout(abrir, Number(popup.dataset.atraso) * 1000);
    }
}

// Com o armazenamento do navegador bloqueado, ler e gravar não fazem nada: o pop-up só aparece de novo
function ler(memoria, chave) {
    try {
        return window[memoria].getItem(chave);
    } catch {
        return null;
    }
}

function gravar(memoria, chave, valor) {
    try {
        window[memoria].setItem(chave, String(valor));
    } catch {
        // segue sem guardar
    }
}

/** Liga o comportamento de cada bloco que estiver na página. */
export function ligarBlocos() {
    document.querySelectorAll('.banner').forEach(ligarPausa);
    document.querySelectorAll('dialog[data-popup]').forEach(ligarPopup);
}
