'use client';
import { useState, useEffect } from 'react';
import UploadButton from '@/components/upload/UploadButton';
import DocumentList from '@/components/doc/DocumentList';
import CommentSidebar from '@/components/sidebar/CommentSidebar';
import AISidebar from '@/components/sidebar/AISidebar';
import AnnotatorShell from '@/components/pdf/AnnotatorShell';
import { Button } from '@/components/ui/button';
import { Files, MessageSquare, List, X } from 'lucide-react';

export default function HomeShell() {
	const [showDocs, setShowDocs] = useState(false);
	const [showComments, setShowComments] = useState(false);
	const [showAI, setShowAI] = useState(false);

	useEffect(() => {
		const handler = () => {
			if (window.innerWidth >= 1024) {
				setShowDocs(false);
				setShowComments(false);
				setShowAI(false);
			}
		};
		window.addEventListener('resize', handler);
		return () => window.removeEventListener('resize', handler);
	}, []);

	return (
		<div className="h-full w-full flex flex-col">
			{/* Top bar (mobile / tablet) */}
			<div className="flex items-center gap-2 px-3 py-2 border-b lg:hidden">
				<Button
					size="sm"
					variant="outline"
					onClick={() => setShowDocs(true)}
				>
					<List size={16} /> Docs
				</Button>
				<Button
					size="sm"
					variant="outline"
					onClick={() => setShowComments(true)}
				>
					<Files size={16} /> Comments
				</Button>
				<Button
					size="sm"
					variant="outline"
					onClick={() => setShowAI(true)}
				>
					<MessageSquare size={16} /> AI
				</Button>
				<div className="ml-auto text-xs opacity-60">PDF Annotate</div>
			</div>

			<div className="flex flex-1 overflow-hidden">
				{/* Left sidebar (desktop) */}
				<div className="w-64 border-r flex-col bg-white hidden lg:flex">
					<UploadButton />
					<DocumentList />
				</div>

				{/* Center */}
				<div className="flex-1 flex flex-col bg-white relative">
					<AnnotatorShell />
				</div>

				{/* Right sidebars (desktop stacked) */}
				<div className="w-96 border-l flex-col bg-white hidden lg:flex">
					<div className="h-1/2 border-b">
						<CommentSidebar />
					</div>
					<div className="h-1/2">
						<AISidebar />
					</div>
				</div>
			</div>

			{/* Mobile overlays */}
			{showDocs && (
				<OverlayPanel
					title="Documents"
					onClose={() => setShowDocs(false)}
				>
					<div className="mb-2">
						<UploadButton />
					</div>
					<DocumentList />
				</OverlayPanel>
			)}
			{showComments && (
				<OverlayPanel
					title="Comments"
					onClose={() => setShowComments(false)}
				>
					<CommentSidebar />
				</OverlayPanel>
			)}
			{showAI && (
				<OverlayPanel
					title="AI Assistant"
					onClose={() => setShowAI(false)}
				>
					<AISidebar />
				</OverlayPanel>
			)}
		</div>
	);
}

function OverlayPanel({ title, children, onClose }) {
	return (
		<div className="fixed inset-0 z-50 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/60 lg:hidden">
			<div className="absolute inset-0 flex flex-col max-h-full">
				<div className="flex items-center justify-between px-4 py-3 border-b">
					<div className="font-medium">{title}</div>
					<Button size="sm" variant="ghost" onClick={onClose}>
						<X size={16} />
					</Button>
				</div>
				<div className="flex-1 overflow-auto">{children}</div>
			</div>
		</div>
	);
}
