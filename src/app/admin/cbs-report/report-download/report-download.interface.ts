
export interface FileInfoDto {
  fileName: string;
  fileSize: number;
  fileExtension: string;
  downloadPath: string;
}

export interface ReportData {
  reportName: string;
  reportCode: string;
  requestDate: string;
  requestId: string;
  fileInfoDtoList: FileInfoDto[];
}

export interface ApiResponse {
  responseCode: string;
  responseMessage: string;
  data: {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    data: ReportData[];
  };
}

export interface FileItem {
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
  reportData?: ReportData;
  fileInfo?: FileInfoDto;
}
