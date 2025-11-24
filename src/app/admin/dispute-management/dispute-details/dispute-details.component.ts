import { Location } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { environment } from 'src/environments/environment';

import { DisputeService } from '../dispute.service';

@Component({
  selector: 'app-dispute-details',
  templateUrl: './dispute-details.component.html',
  styleUrls: ['./dispute-details.component.scss'],
  standalone: false,
})
export class DisputeDetailsComponent implements OnInit, OnDestroy {
  dispute: any;
  imageUrl: string | null = null;
  showTakeAction = false;
  userRoleId: number = 0;
  selectedAction = 'Resolved';
  remarks = '';
  showForm: boolean = true;
  userTypeList = USER_TYPE_LIST;
  showPreviewModal = false;

  // Status badge config for dispute status
  statusConfig = {
    map: {
      0: { label: 'Initiated', severity: 'info' as const },
      1: { label: 'Pending', severity: 'warn' as const },
      2: { label: 'Resolved', severity: 'success' as const },
      3: { label: 'Rejected', severity: 'danger' as const },
    },
  };

  private $unsubscribe = new Subject<void>();

  constructor(
    private complainService: DisputeService,
    private alertService: AlertService,
    private router: Router,
    private location: Location
  ) {}

  ngOnInit(): void {
    this.dispute = history.state.disputeData;
    if (this.dispute?.uploadedDocumentList) {
      this.imageUrl = environment.imageBaseUrl + this.dispute.uploadedDocumentList;
    }
    this.checkTakeActionVisibility();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private checkTakeActionVisibility(): void {
    this.complainService
      .fetchAccount()
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (response) => {
          if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            const hasCustomerCareRole = response.data.roleList?.some(
              (role) => role.roleName?.toLowerCase() === 'cutomer-care'
            );

            this.showTakeAction = this.dispute?.complainStatus === 1 && !hasCustomerCareRole;
          }
        },
        error: (_error) => {
          console.error('Error fetching account:', _error);
        },
      });
  }

  getElapsedTimeDisplay(createdDate: string): string {
    if (!createdDate) return '';
    const created = new Date(createdDate);
    const now = new Date();
    const diff = now.getTime() - created.getTime();

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    return `${days}d ${hours}h`;
  }

  formatActionDate(dateString: string): string {
    // Convert "dd-MM-yyyy HH:mm:ss" to localized format
    const [datePart, timePart] = dateString.split(' ');
    const [day, month, year] = datePart.split('-');
    const [hours, minutes, seconds] = timePart.split(':');

    const date = new Date(
      parseInt(year),
      parseInt(month) - 1, // Months are 0-based
      parseInt(day),
      parseInt(hours),
      parseInt(minutes),
      parseInt(seconds)
    );

    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatDate(date: string | null | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  openPreview(): void {
    this.showPreviewModal = true;
    document.body.style.overflow = 'hidden';
  }

  closePreview(): void {
    this.showPreviewModal = false;
    document.body.style.overflow = 'auto';
  }

  @HostListener('document:keydown.escape', ['$event'])
  onKeydownHandler(_event: KeyboardEvent): void {
    if (this.showPreviewModal) {
      this.closePreview();
    }
  }

  onAssign(): void {
    this.prepareAndSubmitPayload(1);
  }

  onResolve(): void {
    this.prepareAndSubmitPayload(2);
  }

  private prepareAndSubmitPayload(status: number): void {
    this.complainService
      .fetchAccount()
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (_accountResponse) => {
          const payload = {
            complainRefNo: this.dispute.complainRefNo,
            complainStatus: status,
            complainRemarks: this.remarks,
          };

          this.complainService
            .updateComplaint(payload)
            .pipe(takeUntil(this.$unsubscribe))
            .subscribe({
              next: (response) => {
                this.alertService.showCommonAlertMessage(response.responseMessage, response.responseCode);
                this.router.navigate(['/admin/complain/list']);
              },
              error: (error: any) => {
                this.alertService.showCommonAlertMessage(error.error?.responseMessage || 'Failed to submit complaint');
              },
            });
        },
        error: (error: any) => {
          this.alertService.showCommonAlertMessage(error.error?.responseMessage || 'Failed to submit complaint');
        },
      });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
  }

  submitAction(): void {
    const payload = {
      complainRefNo: this.dispute.complainRefNo,
      complainStatus: 2,
      complainRemarks: this.remarks,
    };

    this.complainService
      .updateComplaint(payload)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (response) => {
          if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(response.responseMessage, response.responseCode);
            this.showForm = false;
            this.router.navigate(['/admin/complain/list']);
          }
        },
        error: (error) => {
          this.alertService.showCommonAlertMessage(error.error?.responseMessage || 'Failed to submit action');
        },
      });
  }

  getUserTypeLabel(userType: number): string {
    const userTypeObj = this.userTypeList.find((type) => type.value === String(userType));
    return userTypeObj ? userTypeObj.label : 'Unknown';
  }

  goBack(): void {
    this.location.back();
  }
}
