import js from '@eslint/js';

export default [js.configs.recommended, {
  languageOptions: {
    globals: Object.fromEntries(['window','document','localStorage','process','console','URL'].map(name => [name, 'readonly']))
  }
}];
