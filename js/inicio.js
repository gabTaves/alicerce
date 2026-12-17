// Carregado no <head>, antes de tudo.
// Fica em arquivo porque a regra de segurança do .htaccess não aceita script solto na página.

// Marca que o JS está ativo: só assim as animações .a-el escondem o conteúdo (veja _presets.scss)
const html = document.documentElement;
html.classList.add('js');
window.addEventListener('load', () => {
    if (!window.jQuery || !window.siteComScripts) html.classList.remove('js');
});

// Google Analytics (G-...), Tag Manager (GTM-...) ou Ads (AW-) e Pixel da Meta, com os códigos de Integrações,
// no painel. Sem painel, o do Google pode estar em inc/site.php
const { google, pixel } = document.currentScript.dataset;
if (google) ligarGoogle(google);
if (pixel) ligarPixel(pixel);

function ligarGoogle(codigo) {
    const tagManager = codigo.startsWith('GTM-');
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
        window.dataLayer.push(arguments);
    };
    if (tagManager) {
        window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    } else {
        window.gtag('js', new Date());
        window.gtag('config', codigo);
    }

    const arquivo = tagManager ? 'gtm.js' : 'gtag/js';
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/${arquivo}?id=${encodeURIComponent(codigo)}`;
    document.head.append(script);
}

// O mesmo que o código que a Meta manda colar, escrito aqui porque o .htaccess não aceita script solto
function ligarPixel(codigo) {
    const fbq = function () {
        if (fbq.callMethod) fbq.callMethod(...arguments);
        else fbq.queue.push(arguments);
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    window.fbq = window._fbq = fbq;
    fbq('init', codigo);
    fbq('track', 'PageView');

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.append(script);
}
