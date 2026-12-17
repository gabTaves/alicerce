// Regras do JavaScript: npm run lint:js confere, npm run format corrige.
import js from '@eslint/js';
import globals from 'globals';

// O que as bibliotecas de js/bibliotecas/ deixam em window. As funções do site não entram aqui: cada arquivo as
// recebe com import
const daPagina = ['$', 'jQuery', 'bootstrap', 'Swiper', 'GLightbox'];

export default [
    { ignores: ['**/*.min.js', 'assets/', 'cms/', 'vendor/', 'tools/phpcs/', '_backup/', 'dist/'] },
    js.configs.recommended,
    {
        rules: {
            'no-var': 'error',
            'prefer-const': 'error',
            eqeqeq: 'error',
        },
    },
    {
        files: ['js/**/*.js'],
        languageOptions: {
            globals: { ...globals.browser, ...Object.fromEntries(daPagina.map((nome) => [nome, 'readonly'])) },
        },
    },
    {
        files: ['tools/**/*.{js,cjs}'],
        languageOptions: { globals: globals.node },
    },
];
