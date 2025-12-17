/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'primary': {
          50: '#e8f4fd',
          100: '#c5e4fa',
          200: '#9dd3f7',
          300: '#6ec2f4',
          400: '#3fb1f1',
          500: '#00aeef',
          600: '#0096d6',
          700: '#007cb8',
          800: '#00629a',
          900: '#004f7c',
        },
        'secondary': {
          50: '#e9ebf5',
          100: '#c7cce7',
          200: '#a1aad8',
          300: '#7b88c9',
          400: '#5f6dbe',
          500: '#4352b3',
          600: '#3c4aa7',
          700: '#334099',
          800: '#2d388a',
          900: '#212970',
        },
      },
    },
  },
  plugins: [],
};
