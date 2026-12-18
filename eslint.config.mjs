import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/', 'docs/_build/', '.superpowers/'] },
  ...tseslint.configs.recommended,
  prettier,
);
