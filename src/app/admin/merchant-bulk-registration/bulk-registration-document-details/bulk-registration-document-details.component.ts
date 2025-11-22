import { Component } from '@angular/core';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-bulk-registration-document-details',
    templateUrl: './bulk-registration-document-details.component.html',
    styleUrls: ['./bulk-registration-document-details.component.scss'],
    standalone: false
})
export class BulkRegistrationDocumentDetailsComponent {

  documents: any;

  constructor(
    public dialogRef: DynamicDialogRef,
    public dialogConfig: DynamicDialogConfig,
  ) { }

  ngOnInit() {
    this.documents = this.dialogConfig.data.documentResponses;
  }

}
