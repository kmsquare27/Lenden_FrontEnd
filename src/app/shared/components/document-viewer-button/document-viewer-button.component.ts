import { Component, Input } from '@angular/core';

import { DocumentDownloadService, DocumentItem } from '../../services/document-download.service';

@Component({
  selector: 'app-document-viewer-button',
  templateUrl: './document-viewer-button.component.html',
  styleUrls: ['./document-viewer-button.component.scss'],
  standalone: false,
})
export class DocumentViewerButtonComponent {
  @Input() documents: DocumentItem[] = [];
  @Input() referenceId?: string;
  @Input() entityName: string = 'documents';
  @Input() title: string = 'Documents';
  @Input() showViewer: boolean = false;

  constructor(private documentDownloadService: DocumentDownloadService) {}

  // removed empty lifecycle hook to satisfy lint

  get documentCount(): number {
    return this.documents?.length || 0;
  }

  hasDocuments(): boolean {
    return this.documentCount > 0;
  }

  isDownloading(): boolean {
    const downloadId = this.referenceId || `download_${Date.now()}`;
    return this.documentDownloadService.isDownloadingSync(downloadId);
  }

  getButtonText(): string {
    if (this.isDownloading()) {
      return 'Downloading...';
    }
    const count = this.documentCount;
    if (count === 0) {
      return 'No Documents';
    } else if (count === 1) {
      return '1 Doc';
    } else {
      return `${count} Docs`;
    }
  }

  getTooltipText(): string {
    if (this.isDownloading()) {
      return 'Downloading documents...';
    }
    const count = this.documentCount;
    if (count === 0) {
      return 'No documents available';
    } else if (count === 1) {
      return 'View or download document';
    } else {
      return `View or download ${count} documents`;
    }
  }

  openViewer(): void {
    this.showViewer = true;
  }

  onViewerClose(): void {
    this.showViewer = false;
  }

  onViewerHide(): void {
    this.showViewer = false;
  }
}
