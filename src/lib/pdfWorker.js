import { pdfjs } from 'react-pdf';

// Match react-pdf's pdfjs version (4.8.69)
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
