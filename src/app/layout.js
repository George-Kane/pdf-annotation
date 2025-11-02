import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

const geistSans = Geist({
	variable: '--font-geist-sans',
	subsets: ['latin'],
});

const geistMono = Geist_Mono({
	variable: '--font-geist-mono',
	subsets: ['latin'],
});

export const metadata = {
	title: 'PDF Annotate',
	description: 'Hackathon tool',
};

export default function RootLayout({ children }) {
	return (
		<html lang="en">
			<body
				className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-white text-neutral-900 flex flex-col`}
			>
				<div className="flex-1 flex">{children}</div>
			</body>
		</html>
	);
}
