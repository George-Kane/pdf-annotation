import dynamic from 'next/dynamic';
import UploadButton from '@/components/upload/UploadButton';
import DocumentList from '@/components/doc/DocumentList';
import CommentSidebar from '@/components/sidebar/CommentSidebar';
import AISidebar from '@/components/sidebar/AISidebar';
import AnnotatorShell from '@/components/pdf/AnnotatorShell';

export default function Home() {
	return (
		<div className="h-full w-full">
			<div className="h-full flex">
				<div className="w-64 border-r flex flex-col bg-white">
					<UploadButton />
					<DocumentList />
				</div>
				<div className="flex-1 flex flex-col bg-white">
					<AnnotatorShell />
				</div>
				<div className="w-96 border-l flex flex-col bg-white">
					<div className="h-1/2 border-b">
						<CommentSidebar />
					</div>
					<div className="h-1/2">
						<AISidebar />
					</div>
				</div>
			</div>
		</div>
	);
}
