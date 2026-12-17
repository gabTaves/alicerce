// Carregado só nas páginas com $usa = ['swiper']
import Swiper from 'swiper';
import { A11y, Autoplay, EffectFade, Keyboard, Navigation, Pagination } from 'swiper/modules';

Swiper.use([A11y, Autoplay, EffectFade, Keyboard, Navigation, Pagination]);
window.Swiper = Swiper;
