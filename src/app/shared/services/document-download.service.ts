import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, forkJoin, of, throwError, timer } from 'rxjs';
import { map, catchError, timeout, finalize, switchMap } from 'rxjs/operators';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { AlertService } from './alert.service';

export interface DocumentItem {
  path: string;
  type?: string;
  fileName?: string;
}

export interface DownloadRequest {
  documents: DocumentItem[];
  referenceId?: string; // For naming files (e.g., transaction ref)
  entityName?: string;  // For naming zip files (e.g., "transaction", "request")
}

@Injectable({
  providedIn: 'root'
})
export class DocumentDownloadService {
  private downloadingItems = new BehaviorSubject<Set<string>>(new Set());
  private readonly DOWNLOAD_TIMEOUT = 30000; // 30 seconds

  constructor(
    private http: HttpClient,
    private alertService: AlertService
  ) {}

  /**
   * Main method to download documents - automatically decides between single file or zip
   */
  downloadDocuments(request: DownloadRequest): Observable<void> {
    // Validate request
    if (!request?.documents?.length) {
      this.alertService.showErrorMessage('No documents available for download');
      return of(void 0);
    }

    // Check for valid documents
    const validDocuments = request.documents.filter(doc => doc?.path?.trim());
    if (!validDocuments.length) {
      this.alertService.showErrorMessage('No valid document paths found');
      return of(void 0);
    }

    const downloadId = this.generateDownloadId(request);

    // Prevent duplicate downloads
    if (this.isDownloadingSync(downloadId)) {
      this.alertService.showWarningMessage('Download already in progress');
      return of(void 0);
    }

    this.setDownloadingState(downloadId, true);

    // Update request with only valid documents
    const cleanRequest = { ...request, documents: validDocuments };

    const downloadObservable = cleanRequest.documents.length === 1
      ? this.downloadSingleDocument(cleanRequest.documents[0], cleanRequest)
      : this.downloadAsZip(cleanRequest);

    return downloadObservable.pipe(
      catchError(error => {
        console.error('Download error:', error);

        // Provide specific error messages
        let errorMessage = 'Failed to download documents. Please try again.';
        if (error.message?.includes('too large')) {
          errorMessage = error.message;
        } else if (error.message?.includes('timeout')) {
          errorMessage = 'Download timeout. Please check your connection and try again.';
        } else if (error.message?.includes('not found')) {
          errorMessage = 'Some documents were not found. Please contact support.';
        }

        this.alertService.showErrorMessage(errorMessage, 'Download Error');
        return throwError(() => error);
      }),
      finalize(() => {
        this.setDownloadingState(downloadId, false);
      })
    );
  }

  /**
   * Download a single document directly
   */
  private downloadSingleDocument(document: DocumentItem, request: DownloadRequest): Observable<void> {
    if (!document?.path) {
      return throwError(() => new Error('Invalid document path'));
    }

    return this.fetchDocumentBlob(document.path).pipe(
      map(blob => {
        // Generate filename with MIME type detection
        const filename = this.generateFileNameFromBlob(document, request, blob);
        this.saveFile(blob, filename);
        this.alertService.showSuccessMessage(
          'Document downloaded successfully',
          'Download Complete'
        );
      }),
      catchError(error => {
        // Fallback to direct link if blob download fails
        const filename = this.generateFileName(document, request);
        this.downloadViaLink(document.path, filename);
        this.alertService.showSuccessMessage(
          'Document download initiated',
          'Download Started'
        );
        return of(void 0);
      })
    );
  }

  /**
   * Generate filename with MIME type detection from blob
   */
  private generateFileNameFromBlob(document: DocumentItem, request: DownloadRequest, blob: Blob): string {
    let name = document?.type || document?.fileName || 'document';

    // Add reference ID as prefix if provided
    if (request.referenceId) {
      name = `${request.referenceId}_${name}`;
    }

    // Only add extension if the name doesn't already have one
    if (!name.includes('.')) {
      const ext = this.getFileExtension(document?.path) || this.getExtensionFromMimeType(blob.type);
      if (ext) {
        name = `${name}.${ext}`;
      } else {
        // Use fallback extension logic
        name = this.addFallbackExtension(name, document);
      }
    }

    return this.sanitizeFileName(name);
  }

  /**
   * Get file extension from MIME type
   */
  private getExtensionFromMimeType(mimeType: string): string | null {
    if (!mimeType) return null;

    const mimeToExt: { [key: string]: string } = {
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/png': 'png',
      'image/gif': 'gif',
      'image/webp': 'webp',
      'image/svg+xml': 'svg',
      'application/pdf': 'pdf',
      'text/plain': 'txt',
      'text/csv': 'csv',
      'application/msword': 'doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
      'application/vnd.ms-excel': 'xls',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
      'application/zip': 'zip',
      'application/json': 'json',
      'text/html': 'html',
      'application/xml': 'xml',
      'text/xml': 'xml'
    };

    return mimeToExt[mimeType.toLowerCase()] || null;
  }

