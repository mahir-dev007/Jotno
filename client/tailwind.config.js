/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mj: {
          deep: '#240E47',
          plum: '#3E1C71',
          primary: '#5E2B97',
          violet: '#784BA8',
          soft: '#9F74D1',
          pastel: '#D9C2F3',
          mist: '#EDE2FA',
          blush: '#F7F1FE',
          canvas: '#FAF6FF',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"Noto Serif Bengali"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Bengali"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        mj: '0 8px 30px rgba(74, 34, 128, 0.08)',
        'mj-lg': '0 14px 40px rgba(74, 34, 128, 0.14)',
        'mj-glow': '0 0 28px rgba(190, 122, 255, 0.45)',
      },
    },
  },
  plugins: [],
};
