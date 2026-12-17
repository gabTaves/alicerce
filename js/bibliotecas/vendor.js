// Carregado em todas as páginas. Depois de mudar, rode "npm run build".
import $ from 'jquery';
import Collapse from 'bootstrap/js/dist/collapse';
// Outros componentes do Bootstrap: importe e inclua na lista abaixo. Ex.:
// import Dropdown from 'bootstrap/js/dist/dropdown';
// import Modal from 'bootstrap/js/dist/modal';

Object.assign(window, { $, jQuery: $, bootstrap: { Collapse } });
