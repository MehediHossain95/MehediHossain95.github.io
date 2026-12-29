import js from '@eslint/js';

const globals=[
  'window','document','localStorage','process','console','URL','IntersectionObserver',
  'ResizeObserver','AbortController','cancelAnimationFrame','requestAnimationFrame',
  'performance','self','caches','fetch','Response'
];

export default [js.configs.recommended, {
  languageOptions: {
    globals: Object.fromEntries(globals.map(name=>[name,'readonly']))
  }
}];
