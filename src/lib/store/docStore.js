import { create } from 'zustand';
import { v4 as uuid } from 'uuid';

export const useDocStore = create((set, get) => ({
	documents: [],
	activeDocumentId: null,
	toolMode: 'select',
	aiMessages: [],
	injectSample: () => {
		if (get().documents.length > 0) return;
		const sample = {
			id: uuid(),
			name: 'tracemonkey.pdf',
			size: 0,
			uploadDate: new Date().toISOString(),
			// react-pdf can take a URL string directly
			file: '/tracemonkey.pdf',
			annotations: [],
			comments: [],
		};
		set({ documents: [sample], activeDocumentId: sample.id });
	},
	addDocuments: (files) => {
		const docs = files.map((f) => ({
			id: uuid(),
			name: f.name,
			size: f.size,
			uploadDate: new Date().toISOString(),
			file: f,
			annotations: [],
			comments: [],
		}));
		set((state) => ({
			documents: [...state.documents, ...docs],
			activeDocumentId: state.activeDocumentId || docs[0]?.id || null,
		}));
	},
	setActiveDocument: (id) => set({ activeDocumentId: id }),
	addAnnotation: (docId, annotation) => {
		set((state) => ({
			documents: state.documents.map((d) =>
				d.id === docId
					? {
							...d,
							annotations: [
								...d.annotations,
								{
									id: uuid(),
									createdAt: Date.now(),
									...annotation,
								},
							],
					  }
					: d
			),
		}));
	},
	addComment: (docId, comment) => {
		set((state) => ({
			documents: state.documents.map((d) =>
				d.id === docId
					? {
							...d,
							comments: [
								...d.comments,
								{
									id: uuid(),
									createdAt: Date.now(),
									...comment,
								},
							],
					  }
					: d
			),
		}));
	},
	updateComment: (docId, commentId, patch) => {
		set((state) => ({
			documents: state.documents.map((d) =>
				d.id === docId
					? {
							...d,
							comments: d.comments.map((c) =>
								c.id === commentId
									? { ...c, ...patch, updatedAt: Date.now() }
									: c
							),
					  }
					: d
			),
		}));
	},
	deleteComment: (docId, commentId) => {
		set((state) => ({
			documents: state.documents.map((d) =>
				d.id === docId
					? {
							...d,
							comments: d.comments.filter(
								(c) => c.id !== commentId
							),
					  }
					: d
			),
		}));
	},
	pushAIMessage: (msg) =>
		set((state) => ({
			aiMessages: [
				...state.aiMessages,
				{ id: uuid(), createdAt: Date.now(), ...msg },
			],
		})),
	setToolMode: (mode) => set({ toolMode: mode }),
}));
