import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-request-download-button',
  templateUrl: './request-download-button.component.html',
  styleUrls: ['./request-download-button.component.scss'],
  standalone: false,
})
export class RequestDownloadButtonComponent {
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;
  @Input() label: string = 'Request Download';
  @Output() downloadRequest = new EventEmitter<void>();

  onDownloadRequest(): void {
    if (!this.disabled && !this.loading) {
      this.downloadRequest.emit();
    }
  }
}
