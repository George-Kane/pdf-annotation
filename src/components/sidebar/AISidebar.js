'use client';
import React, { useState } from 'react';
import { useDocStore } from '@/lib/store/docStore';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

export default function AISidebar() {
	const doc = useDocStore((s) =>
		s.documents.find((d) => d.id === s.activeDocumentId)
	);
	const messages = useDocStore((s) => s.aiMessages);
	const pushAIMessage = useDocStore((s) => s.pushAIMessage);
	const [input, setInput] = useState('');
	const [loading, setLoading] = useState(false);

	const send = async () => {
		if (!input.trim()) return;
		pushAIMessage({ role: 'user', content: input });
		setLoading(true);
		// Mock response
		setTimeout(() => {
			pushAIMessage({
				role: 'assistant',
				content: `Stub answer about "${input}"${
					doc ? ` referencing ${doc.name}` : ''
				}.`,
			});
			setLoading(false);
		}, 600);
		setInput('');
	};

	return (
		<div className="flex flex-col h-full">
			<div className="p-3 text-sm font-medium flex items-center justify-between">
				<span>AI Assistant</span>
				<span className="text-[10px] uppercase tracking-wide opacity-50">
					Mock
				</span>
			</div>
			<Separator />
			<ScrollArea className="flex-1">
				<div className="p-3 space-y-2 text-xs">
					{messages.map((m) => (
						<div
							key={m.id}
							className={`rounded border p-2 ${
								m.role === 'assistant'
									? 'bg-neutral-50'
									: 'bg-white'
							}`}
						>
							<div className="opacity-60 mb-1">{m.role}</div>
							<div className="whitespace-pre-wrap">
								{m.content}
							</div>
						</div>
					))}
					{loading && (
						<div className="text-neutral-500">Thinking...</div>
					)}
					{!messages.length && (
						<div className="text-neutral-500">No messages yet.</div>
					)}
				</div>
			</ScrollArea>
			<Separator />
			<form
				onSubmit={(e) => {
					e.preventDefault();
					send();
				}}
				className="p-3 flex gap-2"
			>
				<Input
					value={input}
					onChange={(e) => setInput(e.target.value)}
					placeholder="Ask about PDF..."
				/>
				<Button
					type="submit"
					size="sm"
					variant="default"
					disabled={!input.trim() || loading}
				>
					Send
				</Button>
			</form>
		</div>
	);
}
