/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0b3d91',
        'primary-dark': '#071f47',
        accent: '#f5b700',
        surface: '#f4f7fc',
        ink: '#101c33',
        muted: '#4b5b78',
        line: '#d9e2f2',
        good: '#0f7b3e',
        danger: '#c92a2a',
      },
    },
  },
  plugins: [],
};
