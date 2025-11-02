'use client';
import React, { useRef, useState, useCallback } from 'react';
import { Document, Page } from 'react-pdf';
import { useDocStore } from '@/lib/store/docStore';
import { ReactSketchCanvas } from 'react-sketch-canvas';
import { Button } from '@/components/ui/button';
import { pdfjs } from 'react-pdf';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
	'pdfjs-dist/build/pdf.worker.min.mjs',
	import.meta.url
).toString();

export default function PDFAnnotator() {
	const doc = useDocStore((s) =>
		s.documents.find((d) => d.id === s.activeDocumentId)
	);
	const toolMode = useDocStore((s) => s.toolMode);
	const setToolMode = useDocStore((s) => s.setToolMode);
	const addAnnotation = useDocStore((s) => s.addAnnotation);
	const addComment = useDocStore((s) => s.addComment);

	const [numPages, setNumPages] = useState(null);
	const [currentPage, setCurrentPage] = useState(1);
	const [dragStart, setDragStart] = useState(null);
	const [tempRect, setTempRect] = useState(null);
	const [pendingComment, setPendingComment] = useState(null); // { pageNumber, x,y }
	const canvasRefs = useRef({}); // page => ref

	const file = doc?.file;

	const onDocumentLoad = ({ numPages }) => setNumPages(numPages);

	const pageWrapperRef = useRef(null);

	const percentRect = (rect, container) => {
		const { width, height, left, top } = rect;
		const cw = container.offsetWidth;
		const ch = container.offsetHeight;
		return {
			x: left / cw,
			y: top / ch,
			w: width / cw,
			h: height / ch,
		};
	};

	const startHighlight = (e) => {
		if (toolMode !== 'highlight') return;
		const box = e.currentTarget.getBoundingClientRect();
		setDragStart({
			x: e.clientX - box.left,
			y: e.clientY - box.top,
		});
	};

	const moveHighlight = (e) => {
		if (!dragStart || toolMode !== 'highlight') return;
		const box = e.currentTarget.getBoundingClientRect();
		const x = e.clientX - box.left;
		const y = e.clientY - box.top;
		const rect = {
			left: Math.min(dragStart.x, x),
			top: Math.min(dragStart.y, y),
			width: Math.abs(x - dragStart.x),
			height: Math.abs(y - dragStart.y),
		};
		setTempRect(rect);
	};

	const endHighlight = (e, pageNumber) => {
		if (!dragStart || toolMode !== 'highlight') return;
		const container = e.currentTarget;
		const normalized = percentRect(
			{
				left: tempRect.left,
				top: tempRect.top,
				width: tempRect.width,
				height: tempRect.height,
			},
			container
		);
		addAnnotation(doc.id, {
			type: 'highlight',
			pageNumber,
			rect: normalized,
		});
		setDragStart(null);
		setTempRect(null);
	};

	const handleCanvasStrokeEnd = async (pageNumber) => {
		if (toolMode !== 'draw') return;
		const ref = canvasRefs.current[pageNumber];
		if (!ref) return;
		const paths = await ref.exportPaths();
		addAnnotation(doc.id, {
			type: 'drawing',
			pageNumber,
			paths,
		});
		// Clear canvas after capturing
		ref.resetCanvas();
	};

	const handlePageClick = (e, pageNumber) => {
		if (toolMode === 'comment') {
			const box = e.currentTarget.getBoundingClientRect();
			const x = (e.clientX - box.left) / box.width;
			const y = (e.clientY - box.top) / box.height;
			setPendingComment({ pageNumber, x, y, text: '' });
		}
	};

	const saveComment = () => {
		if (!pendingComment?.text.trim()) {
			setPendingComment(null);
			return;
		}
		addComment(doc.id, {
			pageNumber: pendingComment.pageNumber,
			text: pendingComment.text,
			anchor: { x: pendingComment.x, y: pendingComment.y },
		});
		setPendingComment(null);
	};

	if (!doc) {
		return (
			<div className="flex items-center justify-center h-full text-sm text-neutral-500">
				Select a document to view.
			</div>
		);
	}

	return (
		<div className="w-full h-full flex flex-col">
			<div className="flex items-center justify-between px-3 py-2 border-b text-xs gap-4">
				<div className="flex gap-2">
					{['select', 'highlight', 'draw', 'comment'].map((m) => (
						<Button
							key={m}
							variant={toolMode === m ? 'default' : 'outline'}
							size="sm"
							onClick={() => setToolMode(m)}
							className="capitalize"
						>
							{m}
						</Button>
					))}
				</div>
				<div className="flex items-center gap-2">
					<Button
						size="sm"
						variant="outline"
						disabled={currentPage <= 1}
						onClick={() =>
							setCurrentPage((p) => Math.max(1, p - 1))
						}
					>
						Prev
					</Button>
					<span className="text-xs">
						Page {currentPage} of {numPages || '?'}
					</span>
					<Button
						size="sm"
						variant="outline"
						disabled={!numPages || currentPage >= numPages}
						onClick={() =>
							setCurrentPage((p) => Math.min(numPages, p + 1))
						}
					>
						Next
					</Button>
				</div>
			</div>

			<div
				ref={pageWrapperRef}
				className="flex-1 overflow-auto p-4 flex justify-center"
			>
				<div className="relative">
					<Document
						file={file}
						onLoadSuccess={onDocumentLoad}
						onLoadError={(err) => console.error(err)}
						className="[&_.react-pdf__Page]:mb-4"
					>
						<Page
							pageNumber={currentPage}
							width={800}
							renderAnnotationLayer
							renderTextLayer
							className="relative"
						/>
					</Document>

					{/* Overlays for current page */}
					<PageOverlay
						pageNumber={currentPage}
						docId={doc.id}
						toolMode={toolMode}
						onStart={startHighlight}
						onMove={moveHighlight}
						onEnd={endHighlight}
						tempRect={tempRect}
						annotations={doc.annotations.filter(
							(a) => a.pageNumber === currentPage
						)}
						comments={doc.comments.filter(
							(c) => c.pageNumber === currentPage
						)}
						onClickPage={handlePageClick}
						canvasRefs={canvasRefs}
						onStrokeEnd={handleCanvasStrokeEnd}
					/>

					{pendingComment &&
						pendingComment.pageNumber === currentPage && (
							<div
								className="absolute z-30 bg-white dark:bg-neutral-800 border rounded shadow p-2 flex flex-col gap-2"
								style={{
									left: `${pendingComment.x * 100}%`,
									top: `${pendingComment.y * 100}%`,
									transform: 'translate(-50%, -50%)',
									width: 180,
								}}
							>
								<textarea
									autoFocus
									rows={3}
									className="w-full text-xs border rounded p-1 bg-transparent"
									value={pendingComment.text}
									onChange={(e) =>
										setPendingComment((pc) => ({
											...pc,
											text: e.target.value,
										}))
									}
									placeholder="Comment..."
								/>
								<div className="flex justify-end gap-2">
									<button
										onClick={() => setPendingComment(null)}
										className="text-xs px-2 py-1 border rounded"
									>
										Cancel
									</button>
									<button
										onClick={saveComment}
										className="text-xs px-2 py-1 border rounded bg-neutral-200 dark:bg-neutral-700"
									>
										Save
									</button>
								</div>
							</div>
						)}
				</div>
			</div>
		</div>
	);
}

