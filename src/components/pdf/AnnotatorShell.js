'use client';
import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { useDocStore } from '@/lib/store/docStore';

const PDFAnnotator = dynamic(() => import('./PDFAnnotator'), {
	ssr: false,
});

export default function AnnotatorShell() {
	const injectSample = useDocStore((s) => s.injectSample);
	useEffect(() => {
		injectSample();
	}, [injectSample]);

	return <PDFAnnotator />;
}
