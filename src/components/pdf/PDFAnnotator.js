'use client';
import React, { useRef, useState, useLayoutEffect } from 'react';
import { Document, Page } from 'react-pdf';
import { useDocStore } from '@/lib/store/docStore';
import '@/lib/pdfWorker';
import { ReactSketchCanvas } from 'react-sketch-canvas';
import { Button } from '@/components/ui/button';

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
	const [pendingComment, setPendingComment] = useState(null);
	const canvasRefs = useRef({});
	const [scale, setScale] = useState(1);
	const NATURAL_WIDTH = 816; // default PDF page width at scale=1 (approx Letter)

	const containerRef = useRef(null);
	const file = doc?.file;

	useLayoutEffect(() => {
		// Resize observer to make PDF responsive
		const el = containerRef.current;
		if (!el) return;

		const update = () => {
			const available = el.clientWidth;
			// compute scale so page fits width
			const nextScale =
				available > 0 ? Math.min(available / NATURAL_WIDTH, 1.4) : 1;
			setScale((prev) =>
				Math.abs(prev - nextScale) < 0.005 ? prev : nextScale
			);
		};

		update();
		const ro = new ResizeObserver(update);
		ro.observe(el);
		window.addEventListener('orientationchange', update);
		window.addEventListener('resize', update);

		return () => {
			ro.disconnect();
			window.removeEventListener('orientationchange', update);
			window.removeEventListener('resize', update);
		};
	}, []);

	const onDocumentLoad = ({ numPages }) => setNumPages(numPages);

	const percentRect = (rect, container) => {
		const { width, height, left, top } = rect;
		const cw = container.offsetWidth;
		const ch = container.offsetHeight;
		return { x: left / cw, y: top / ch, w: width / cw, h: height / ch };
	};

	const startHighlight = (e) => {
		if (toolMode !== 'highlight') return;
		const box = e.currentTarget.getBoundingClientRect();
		setDragStart({ x: e.clientX - box.left, y: e.clientY - box.top });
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
		if (!dragStart || toolMode !== 'highlight' || !tempRect) return;
		const container = e.currentTarget;
		addAnnotation(doc.id, {
			type: 'highlight',
			pageNumber,
			rect: percentRect(tempRect, container),
		});
		setDragStart(null);
		setTempRect(null);
	};

	const handleCanvasStrokeEnd = async (pageNumber) => {
		if (toolMode !== 'draw') return;
		const ref = canvasRefs.current[pageNumber];
		if (!ref) return;
		const paths = await ref.exportPaths();
		addAnnotation(doc.id, { type: 'drawing', pageNumber, paths });
		ref.resetCanvas();
	};

	const handlePageClick = (e, pageNumber) => {
		if (toolMode !== 'comment') return;
		const box = e.currentTarget.getBoundingClientRect();
		const x = (e.clientX - box.left) / box.width;
		const y = (e.clientY - box.top) / box.height;
		setPendingComment({ pageNumber, x, y, text: '' });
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
			{/* Toolbar */}
			<div className="flex flex-col md:flex-row md:items-center md:justify-between px-3 py-3 border-b text-xs gap-4">
				<div className="flex flex-row md:flex-wrap gap-2">
					{['select', 'highlight', 'draw', 'comment'].map((m) => (
						<Button
							key={m}
							variant={toolMode === m ? 'default' : 'outline'}
							size="sm"
							onClick={() => setToolMode(m)}
							className="capitalize w-full md:w-auto"
						>
							{m}
						</Button>
					))}
				</div>
				<div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto justify-center">
					<div className="flex gap-2 w-full md:w-auto justify-center">
						<Button
							size="sm"
							variant="outline"
							disabled={currentPage <= 1}
							onClick={() =>
								setCurrentPage((p) => Math.max(1, p - 1))
							}
							className="w-full md:w-auto"
						>
							Prev
						</Button>
						<Button
							size="sm"
							variant="outline"
							disabled={!numPages || currentPage >= numPages}
							onClick={() =>
								setCurrentPage((p) => Math.min(numPages, p + 1))
							}
							className="w-full md:w-auto"
						>
							Next
						</Button>
					</div>
					<span className="text-xs whitespace-nowrap text-center w-full md:w-auto">
						Page {currentPage} of {numPages || '?'}
					</span>
				</div>
			</div>
			{/* Viewer */}
			<div
				ref={containerRef}
				className="flex-1 overflow-auto p-2 md:p-4 flex justify-center"
				style={{ minWidth: 0 }}
			>
				<div className="relative w-full max-w-[1100px]">
					<Document
						file={file}
						onLoadSuccess={onDocumentLoad}
						onLoadError={(err) => console.error(err)}
					>
						<Page
							pageNumber={currentPage}
							scale={scale}
							renderAnnotationLayer
							renderTextLayer
							className="relative"
						/>
					</Document>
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
								className="absolute z-30 bg-white border rounded shadow p-2 flex flex-col gap-2"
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
									className="w-full text-xs border rounded p-1 bg-white"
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
									<Button
										size="sm"
										variant="outline"
										onClick={() => setPendingComment(null)}
									>
										Cancel
									</Button>
									<Button size="sm" onClick={saveComment}>
										Save
									</Button>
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
			{isDraw && (
				<ReactSketchCanvas
					ref={(ref) => {
						canvasRefs.current[pageNumber] = ref;
					}}
					className="absolute inset-0 z-20"
					strokeWidth={2}
					strokeColor="#f59e0b"
					onStrokeEnd={() => onStrokeEnd(pageNumber)}
				/>
			)}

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

			{annotations
				.filter((a) => a.type === 'highlight')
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
