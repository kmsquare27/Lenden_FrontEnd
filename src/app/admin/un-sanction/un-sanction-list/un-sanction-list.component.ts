import { HttpResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  IUNSanctionedUser,
  IUNSanctionedUserFilter,
} from '../un-sanction.model';
import { UnSanctionService } from '../un-sanction.service';

@Component({
  selector: 'app-un-sanction-list',
  templateUrl: './un-sanction-list.component.html',
  styleUrls: ['./un-sanction-list.component.scss'],
})
export class UnSanctionListComponent implements OnInit, OnDestroy {
  unSanctions: IUNSanctionedUser[] | any[] = [];
  queryModel: IUNSanctionedUserFilter = new IUNSanctionedUserFilter(0, 10);

  totalSize = 0;
  isLoading = false;

  unsubscribe$ = new Subject<void>();

  displaySanctionResponseDialog = false;
  selectedSanctionResponse: any = null;
  selectedSanctionResponseRaw: string | null = null;
  isRawView: boolean = false;

  nidError: string = '';
  phoneError: string = '';

  displayBulkUploadDialog = false;
  selectedFile: File | null = null;
  isUploading = false;

  displayBulkUploadResultDialog = false;
  bulkUploadResults: any = null;

  sanctionStateFilterOptions = [
    { label: 'FLAG_RAISED', value: 1 },
    { label: 'NOT_SANCTIONED', value: 2 },
    { label: 'SANCTIONED', value: 3 },
  ];

  constructor(
    protected commonService: CommonService,
    protected unSanctionService: UnSanctionService,
    private alertService: AlertService
  ) { }

