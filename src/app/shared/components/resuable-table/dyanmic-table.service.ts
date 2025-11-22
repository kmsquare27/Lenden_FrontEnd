import { Injectable } from '@angular/core';
import { TableFilter, TableColumn } from './table-config.interface';
import { TableLazyLoadEvent } from 'primeng/table';

@Injectable({
  providedIn: 'root',
})
export class DyanmicTableService {
  private copyingFields = new Set<string>();

  constructor() {}

  /**
   * Convert LazyLoadEvent to TableFilter for API calls
   */
  getPaginationQuery(
    event: TableLazyLoadEvent,
    existingFilter: TableFilter = {}
  ): TableFilter {
    return {
      ...existingFilter,
      pageNumber: Math.floor((event.first || 0) / (event.rows || 10)),
      pageSize: event.rows || 10,
      // sortField: event.sortField || undefined,
      sortOrder: event.sortOrder || undefined,
    };
  }

  /**
   * Format date for API consumption
   */
  formatDateForApi(date: Date | string | null): string {
    if (!date) return '';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toISOString().split('T')[0];
  }

  /**
   * Prepare filter object for API call
   */
  prepareFilterForApi(filter: TableFilter): TableFilter {
    const preparedFilter = { ...filter };

    // Format dates
    if (preparedFilter.fromDate) {
      preparedFilter.fromDate = this.formatDateForApi(preparedFilter.fromDate);
    }
    if (preparedFilter.toDate) {
      preparedFilter.toDate = this.formatDateForApi(preparedFilter.toDate);
    }

    // Remove empty string values
    Object.keys(preparedFilter).forEach((key) => {
      if (
        preparedFilter[key] === '' ||
        preparedFilter[key] === null ||
        preparedFilter[key] === undefined
      ) {
        delete preparedFilter[key];
      }
    });

    return preparedFilter;
  }

  /**
   * Export table data to CSV
   */
  exportToCSV(data: any[], filename: string, columns: TableColumn[]): void {
    const csvContent = this.convertToCSV(data, columns);
    this.downloadCSV(csvContent, filename);
  }

  /**
   * Copy text to clipboard
   */
  async copyToClipboard(text: string): Promise<boolean> {
    this.copyingFields.add(text);

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        this.resetCopyState(text);
        return true;
      } else {
        // Fallback for non-secure contexts
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const result = document.execCommand('copy');
        textArea.remove();

        if (result) {
          this.resetCopyState(text);
          return true;
        }
      }
    } catch (error) {
      console.error('Copy failed:', error);
    }

    this.copyingFields.delete(text);
    return false;
  }

  /**
   * Get copy button icon based on copying state
   */
  getCopyButtonIcon(fieldValue: string): string {
    return this.copyingFields.has(fieldValue) ? 'pi pi-check' : 'pi pi-copy';
  }

  /**
   * Get copy button tooltip based on copying state
   */
  getCopyButtonTooltip(fieldValue: string): string {
    return this.copyingFields.has(fieldValue) ? 'Copied!' : 'Copy to clipboard';
  }

  /**
   * Check if field is currently being copied
   */
  isCopying(fieldValue: string): boolean {
    return this.copyingFields.has(fieldValue);
  }

  /**
   * Get field value from object using dot notation
   */
  getFieldValue(obj: any, field: string): any {
    return field.split('.').reduce((o, key) => o?.[key], obj);
  }

  /**
   * Truncate text and add ellipsis if longer than specified length
   */
  truncateText(text: string, length: number): string {
    if (!text || text.length <= length) return text;
    return text.substring(0, length) + '...';
  }

  /**
   * Get file extension from path
   */
  getFileExtension(path?: string): string | null {
    if (!path) return null;
    const match = path.match(/\.([a-zA-Z0-9]+)(\?|$)/);
    return match ? match[1].toLowerCase() : null;
  }

  /**
   * Download document from URL
   */
  downloadDocument(doc: any, req?: any): void {
    if (!doc?.path) return;

    const filename = this.getSimpleFileName(doc, req);

    // Try to download via blob first
    fetch(doc.path)
      .then((response) => response.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        window.URL.revokeObjectURL(url);
      })
      .catch(() => {
        // Fallback to direct download
        const link = document.createElement('a');
        link.href = doc.path;
        link.download = filename;
        link.target = '_blank';
        link.click();
      });
  }

  /**
   * Reset copy state after a delay
   */
  private resetCopyState(text: string): void {
    setTimeout(() => {
      this.copyingFields.delete(text);
    }, 2000);
  }

  /**
   * Get simple filename for download
   */
  private getSimpleFileName(doc: any, req?: any): string {
    const extension = this.getFileExtension(doc.path);
    const baseName = doc.name || doc.type || 'document';
    const timestamp = new Date().getTime();
    return `${baseName}_${timestamp}${extension ? '.' + extension : ''}`;
  }

  private convertToCSV(data: any[], columns: TableColumn[]): string {
    const exportableColumns = columns.filter(
      (col) => col.type !== 'actions' && col.type !== 'custom'
    );

    const headers = exportableColumns.map((col) => col.header).join(',');
    const rows = data.map((row) =>
      exportableColumns
        .map((col) => {
          const value = this.getFieldValue(row, col.field);
          return this.escapeCSVField(value);
        })
        .join(',')
    );

    return [headers, ...rows].join('\n');
  }

  private escapeCSVField(field: any): string {
    if (field === null || field === undefined) {
      return '';
    }

    const stringField = String(field);
    if (
      stringField.includes(',') ||
      stringField.includes('"') ||
      stringField.includes('\n')
    ) {
      return `"${stringField.replace(/"/g, '""')}"`;
    }

    return stringField;
  }

  private downloadCSV(csvContent: string, filename: string): void {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');

    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  }
}
