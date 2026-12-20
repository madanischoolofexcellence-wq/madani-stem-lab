// Catches the mistakes that blank a page: names that don't exist, names declared twice.
import globals from 'globals';
export default [
  {
    files: ['src/**/*.js'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.browser } },
    rules: {
      'no-undef': 'error',
      'no-redeclare': 'error',
      'no-dupe-keys': 'error',
      'no-const-assign': 'error',
      'no-import-assign': 'error',
      'no-dupe-args': 'error',
      'no-unreachable': 'warn',
    },
  },
];