  /**
   * Download multiple documents as a ZIP file
   */
  private downloadAsZip(request: DownloadRequest): Observable<void> {
    const zip = new JSZip();
    const downloadObservables: Observable<{ success: boolean; index: number }>[] = [];

    for (let i = 0; i < request.documents.length; i++) {
      const doc = request.documents[i];
      if (!doc?.path) continue;

      const downloadObs = this.addDocumentToZip(zip, doc, request, i).pipe(
        map(() => ({ success: true, index: i })),
        catchError(error => {
          console.warn(`Failed to add document to zip: ${doc.path}`, error);
          // Add error file to zip
          const errorFileName = this.generateZipFileName(doc, request, i).replace(/\.[^/.]+$/, '.txt');
          const errorContent = `Failed to download: ${doc.path}\nError: ${error.message || 'Unknown error'}`;
          zip.file(errorFileName, errorContent);
          return of({ success: false, index: i });
        })
      );

      downloadObservables.push(downloadObs);
    }

    // Wait for all documents to be processed
    return forkJoin(downloadObservables).pipe(
      switchMap(results => {
        const successCount = results.filter(r => r.success).length;

        if (successCount === 0) {
          return throwError(() => new Error('No documents could be downloaded'));
        }

        // Generate and download the zip file
        return new Observable<void>(observer => {
          zip.generateAsync({
            type: 'blob',
            compression: 'DEFLATE',
            compressionOptions: { level: 6 }
          }).then((zipBlob: Blob) => {
            // Check if ZIP is too large (>100MB)
            if (zipBlob.size > 100 * 1024 * 1024) {
              observer.error(new Error('ZIP file too large (>100MB). Please download files individually.'));
              return;
            }

            const zipFileName = this.generateZipFileName(null, request, 0, true);
            saveAs(zipBlob, zipFileName);

            this.alertService.showSuccessMessage(
              `Successfully downloaded ${successCount} of ${request.documents.length} documents as ZIP`,
              'Download Complete'
            );

            observer.next();
            observer.complete();
          }).catch((error: any) => {
            console.error('ZIP generation failed:', error);
            observer.error(new Error('Failed to create ZIP file. Please try downloading files individually.'));
          });
        });
      })
    );
  }

  /**
   * Add a single document to the ZIP archive
   */
  private addDocumentToZip(
    zip: JSZip,
    document: DocumentItem,
    request: DownloadRequest,
    index: number
  ): Observable<void> {
    return this.fetchDocumentBlob(document.path).pipe(
      map(blob => {
        const filename = this.generateZipFileName(document, request, index);
        zip.file(filename, blob);
      })
    );
  }

  /**
   * Fetch document as blob with timeout and size validation
   */
  private fetchDocumentBlob(path: string): Observable<Blob> {
    return this.http.get(path, { responseType: 'blob' }).pipe(
      timeout(this.DOWNLOAD_TIMEOUT),
      map(blob => {
        // Check if individual file is too large (>50MB)
        if (blob.size > 50 * 1024 * 1024) {
          throw new Error(`File too large (${Math.round(blob.size / 1024 / 1024)}MB). Maximum size is 50MB.`);
        }
        return blob;
      }),
      catchError(error => {
        let errorMessage = 'Failed to fetch document';

        if (error.name === 'TimeoutError') {
          errorMessage = 'Download timeout - file may be too large or connection is slow';
        } else if (error.message?.includes('too large')) {
          errorMessage = error.message;
        } else if (error.status === 404) {
          errorMessage = 'Document not found';
        } else if (error.status >= 500) {
          errorMessage = 'Server error - please try again later';
        }

        return throwError(() => new Error(errorMessage));
      })
    );
  }

  /**
   * Save file to user's device using file-saver
   */
  private saveFile(blob: Blob, filename: string): void {
    saveAs(blob, filename);
  }

  /**
   * Fallback download using file-saver with direct URL
   */
  private downloadViaLink(path: string, filename: string): void {
    try {
      // Use file-saver's saveAs with URL - it handles cross-browser compatibility
      saveAs(path, filename);
    } catch (error) {
      console.error('Fallback download failed:', error);
      // Last resort - open in new tab (for very old browsers)
      window.open(path, '_blank', 'noopener,noreferrer');
    }
  }  /**
   * Generate filename for single document
   */
  private generateFileName(document: DocumentItem, request: DownloadRequest): string {
    let name = document?.type || document?.fileName || 'document';

    // Add reference ID as prefix if provided
    if (request.referenceId) {
      name = `${request.referenceId}_${name}`;
    }

    // Only add extension if the name doesn't already have one
    if (!name.includes('.')) {
      const ext = this.getFileExtension(document?.path);
      if (ext) {
        name = `${name}.${ext}`;
      } else {
        // Try to determine extension from MIME type or keep as-is
        name = this.addFallbackExtension(name, document);
      }
    }

    return this.sanitizeFileName(name);
  }

