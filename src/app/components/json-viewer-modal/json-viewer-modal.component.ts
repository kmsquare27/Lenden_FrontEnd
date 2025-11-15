import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-json-viewer-modal',
  templateUrl: './json-viewer-modal.component.html',
  styleUrls: ['./json-viewer-modal.component.scss'],
  standalone: false,
})
export class JsonViewerModalComponent implements OnInit {
  jsonData!: Record<string, any>;
  columnName: string = '';

  constructor(public dialogConfig: DynamicDialogConfig) {}

  ngOnInit(): void {
    if (this.dialogConfig.data) {
      const content = this.dialogConfig.data.content;
      this.columnName = this.dialogConfig.data.columnName || 'JSON Data';

      try {
        // Parse if it's a string, otherwise use as is
        this.jsonData = typeof content === 'string' ? JSON.parse(content) : content;
      } catch (e) {
        console.error('Error parsing JSON:', e);
        this.jsonData = { error: 'Invalid JSON data' };
      }
    }
  }
}
