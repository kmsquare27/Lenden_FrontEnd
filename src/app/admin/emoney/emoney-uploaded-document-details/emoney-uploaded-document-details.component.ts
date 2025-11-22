import { Component } from '@angular/core';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { EmoneyService } from '../emoney.service';
import { ConfirmationService } from 'primeng/api';

@Component({
    selector: 'app-emoney-uploaded-document-details',
    templateUrl: './emoney-uploaded-document-details.component.html',
    styleUrls: ['./emoney-uploaded-document-details.component.scss'],
    standalone: false
})
export class EmoneyUploadedDocumentDetailsComponent {
  documents: any;

  constructor(
    public dialogRef: DynamicDialogRef,
    public dialogConfig: DynamicDialogConfig,
    public emoneyService: EmoneyService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit() {
    this.documents = this.dialogConfig.data.uploadedDocumentList;
  }

  isImage(document: any): boolean {
    let ext = '';
    for (let i = document.length - 1; i >= 0; i--) {
      if (document[i] == '.') break;
      ext += document[i];
    }
    ext = ext.split('').reverse().join('');

    if (ext === 'jpeg' || ext === 'png' || ext === 'svg' || ext === 'jpg')
      return true;
    else return false;
  }

  downloadFile(document: any): void {
    if (document.path) {
      window.open(document.path, '_blank');
    }
  }
}