  /**
   * Add fallback extension based on document type or common image formats
   */
  private addFallbackExtension(name: string, document: DocumentItem): string {
    // If document type suggests a format, use it
    const type = document?.type?.toLowerCase();
    if (type) {
      if (type.includes('image') || type.includes('photo') || type.includes('picture')) {
        return `${name}.jpg`;
      }
      if (type.includes('pdf') || type.includes('document')) {
        return `${name}.pdf`;
      }
      if (type.includes('excel') || type.includes('spreadsheet')) {
        return `${name}.xlsx`;
      }
      if (type.includes('word')) {
        return `${name}.docx`;
      }
    }

    // Default to no extension - let the browser handle it
    return name;
  }

  /**
   * Generate filename for document inside ZIP
   */
  private generateZipFileName(
    document: DocumentItem | null,
    request: DownloadRequest,
    index: number,
    isZipFile: boolean = false
  ): string {
    if (isZipFile) {
      const entityName = request.entityName || 'documents';
      return request.referenceId
        ? `${request.referenceId}_${entityName}.zip`
        : `${entityName}.zip`;
    }

    if (!document) return `document_${index + 1}`;

    let name = document?.type || document?.fileName || `document_${index + 1}`;

    // Add file extension if not present
    if (!name.includes('.')) {
      const ext = this.getFileExtension(document?.path);
      if (ext) {
        name = `${name}.${ext}`;
      } else {
        // Use fallback extension logic
        name = this.addFallbackExtension(name, document);
      }
    }

    // Add index prefix to ensure uniqueness in ZIP
    const indexPrefix = String(index + 1).padStart(2, '0');
    return `${indexPrefix}_${this.sanitizeFileName(name)}`;
  }

  /**
   * Extract file extension from path with improved parsing
   */
  private getFileExtension(path?: string): string | null {
    if (!path) return null;

    try {
      // Remove query parameters and fragments
      const cleanPath = path.split('?')[0].split('#')[0];

      // Extract extension
      const match = cleanPath.match(/\.([a-zA-Z0-9]+)$/);
      const extension = match ? match[1].toLowerCase() : null;

      // Return the extension if found, even if not in common list
      // Only block potentially dangerous extensions
      const dangerousExtensions = ['exe', 'bat', 'cmd', 'scr', 'vbs', 'js', 'jar'];

      if (extension && dangerousExtensions.includes(extension)) {
        console.warn(`Blocked potentially dangerous extension: ${extension}`);
        return 'txt'; // Convert dangerous files to text
      }

      return extension || null;
    } catch (error) {
      console.warn('Failed to extract file extension:', error);
      return null;
    }
  }

  /**
   * Remove invalid characters from filename
   */
  private sanitizeFileName(filename: string): string {
    return filename.replace(/[<>:"/\\|?*]/g, '_');
  }

  /**
   * Generate unique download ID for tracking
   */
  private generateDownloadId(request: DownloadRequest): string {
    return request.referenceId || `download_${Date.now()}`;
  }

  /**
   * Set downloading state for a specific item with race condition protection
   */
  private setDownloadingState(downloadId: string, isDownloading: boolean): void {
    if (!downloadId) return;

    try {
      const currentSet = new Set(this.downloadingItems.value);

      if (isDownloading) {
        // Prevent duplicate downloads
        if (currentSet.has(downloadId)) {
          console.warn(`Download already in progress for: ${downloadId}`);
          return;
        }
        currentSet.add(downloadId);
      } else {
        currentSet.delete(downloadId);
      }

      this.downloadingItems.next(currentSet);
    } catch (error) {
      console.error('Failed to update download state:', error);
    }
  }

  /**
   * Check if a specific item is currently downloading
   */
  isDownloading(downloadId: string): Observable<boolean> {
    return new Observable(observer => {
      const subscription = this.downloadingItems.subscribe(downloadingSet => {
        observer.next(downloadingSet.has(downloadId));
      });
      return () => subscription.unsubscribe();
    });
  }

  /**
   * Check if a specific item is currently downloading (synchronous)
   */
  isDownloadingSync(downloadId: string): boolean {
    return this.downloadingItems.value.has(downloadId);
  }

  /**
   * Get download button text based on document count and state
   */
  getDownloadButtonText(documentCount: number, downloadId: string): string {
    if (this.isDownloadingSync(downloadId)) {
      return 'Downloading...';
    }

    if (documentCount === 0) {
      return 'No Documents';
    } else if (documentCount === 1) {
      return '1 Document';
    } else {
      return `${documentCount} Documents`;
    }
  }

  /**
   * Get download tooltip text
   */
  getDownloadTooltip(documentCount: number, downloadId: string): string {
    if (this.isDownloadingSync(downloadId)) {
      return 'Downloading documents...';
    }

    if (documentCount === 0) {
      return 'No documents available';
    } else if (documentCount === 1) {
      return 'Download document';
    } else {
      return `Download all ${documentCount} documents as ZIP`;
    }
  }
}
