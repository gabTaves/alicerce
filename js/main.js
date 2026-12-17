// O JavaScript do site, juntado pelo esbuild em js/main.min.js (npm run build).
// Cada arquivo diz do que precisa com import e entrega o que oferece com export: siga o import para achar a origem.
import { ligarBlocos } from './blocos.js';
import { fecharMenuDoCelular, galeria, mostrarAoRolar } from './functions.js';

ligarBlocos();
fecharMenuDoCelular();
// marcarRolagem(30); // o cabeçalho ganha .scrolled depois de rolar 30px: importe de functions.js para usar
mostrarAoRolar('.a-el', 0, true); // animações de entrada, veja _presets.scss
if (window.GLightbox) galeria('.glightbox');

// O js/inicio.js confere isto quando a página termina de carregar: sem este arquivo, ele mostra tudo sem animação
window.siteComScripts = true;

// CARROSSEL (Swiper): https://swiperjs.com/swiper-api
// Na página, antes do header: $usa = ['swiper'];
// <div class="swiper banner-topo">
//     <div class="swiper-wrapper">
//         <div class="swiper-slide">...</div>
//     </div>
//     <div class="swiper-pagination"></div>
//     <div class="swiper-button-prev"></div>
//     <div class="swiper-button-next"></div>
// </div>
//
// new Swiper('.banner-topo', {
// 	effect: 'fade',
// 	fadeEffect: { crossFade: true },
// 	loop: true,
// 	slidesPerView: 1,
// 	autoplay: { delay: 4000, pauseOnMouseEnter: true },
// 	pagination: { el: '.banner-topo .swiper-pagination', clickable: true },
// 	navigation: {
// 		prevEl: '.banner-topo .swiper-button-prev',
// 		nextEl: '.banner-topo .swiper-button-next',
// 	},
// 	// breakpoints: { 768: { slidesPerView: 2 }, 992: { slidesPerView: 3 } },
// });

// GALERIA (GLightbox): https://github.com/biati-digital/glightbox
// Na página, antes do header: $usa = ['glightbox'];
// <a href="img/foto-grande.jpg" class="glightbox" data-gallery="fotos" data-title="Legenda">
//     <img src="img/foto.jpg" alt="Descrição" loading="lazy">
// </a>
// Vídeo: <a href="https://www.youtube.com/watch?v=..." class="glightbox">. Também Vimeo e arquivo .mp4.
