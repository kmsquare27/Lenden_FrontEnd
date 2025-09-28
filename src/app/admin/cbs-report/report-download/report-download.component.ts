import { Component, OnInit } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CbsReportService } from '../cbs-report.service';
import { FileItem, ReportData, ApiResponse, FileInfoDto } from './report-download.interface';
import { CommonService } from 'src/app/shared/services/common.service';
import { QueryModel } from 'src/app/shared/common/query.model';

type ViewMode = 'cards' | 'list' | 'table';

@Component({
  selector: 'app-report-download',
  templateUrl: './report-download.component.html',
  styleUrls: ['./report-download.component.scss']
})
export class ReportDownloadComponent implements OnInit {

  currentPath: string[] = [];
  currentItems: FileItem[] = [];

  // View mode properties
  currentViewMode: ViewMode = 'cards';

  viewModeOptions = [
    { label: 'Cards', value: 'cards', icon: 'pi pi-th-large' },
    { label: 'List', value: 'list', icon: 'pi pi-list' },
    { label: 'Table', value: 'table', icon: 'pi pi-table' }
  ];

  // Search and filter
  searchTerm: string = '';

  // Pagination properties
  currentPage: number = 1;
  pageSize: number = 10;
  totalItems: number = 0;
  totalPages: number = 0;

  query: QueryModel = new QueryModel(0, 10);

  // Loading state
  loading: boolean = false;

  // Reference to Math for template use
  Math = Math;

  get folders(): FileItem[] {
    return this.filteredItems.filter(item => item.type === 'folder');
  }

  get files(): FileItem[] {
    return this.filteredItems.filter(item => item.type === 'file');
  }


  constructor(
    private cbsReportService: CbsReportService,
    private commonService: CommonService
  ) {}

  ngOnInit() {
    this.loadReports();
  }

  private reportsList: ReportData[] = [];

  loadReports() {
    this.loading = true;

    this.cbsReportService.getReportList(this.query)
    .subscribe({
      next: (response: ApiResponse) => {
        if (response.responseCode === 'S100000') {
          this.reportsList = response.data.data;
          this.currentPage = response.data.currentPage;
          this.pageSize = response.data.pageSize;
          this.totalItems = response.data.totalItems;
          this.totalPages = response.data.totalPages;

          this.buildFileStructure();
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading reports:', error);
        this.loading = false;
      }
    });
  }

  // Pagination methods
  onPaginatorPageChange(event: any) {
    this.currentPage = event.page + 1; // PrimeNG paginator is 0-based
    this.pageSize = event.rows;
    this.query.pageNumber = this.currentPage - 1;
    this.query.pageSize = this.pageSize;
    this.loadReports();
  }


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
        this.buildFileStructure();
      } else {
        this.buildFileStructure();
        let current = this.currentItems;
        for (const pathSegment of this.currentPath) {
          const folder = current.find((item: FileItem) => item.name === pathSegment && item.type === 'folder');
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
      this.cbsReportService.downloadReportFile(item.downloadUrl, item.name).subscribe({
        next: (response) => {
          this.commonService.downloadFromResponse(response, item.name);
          item.actualFileName = item.name;
          item.actualExtension = item.extension;
        },
        error: (error) => {
          console.error('Download error:', error);
        }
      });
    } else {
      console.warn('No download URL available for file:', item.name);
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

  isTextTruncated(text: string, maxLength: number = 24): boolean {
    return text.length > maxLength;
  }

  // Helper methods for display
  formatRequestDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleString();
    } catch {
      return dateString;
    }
  }

  getFileTypeSeverity(extension: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
    switch (extension?.toUpperCase()) {
      case 'PDF': return 'danger';
      case 'DOC': case 'DOCX': return 'info';
      case 'XLS': case 'XLSX': case 'CSV': return 'success';
      case 'JPG': case 'PNG': return 'warn';
      case 'TXT': return 'secondary';
      default: return 'contrast';
    }
  }

  // refreshReports() {
  //   this.currentPage = 1;
  //   this.currentPath = [];
  //   this.loadReports();
  // }

  // View mode methods
  changeViewMode(mode: ViewMode) {
    this.currentViewMode = mode;
  }

  // Search and filter methods
  get filteredItems(): FileItem[] {
    let items = [...this.currentItems];

    if (this.searchTerm.trim()) {
      items = items.filter(item =>
        item.name.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }


    return items;
  }

  private buildFileStructure() {
    const reportGroups = this.groupReportsByName();

    this.currentItems = Object.keys(reportGroups).map(reportName => ({
      name: reportName,
      type: 'folder' as const,
      fileCount: this.getTotalFilesInGroup(reportGroups[reportName]),
      icon: 'pi pi-folder',
      items: this.buildReportItems(reportGroups[reportName])
    }));
  }

  private groupReportsByName(): { [key: string]: ReportData[] } {
    return this.reportsList.reduce((groups, report) => {
      if (!groups[report.reportName]) {
        groups[report.reportName] = [];
      }
      groups[report.reportName].push(report);
      return groups;
    }, {} as { [key: string]: ReportData[] });
  }

  private getTotalFilesInGroup(reports: ReportData[]): number {
    return reports.reduce((total, report) => total + report.fileInfoDtoList.length, 0);
  }

  private buildReportItems(reports: ReportData[]): FileItem[] {
    const items: FileItem[] = [];

    reports.forEach(report => {
      const requestFolder: FileItem = {
        id: report.requestId,
        name: `Request ${new Date(report.requestDate).toLocaleString()}`,
        type: 'folder',
        fileCount: report.fileInfoDtoList.length,
        icon: 'pi pi-folder',
        items: report.fileInfoDtoList.map(fileInfo => this.createFileItem(fileInfo, report))
      };
      items.push(requestFolder);
    });

    return items;
  }

  private createFileItem(fileInfo: FileInfoDto, report: ReportData): FileItem {
    return {
      id: `${report.requestId}_${fileInfo.fileName}`,
      name: fileInfo.fileName,
      type: 'file',
      extension: fileInfo.fileExtension.toUpperCase(),
      size: this.formatFileSize(fileInfo.fileSize),
      downloadUrl: fileInfo.downloadPath,
      icon: this.getFileIcon(fileInfo.fileExtension),
      reportData: report,
      fileInfo: fileInfo
    };
  }

  private getFileIcon(extension: string): string {
    switch (extension.toLowerCase()) {
      case 'pdf': return 'pi pi-file-pdf';
      case 'csv': return 'pi pi-file-excel';
      case 'xlsx':
      case 'xls': return 'pi pi-file-excel';
      case 'doc':
      case 'docx': return 'pi pi-file-word';
      case 'jpg':
      case 'jpeg':
      case 'png': return 'pi pi-image';
      case 'txt': return 'pi pi-file';
      default: return 'pi pi-file';
    }
  }

  private formatFileSize(bytes: number): string {
    return this.commonService.formatFileSize(bytes);
  }



}
