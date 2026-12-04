import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypes from 'eslint-config-next/typescript';

export default [
  {ignores:['.next/**','.next-dev/**','next-env.d.ts']},
  ...nextVitals,
  ...nextTypes,
];
