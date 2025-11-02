'use client';
import React, { useEffect } from 'react';
import { useDocStore } from '@/lib/store/docStore';
import { FileText } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function DocumentList() {
	const documents = useDocStore((s) => s.documents);
	const activeId = useDocStore((s) => s.activeDocumentId);
	const setActive = useDocStore((s) => s.setActiveDocument);
	const injectSample = useDocStore((s) => s.injectSample);

	useEffect(() => {
		injectSample();
	}, [injectSample]);

	if (!documents.length) {
		return (
			<div className="text-xs text-neutral-500 p-4">
				No PDFs uploaded yet.
			</div>
		);
	}

	return (
		<ScrollArea className="flex-1">
			<ul className="text-sm">
				{documents.map((doc) => (
					<li
						key={doc.id}
						onClick={() => setActive(doc.id)}
						className={`cursor-pointer px-3 py-2 flex items-center gap-2 border-b hover:bg-neutral-50 ${
							doc.id === activeId
								? 'bg-neutral-100 font-medium'
								: ''
						}`}
					>
						<FileText size={14} />
						<span className="truncate">{doc.name}</span>
						<span className="ml-auto text-[10px] opacity-60">
							{Math.round(doc.size / 1024)} KB
						</span>
					</li>
				))}
			</ul>
		</ScrollArea>
	);
}
