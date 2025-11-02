module.exports = {
	content: [
		'./src/app/**/*.{js,jsx}',
		'./src/components/**/*.{js,jsx}',
		'./src/lib/**/*.{js,jsx}',
	],
	theme: {
		extend: {},
	},
	plugins: [require('tailwindcss-animate')],
};
