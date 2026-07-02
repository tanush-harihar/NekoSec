/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nk: {
          bg:      '#1E1E1E',
          bg2:     '#272727',
          bg3:     '#2F2F2F',
          panel:   '#F5F2EA',
          panel2:  '#EDE9DF',
          panel3:  '#E4DFD3',
          border:  '#D6D0C4',
          bdark:   '#383838',
          accent:  '#E89B3C',
          adim:    '#C4812E',
          success: '#4A8C5C',
          warning: '#C9882A',
          danger:  '#B84040',
          t1:      '#1A1A1A',
          t2:      '#4A4540',
          t3:      '#8A847C',
          inv:     '#F5F2EA',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: { DEFAULT: '8px', lg: '11px', xl: '14px' },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)',
        panel: '0 4px 16px rgba(0,0,0,0.12)',
      }
    }
  },
  plugins: []
}
