import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { DocumentDownloadService, DocumentItem, DownloadRequest } from '../../services/document-download.service';

export interface DocumentViewerData {
    documents: DocumentItem[];
    referenceId?: string;
    entityName?: string;
}

@Component({
    selector: 'app-document-viewer',
    templateUrl: './document-viewer.component.html',
    styleUrls: ['./document-viewer.component.scss']
})
export class DocumentViewerComponent implements OnInit, OnChanges, OnDestroy {
    private _visible: boolean = false;

    @Input()
    get visible(): boolean {
        return this._visible;
    }
    set visible(value: boolean) {
        const previousValue = this._visible;
        this._visible = value;
        this.visibleChange.emit(value);

        // When dialog becomes visible, select first document if available
        if (value && !previousValue && this.documents.length > 0) {
            this.selectFirstDocument();
        }
    }

    @Output() visibleChange = new EventEmitter<boolean>();
    @Input() documents: DocumentItem[] = [];
    @Input() referenceId?: string;
    @Input() entityName: string = 'documents';
    @Input() title: string = 'Documents';

    selectedDocument: DocumentItem | null = null;
    selectedIndex: number = 0;
    isDownloading: boolean = false;
    isDownloadingAll: boolean = false;
    imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'];
    pdfExtensions = ['pdf'];
    unsubscribe$ = new Subject<void>();
    imageLoadErrors = new Set<string>(); // Track failed image loads

    constructor(private documentDownloadService: DocumentDownloadService) { }

    ngOnInit(): void {
        this.selectFirstDocument();
    }

    ngOnChanges(changes: SimpleChanges): void {
        // When documents change and dialog is visible, select first document if none selected
        if (changes['documents'] && this.visible && this.documents.length > 0) {
            if (!this.selectedDocument || this.selectedIndex >= this.documents.length) {
                this.selectFirstDocument();
            }
        }

        // When dialog becomes visible, select first document if available
        if (changes['visible'] && this.visible && this.documents.length > 0) {
            if (!this.selectedDocument) {
                this.selectFirstDocument();
            }
        }
    }

    ngOnDestroy(): void {
        this.unsubscribe$.next();
        this.unsubscribe$.complete();
    }

    onHide(): void {
        this._visible = false;
        this.visibleChange.emit(false);
        this.selectedDocument = null;
        this.selectedIndex = 0;
        // Clear image load errors when closing dialog
        this.imageLoadErrors.clear();
    }

    onShow(): void {
        // Always select first document when dialog is shown
        if (this.documents.length > 0) {
            this.selectFirstDocument();
        }
    }

    private selectFirstDocument(): void {
        if (this.documents.length > 0) {
            this.selectedDocument = this.documents[0];
            this.selectedIndex = 0;
        }
    }

    selectDocument(document: DocumentItem, index: number): void {
        this.selectedDocument = document;
        this.selectedIndex = index;
    }

    isImage(document: DocumentItem): boolean {
        if (!document) return false;

        // If this document failed to load as image, don't treat it as image
        if (document.path && this.imageLoadErrors.has(document.path)) {
            return false;
        }

        // Priority 1: Check if explicitly marked as image in any field
        // Check path extension first (most reliable)
        if (document.path) {
            const pathExt = this.getFileExtension(document.path);
            if (pathExt) {
                if (this.imageExtensions.includes(pathExt.toLowerCase())) {
                    return true;
                }
                // If path explicitly has PDF extension, don't treat as image
                if (this.pdfExtensions.includes(pathExt.toLowerCase())) {
                    return false;
                }
            }
        }

        // Check type field for extension
        if (document.type) {
            const typeExt = this.getFileExtension(document.type);
            if (typeExt && this.imageExtensions.includes(typeExt.toLowerCase())) {
                return true;
            }
        }

        // Check fileName field for extension
        if (document.fileName) {
            const fileNameExt = this.getFileExtension(document.fileName);
            if (fileNameExt && this.imageExtensions.includes(fileNameExt.toLowerCase())) {
                return true;
            }
        }

        // Priority 2: If path URL has no extension, try as image
        // (Many APIs serve images without extensions in the URL)
        // Only exclude if path URL explicitly has PDF extension
        const pathExt = document.path ? this.getFileExtension(document.path) : null;
        const pathIsPdf = pathExt && this.pdfExtensions.includes(pathExt.toLowerCase());

        if (document.path && !pathIsPdf) {
            // Try as image - if it fails, onImageError will handle fallback
            // This handles cases where type says PDF but URL serves an image
            return true;
        }

        return false;
    }

