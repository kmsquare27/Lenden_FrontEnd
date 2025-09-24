import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import * as saveAs from 'file-saver';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';

interface FileItem {
  id?: string;
  name: string;
  type: 'file' | 'folder';
  extension?: string;
  size?: string;
  fileCount?: number;
  downloadUrl?: string;
  icon?: string;
  items?: FileItem[];
  actualFileName?: string;
  actualExtension?: string;
}

@Component({
  selector: 'app-report-download',
  templateUrl: './report-download.component.html',
  styleUrls: ['./report-download.component.scss']
})
export class ReportDownloadComponent implements OnInit {

  currentPath: string[] = [];
  currentItems: FileItem[] = [];

  constructor(
    private http: HttpClient,
    private configService: ApplicationConfigService
  ) {}

  ngOnInit() {
    this.currentItems = this.fileSystem;
  }

  private fileSystem: FileItem[] = [
    {
      name: 'Personal',
      type: 'folder',
      fileCount: 57,
      icon: 'pi pi-folder',
      items: [
        { id: 'doc1', name: 'Lorem ipsum dolor, sit amet consectetur adipisicing elit. Provident reiciendis facilis, dolorum ut itaque ipsum deserunt sapiente dolorem hic dolores numquam, mollitia corrupti, aut minima. Magnam laboriosam consectetur possimus unde.', type: 'file', icon: 'pi pi-file-pdf', downloadUrl: 'api/reports/documents/doc1' },
        { id: 'photo1', name: 'Photo1', type: 'file', icon: 'pi pi-image', downloadUrl: 'api/reports/photos/photo1' },
        { id: 'sheet1', name: 'Spreadsheet1', type: 'file', icon: 'pi pi-file-excel', downloadUrl: 'api/reports/spreadsheets/sheet1' }
      ]
    },
    {
      name: 'Photos',
      type: 'folder',
      fileCount: 907,
      icon: 'pi pi-folder',
      items: [
        { id: 'vacation1', name: 'Lorem ipsum dolor, sit amet consectetur adipisicing elit. Provident reiciendis facilis, dolorum ut itaque ipsum deserunt sapiente dolorem hic dolores numquam, mollitia corrupti, aut minima. Magnam laboriosam consectetur possimus unde.', type: 'file', icon: 'pi pi-image', downloadUrl: 'api/reports/photos/vacation1' },
        { id: 'family1', name: 'Family', type: 'file', icon: 'pi pi-image', downloadUrl: 'api/reports/photos/family1' }
      ]
    },
    {
      name: 'Work',
      type: 'folder',
      fileCount: 24,
      icon: 'pi pi-folder',
      items: [
        { id: 'report1', name: 'Report', type: 'file', icon: 'pi pi-file-word', downloadUrl: 'api/reports/documents/report1' },
        { id: 'ppt1', name: 'Presentation', type: 'file', icon: 'pi pi-file-powerpoint', downloadUrl: 'api/reports/presentations/ppt1' }
      ]
    },
    {
      id: 'bio1',
      name: 'Biometric portrait',
      type: 'file',
      icon: 'pi pi-image',
      downloadUrl: 'api/reports/files/bio1'
    },
    {
      id: 'contract1',
      name: 'Contract #123',
      type: 'file',
      icon: 'pi pi-file-pdf',
      downloadUrl: 'api/reports/files/contract1'
    },
    {
      id: 'crash1',
      name: 'Crash logs',
      type: 'file',
      icon: 'pi pi-file',
      downloadUrl: 'api/reports/files/crash1'
    },
    {
      id: 'dmca1',
      name: 'DMCA notice #42',
      type: 'file',
      icon: 'pi pi-file-word',
      downloadUrl: 'api/reports/files/dmca1'
    },
    {
      id: 'budget1',
      name: 'Estimated budget',
      type: 'file',
      icon: 'pi pi-file-excel',
      downloadUrl: 'api/reports/files/budget1'
    }
  ];

  onItemClick(item: FileItem) {
    if (item.type === 'folder') {
      this.currentPath.push(item.name);
      this.currentItems = item.items || [];
    } else {
      this.downloadFile(item);
    }
  }

  navigateUp() {
    if (this.currentPath.length > 0) {
      this.currentPath.pop();
      if (this.currentPath.length === 0) {
        this.currentItems = this.fileSystem;
      } else {
        // Navigate to the correct folder based on current path
        let current = this.fileSystem;
        for (const pathSegment of this.currentPath) {
          const folder = current.find(item => item.name === pathSegment && item.type === 'folder');
          if (folder && folder.items) {
            current = folder.items;
          }
        }
        this.currentItems = current;
      }
    }
  }

  downloadFile(item: FileItem) {
    if (item.downloadUrl) {
      const apiUrl = this.configService.getEndpointFor(item.downloadUrl);

      this.http.get(apiUrl, {
        observe: 'response',
        responseType: 'blob'
      }).subscribe({
        next: (response: HttpResponse<Blob>) => {
          if (response.body) {
            const fileInfo = this.extractFileInfo(response, item);
            item.actualFileName = fileInfo.fileName;
            item.actualExtension = fileInfo.extension;
            saveAs(response.body, fileInfo.fileName);
          }
        },
        error: () => {
          this.mockDownload(item);
        }
      });
    } else {
      this.mockDownload(item);
    }
  }

  private extractFileInfo(response: HttpResponse<Blob>, item: FileItem) {
    let fileName = item.name;
    let extension = 'FILE';

    const contentDisposition = response.headers.get('Content-Disposition');
    if (contentDisposition) {
      const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(contentDisposition);
      if (matches && matches[1]) {
        fileName = matches[1].replace(/['"]/g, '');
      }
    }

    const lastDotIndex = fileName.lastIndexOf('.');
    if (lastDotIndex > 0) {
      extension = fileName.substring(lastDotIndex + 1).toUpperCase();
    }

    return { fileName, extension };
  }

  private mockDownload(item: FileItem) {
    const fileName = item.name + '.txt';
    const content = 'Mock file content for ' + item.name;
    const blob = new Blob([content], { type: 'text/plain' });
    saveAs(blob, fileName);
  }

  getFileTypeSeverity(extension: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
    switch (extension?.toUpperCase()) {
      case 'PDF': return 'danger';
      case 'DOC': case 'DOCX': return 'info';
      case 'XLS': case 'XLSX': return 'success';
      case 'JPG': case 'PNG': return 'warn';
      case 'TXT': return 'secondary';
      default: return 'contrast';
    }
  }

  getDisplayExtension(item: FileItem): string {
    return item.actualExtension || item.extension || 'FILE';
  }

  getDisplayFileName(item: FileItem): string {
    return item.actualFileName || item.name;
  }

  getCurrentPathString(): string {
    return this.currentPath.length > 0 ? this.currentPath.join(' > ') : 'Root';
  }

  get folders(): FileItem[] {
    return this.currentItems.filter(item => item.type === 'folder');
  }

  get files(): FileItem[] {
    return this.currentItems.filter(item => item.type === 'file');
  }

  isTextTruncated(text: string, maxLength: number = 24): boolean {
    return text.length > maxLength;
  }
}