function PageOverlay({
	pageNumber,
	docId,
	toolMode,
	onStart,
	onMove,
	onEnd,
	tempRect,
	annotations,
	comments,
	onClickPage,
	canvasRefs,
	onStrokeEnd,
}) {
	const isDraw = toolMode === 'draw';

	return (
		<div
			className="absolute inset-0"
			onMouseDown={onStart}
			onMouseMove={onMove}
			onMouseUp={(e) => onEnd(e, pageNumber)}
			onClick={(e) => onClickPage(e, pageNumber)}
			style={{
				cursor:
					toolMode === 'highlight'
						? 'crosshair'
						: toolMode === 'comment'
						? 'pointer'
						: 'default',
			}}
		>
			{/* Drawing canvas */}
			{isDraw && (
				<ReactSketchCanvas
					ref={(ref) => {
						canvasRefs.current[pageNumber] = ref;
					}}
					className="absolute inset-0 z-20"
					strokeWidth={2}
					strokeColor="#f59e0b"
					onStroke={null}
					onStrokeEnd={() => onStrokeEnd(pageNumber)}
				/>
			)}

			{/* Temporary highlight rectangle */}
			{tempRect && toolMode === 'highlight' && (
				<div
					className="absolute z-10 bg-yellow-300/40 border border-yellow-400"
					style={{
						left: tempRect.left,
						top: tempRect.top,
						width: tempRect.width,
						height: tempRect.height,
					}}
				/>
			)}

			{/* Stored highlights */}
			{annotations
				.filter(
					(a) => a.type === 'highlight' && a.pageNumber === pageNumber
				)
				.map((a) => (
					<div
						key={a.id}
						className="absolute z-10 bg-yellow-300/40 border border-yellow-400 rounded-sm"
						style={{
							left: `${a.rect.x * 100}%`,
							top: `${a.rect.y * 100}%`,
							width: `${a.rect.w * 100}%`,
							height: `${a.rect.h * 100}%`,
						}}
					/>
				))}

			{/* Comment pins */}
			{comments.map((c) => (
				<div
					key={c.id}
					className="absolute z-30 w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600 border border-white shadow cursor-pointer"
					title={c.text}
					style={{
						left: `${c.anchor.x * 100}%`,
						top: `${c.anchor.y * 100}%`,
					}}
				/>
			))}
		</div>
	);
}
