import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-download-confirmation-modal',
  templateUrl: './download-confirmation-modal.component.html',
  styleUrls: ['./download-confirmation-modal.component.scss'],
  standalone: false,
})
export class DownloadConfirmationModalComponent {
  @Input() visible: boolean = false;
  @Input() dateRangeText: string = '';
  @Input() loading: boolean = false;

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() confirm = new EventEmitter<void>();
  @Output() canceled = new EventEmitter<void>();

  onConfirm(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.visible = false;
    this.visibleChange.emit(this.visible);
    this.canceled.emit();
  }

  onHide(): void {
    this.visible = false;
    this.visibleChange.emit(this.visible);
  }
}
