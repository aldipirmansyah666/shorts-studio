import tailwindcss from '@tailwindcss/postcss';

/** @type {import('postcss').Plugin[]} */
const plugins = [
  tailwindcss(),
];

export default {
  plugins,
};