  ngOnInit(): void {
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  protected onNidChange(value: string) {
    const trimmedValue = value?.trim() || '';
    this.queryModel.nid = trimmedValue;

    if (!trimmedValue) {
      this.nidError = '';
      return;
    }

    // Check if contains only numbers
    if (!/^[0-9]+$/.test(trimmedValue)) {
      this.nidError = 'NID must contain only numbers';
      return;
    }

    // Check if length is valid (10, 13, or 17 digits)
    if (![10, 13, 17].includes(trimmedValue.length)) {
      this.nidError = 'NID must be 10, 13, or 17 digits';
      return;
    }

    this.nidError = '';
  }

  protected onPhoneChange(value: string) {
    const trimmedValue = value?.trim() || '';
    this.queryModel.phoneNumber = trimmedValue;

    if (!trimmedValue) {
      this.phoneError = '';
      return;
    }

    // Check if it's exactly 11 digits
    if (!/^[0-9]{11}$/.test(trimmedValue)) {
      this.phoneError = 'Mobile number must be 11 digits';
      return;
    }

    this.phoneError = '';
  }

  protected hasValidationErrors(): boolean {
    return !!(this.nidError || this.phoneError) || !this.hasFilterInput();
  }

  protected hasFilterInput(): boolean {
    return !!(
      this.queryModel.nid?.trim() ||
      this.queryModel.phoneNumber?.trim() ||
      (this.queryModel.status !== null && this.queryModel.status !== undefined) ||
      (this.queryModel.sanctionState !== null &&
        this.queryModel.sanctionState !== undefined)
    );
  }

  protected getList() {
    this.isLoading = true;
    this.unSanctionService
      .query(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.unSanctions = [...(res.data.data || [])].map(
            (item: IUNSanctionedUser) => ({
              ...item,
              sanctionScreeningResponseRaw: item.sanctionScreeningResponse,
              sanctionScreeningResponse:
                this.parseSanctionScreeningResponse(
                  item.sanctionScreeningResponse
                ),
            })
          );
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage(err);
        },
      });
  }

  protected loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (!this.hasValidationErrors()) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IUNSanctionedUserFilter(0, 10);
    this.nidError = '';
    this.phoneError = '';
    this.getList();
    op.hide();
  }

  protected viewSanctionResponse(unSanction: IUNSanctionedUser) {
    if (!unSanction.sanctionScreeningResponse) return;

    this.selectedSanctionResponse = this.parseSanctionScreeningResponse(
      unSanction.sanctionScreeningResponse
    );
    this.selectedSanctionResponseRaw =
      typeof unSanction.sanctionScreeningResponse === 'string'
        ? unSanction.sanctionScreeningResponse
        : JSON.stringify(unSanction.sanctionScreeningResponse, null, 2);
    this.isRawView = false;
    this.displaySanctionResponseDialog = true;
  }

  protected closeSanctionResponseDialog() {
    this.displaySanctionResponseDialog = false;
    this.selectedSanctionResponse = null;
    this.selectedSanctionResponseRaw = null;
    this.isRawView = false;
  }

  protected toggleView() {
    this.isRawView = !this.isRawView;
  }

  protected getSanctionData(): any[] {
    if (!this.selectedSanctionResponse) {
      return [];
    }
    if (Array.isArray(this.selectedSanctionResponse)) {
      return this.selectedSanctionResponse;
    }
    if (this.selectedSanctionResponse.data) {
      return this.selectedSanctionResponse.data;
    }
    return [];
  }

  private parseSanctionScreeningResponse(
    response: any
  ): any | null | undefined {
    if (!response) {
      return response;
    }

    if (typeof response === 'string') {
      const trimmed = response.trim();
      if (!trimmed) {
        return null;
      }

      try {
        return JSON.parse(trimmed);
      } catch (error) {
        try {
          return JSON.parse(trimmed.replace(/\\u0000/g, ''));
        } catch (innerError) {
          return response;
        }
      }
    }

    return response;
  }

  protected downloadBulkUpdateTemplate() {
    this.unSanctionService
      .downloadBulkUpdateTemplate()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response: HttpResponse<Blob>) => {
          this.commonService.downloadFromResponse(
            response,
            'bulk_un_sanction_upload_template.xlsx',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          );
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
        },
      });
  }

  protected openBulkUploadDialog() {
    this.selectedFile = null;
    this.displayBulkUploadDialog = true;
  }

  protected onFileSelect(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
      ];
      if (!allowedTypes.includes(file.type)) {
        this.alertService.showErrorMessage(
          'Please select a valid Excel file (.xlsx or .xls)'
        );
        return;
      }
      this.selectedFile = file;
    }
  }

  protected uploadBulkUpdate() {
    if (!this.selectedFile) {
      this.alertService.showErrorMessage('Please select a file to upload');
      return;
    }

    this.isUploading = true;
    this.unSanctionService
      .uploadBulkUpdate(this.selectedFile, false)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response: any) => {
          this.isUploading = false;
          this.displayBulkUploadDialog = false;
          this.selectedFile = null;

          // Check if responseCode starts with 'S'
          if (response?.responseCode?.startsWith('S')) {
            // Show success message
            this.alertService.showSuccessMessage(
              response.responseMessage || 'Bulk upload completed successfully'
            );

            // Show detailed results if available
            if (response.data) {
              this.bulkUploadResults = response.data;
              this.displayBulkUploadResultDialog = true;
            }

            // Refresh the list - reset to first page
            this.queryModel.pageNumber = 0;
            this.getList();
          } else {
            // Show error message if responseCode doesn't start with 'S'
            this.alertService.showErrorMessage(
              response.responseMessage || 'Bulk upload failed'
            );
          }
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
          this.isUploading = false;
        },
      });
  }

  protected closeBulkUploadDialog() {
    this.displayBulkUploadDialog = false;
    this.selectedFile = null;
  }

  protected closeBulkUploadResultDialog() {
    this.displayBulkUploadResultDialog = false;
    this.bulkUploadResults = null;
  }

  canEdit(unSanction: IUNSanctionedUser | null | undefined): boolean {
    if (!unSanction) {
      return false;
    }
    const sanctionState = Number(unSanction.sanctionState);
    return [1, 2, 3].includes(sanctionState);
  }

  getSanctionStatusLabel(sanctionState: number | null | undefined): string {
    switch (Number(sanctionState)) {
      case 1:
        return 'FLAG_RAISED';
      case 2:
        return 'Not Sanctioned';
      case 3:
        return 'Sanctioned';
      default:
        return '-';
    }
  }

  getStatusBadgeClass(unSanction: IUNSanctionedUser): string {
    const sanctionState = Number(unSanction?.sanctionState);
    if (sanctionState === 3) {
      return 'status-badge status-sanctioned';
    }
    if (sanctionState === 2) {
      return 'status-badge status-revoked';
    }
    if (sanctionState === 1) {
      return 'status-badge status-pending';
    }
    return 'status-badge status-revoked';
  }
}
