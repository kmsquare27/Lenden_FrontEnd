import { Component, Input, Output, EventEmitter } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-complaint-details-modal',
  templateUrl: './complaint-details-modal.component.html',
  styleUrls: ['./complaint-details-modal.component.scss']
})
export class ComplaintDetailsModalComponent {
  @Input() visible: boolean = false;
  @Input() selectedComplain: any = null;
  @Output() visibleChange = new EventEmitter<boolean>();

  closeModal(): void {
    this.visible = false;
    this.visibleChange.emit(false);
  }

  getStatusClasses(status: number): string {
    const statusMap: { [key: number]: string } = {
      0: 'bg-blue-100 text-blue-800',      // Initiated
      1: 'bg-yellow-100 text-yellow-800',  // In Progress
      2: 'bg-green-100 text-green-800',    // Resolved
      3: 'bg-gray-100 text-gray-800'       // Closed
    };
    return statusMap[status] || 'bg-gray-100 text-gray-800';
  }

  formatDateTime(dateStr: string): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  isImageFile(filename: string): boolean {
    if (!filename) return false;
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
    const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    return imageExtensions.includes(extension);
  }

  getDocumentUrl(complain: any): string {
    if (complain.uploadedDocumentList) {
      return environment.imageBaseUrl + complain.uploadedDocumentList;
    }
    return '';
  }

  downloadUploadedDocument(complain: any): void {
    if (complain.uploadedDocumentList) {
      const documentUrl = environment.imageBaseUrl + complain.uploadedDocumentList;
      const link = document.createElement('a');
      link.href = documentUrl;
      link.download = complain.uploadedDocumentList.split('/').pop() || 'document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
}
