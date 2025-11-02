'use client';
import React, { useRef } from 'react';
import { useDocStore } from '@/lib/store/docStore';
import { Button } from '@/components/ui/button';
import { Upload } from 'lucide-react';

export default function UploadButton() {
	const inputRef = useRef(null);
	const addDocuments = useDocStore((s) => s.addDocuments);

	const onFiles = (files) => {
		if (!files?.length) return;
		addDocuments(Array.from(files));
	};

	return (
		<div className="p-3">
			<Button
				variant="outline"
				size="sm"
				onClick={() => inputRef.current?.click()}
			>
				<Upload size={16} />
				Upload PDF(s)
			</Button>
			<input
				ref={inputRef}
				type="file"
				accept="application/pdf"
				multiple
				className="hidden"
				onChange={(e) => onFiles(e.target.files)}
			/>
		</div>
	);
}
