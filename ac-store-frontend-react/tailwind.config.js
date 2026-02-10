export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#2563eb',
                    dark: '#1e40af',
                    light: '#3b82f6',
                },
                secondary: '#10b981',
                danger: '#ef4444',
                warning: '#f59e0b',
                success: '#10b981',
                dark: '#1f2937',
                gray: {
                    DEFAULT: '#6b7280',
                    light: '#f3f4f6',
                },
            },
            fontFamily: {
                sans: ['Inter', 'Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
