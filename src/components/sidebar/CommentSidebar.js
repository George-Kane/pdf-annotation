'use client';
import React, { useState } from 'react';
import { useDocStore } from '@/lib/store/docStore';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';

export default function CommentSidebar() {
	const doc = useDocStore((s) =>
		s.documents.find((d) => d.id === s.activeDocumentId)
	);
	const updateComment = useDocStore((s) => s.updateComment);
	const deleteComment = useDocStore((s) => s.deleteComment);
	const [search, setSearch] = useState('');
	const [editingId, setEditingId] = useState(null);
	const [editValue, setEditValue] = useState('');

	if (!doc)
		return (
			<div className="p-3 text-xs text-neutral-500">
				No document selected.
			</div>
		);

	const filtered = doc.comments.filter((c) =>
		c.text.toLowerCase().includes(search.toLowerCase())
	);

	return (
		<div className="flex flex-col h-full">
			<div className="p-3">
				<Input
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					placeholder="Search comments"
				/>
			</div>
			<Separator />
			<ScrollArea className="flex-1">
				<div className="divide-y text-sm">
					{filtered.map((c) => (
						<div key={c.id} className="p-3 group">
							<div className="text-[11px] opacity-60 mb-1">
								Page {c.pageNumber}
							</div>
							{editingId === c.id ? (
								<div className="flex flex-col gap-2">
									<Textarea
										rows={3}
										value={editValue}
										onChange={(e) =>
											setEditValue(e.target.value)
										}
									/>
									<div className="flex gap-2">
										<Button
											size="sm"
											variant="subtle"
											onClick={() => {
												updateComment(doc.id, c.id, {
													text: editValue,
												});
												setEditingId(null);
											}}
										>
											Save
										</Button>
										<Button
											size="sm"
											variant="outline"
											onClick={() => setEditingId(null)}
										>
											Cancel
										</Button>
									</div>
								</div>
							) : (
								<div>
									<p className="mb-2 whitespace-pre-wrap">
										{c.text}
									</p>
									<div className="flex gap-3 opacity-0 group-hover:opacity-100 transition">
										<Button
											size="sm"
											variant="ghost"
											onClick={() => {
												setEditingId(c.id);
												setEditValue(c.text);
											}}
										>
											Edit
										</Button>
										<Button
											size="sm"
											variant="ghost"
											onClick={() =>
												deleteComment(doc.id, c.id)
											}
											className="text-red-600"
										>
											Delete
										</Button>
									</div>
								</div>
							)}
						</div>
					))}
					{!filtered.length && (
						<div className="p-3 text-xs text-neutral-500">
							No comments.
						</div>
					)}
				</div>
			</ScrollArea>
		</div>
	);
}
