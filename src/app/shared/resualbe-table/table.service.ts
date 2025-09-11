import { Injectable } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { TableFilter } from './table-config.interface';

@Injectable({
  providedIn: 'root',
})
export class TableService {
  constructor() {}

  getPaginationQuery(
    event: LazyLoadEvent,
    existingFilter: TableFilter = {}
  ): TableFilter {
    return {
      ...existingFilter,
      pageNumber: Math.floor((event.first || 0) / (event.rows || 10)),
      pageSize: event.rows || 10,
      sortField: event.sortField || undefined,
      sortOrder: event.sortOrder || undefined,
    };
  }

  formatDateForApi(date: Date | string | null): string {
    if (!date) return '';

    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toISOString().split('T')[0];
  }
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
  exportToCSV(data: any[], filename: string, columns: any[]): void {
    const csvContent = this.convertToCSV(data, columns);
    this.downloadCSV(csvContent, filename);
  }

  private convertToCSV(data: any[], columns: any[]): string {
    const headers = columns.map((col) => col.header).join(',');
    const rows = data.map((row) =>
      columns
        .map((col) => {
          const value = this.getFieldValue(row, col.field);
          return this.escapeCSVField(value);
        })
        .join(',')
    );

    return [headers, ...rows].join('\n');
  }

  private getFieldValue(obj: any, field: string): any {
    return field.split('.').reduce((o, key) => o?.[key], obj);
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
    }
  }
}