    isPdf(document: DocumentItem): boolean {
        if (!document) return false;

        // Check path extension
        if (document.path) {
            const ext = this.getFileExtension(document.path);
            if (ext && this.pdfExtensions.includes(ext.toLowerCase())) {
                return true;
            }
        }

        // Check type field for extension
        if (document.type) {
            const ext = this.getFileExtension(document.type);
            if (ext && this.pdfExtensions.includes(ext.toLowerCase())) {
                return true;
            }
        }

        // Check fileName field for extension
        if (document.fileName) {
            const ext = this.getFileExtension(document.fileName);
            if (ext && this.pdfExtensions.includes(ext.toLowerCase())) {
                return true;
            }
        }

        return false;
    }

    canPreview(document: DocumentItem): boolean {
        return this.isImage(document) || this.isPdf(document);
    }

    getFileExtension(path: string): string | null {
        if (!path) return null;
        try {
            const cleanPath = path.split('?')[0].split('#')[0];
            const match = cleanPath.match(/\.([a-zA-Z0-9]+)$/);
            return match ? match[1].toLowerCase() : null;
        } catch {
            return null;
        }
    }

    getDocumentExtension(document: DocumentItem): string | null {
        if (!document) return null;

        // Priority 1: Check path extension (URL)
        if (document.path) {
            const ext = this.getFileExtension(document.path);
            if (ext) return ext;
        }

        // Priority 2: Check type field for extension (filename in type field)
        if (document.type) {
            const ext = this.getFileExtension(document.type);
            if (ext) return ext;
        }

        // Priority 3: Check fileName field for extension
        if (document.fileName) {
            const ext = this.getFileExtension(document.fileName);
            if (ext) return ext;
        }

        return null;
    }

    getDocumentName(document: DocumentItem, index: number): string {
        return document?.fileName || document?.type || `Document ${index + 1}`;
    }

    downloadDocument(document: DocumentItem): void {
        if (!document?.path) return;

        const downloadId = `${this.referenceId || 'doc'}_${Date.now()}`;
        if (this.documentDownloadService.isDownloadingSync(downloadId)) {
            return;
        }

        this.isDownloading = true;
        const downloadRequest: DownloadRequest = {
            documents: [document],
            referenceId: this.referenceId,
            entityName: this.entityName,
        };

        this.documentDownloadService
            .downloadDocuments(downloadRequest)
            .pipe(takeUntil(this.unsubscribe$))
            .subscribe({
                next: () => {
                    this.isDownloading = false;
                },
                error: () => {
                    this.isDownloading = false;
                },
            });
    }

    downloadAllDocuments(): void {
        if (!this.documents?.length) return;

        const downloadId = this.referenceId || `download_${Date.now()}`;
        if (this.documentDownloadService.isDownloadingSync(downloadId)) {
            return;
        }

        this.isDownloadingAll = true;
        const downloadRequest: DownloadRequest = {
            documents: this.documents,
            referenceId: this.referenceId,
            entityName: this.entityName,
        };

        this.documentDownloadService
            .downloadDocuments(downloadRequest)
            .pipe(takeUntil(this.unsubscribe$))
            .subscribe({
                next: () => {
                    this.isDownloadingAll = false;
                },
                error: () => {
                    this.isDownloadingAll = false;
                },
            });
    }

    isDownloadingDocument(document: DocumentItem): boolean {
        const downloadId = `${this.referenceId || 'doc'}_${Date.now()}`;
        return this.documentDownloadService.isDownloadingSync(downloadId);
    }

    isDownloadingAllSync(): boolean {
        const downloadId = this.referenceId || `download_${Date.now()}`;
        return this.documentDownloadService.isDownloadingSync(downloadId);
    }

    openInNewTab(document: DocumentItem): void {
        if (document?.path) {
            window.open(document.path, '_blank', 'noopener,noreferrer');
        }
    }

    previousDocument(): void {
        if (this.selectedIndex > 0) {
            this.selectedIndex--;
            this.selectedDocument = this.documents[this.selectedIndex];
        }
    }

    nextDocument(): void {
        if (this.selectedIndex < this.documents.length - 1) {
            this.selectedIndex++;
            this.selectedDocument = this.documents[this.selectedIndex];
        }
    }

    hasPrevious(): boolean {
        return this.selectedIndex > 0;
    }

    hasNext(): boolean {
        return this.selectedIndex < this.documents.length - 1;
    }

    onImageError(event: Event): void {
        const img = event.target as HTMLImageElement;
        if (img && this.selectedDocument?.path) {
            // Mark this path as failed to load as image
            this.imageLoadErrors.add(this.selectedDocument.path);

            // Try placeholder first
            const placeholderSrc = 'assets/images/placeholder.png';
            if (img.src !== placeholderSrc) {
                img.src = placeholderSrc;
            } else {
                // If placeholder also fails, force re-evaluation to show unsupported preview
                setTimeout(() => {
                    if (this.selectedDocument) {
                        const currentDoc = { ...this.selectedDocument };
                        this.selectedDocument = null;
                        setTimeout(() => {
                            this.selectedDocument = currentDoc;
                        }, 0);
                    }
                }, 100);
            }
        }
    }
}

