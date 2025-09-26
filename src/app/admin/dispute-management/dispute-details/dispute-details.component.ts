import { Component, HostListener, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DisputeService } from '../dispute.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { environment } from 'src/environments/environment';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';
import { Router } from '@angular/router';

@Component({
    selector: 'app-dispute-details',
    templateUrl: './dispute-details.component.html',
    styleUrls: ['./dispute-details.component.scss'],
    standalone: false
})
export class DisputeDetailsComponent implements OnInit {
  dispute: any;
  imageUrl: string | null = null;
  showTakeAction = false;
  userRoleId: number = 0;
  selectedAction = 'Resolved';
  remarks = '';
  showForm: boolean = true;
  userTypeList = USER_TYPE_LIST;
  showPreviewModal = false;

  constructor(
    private route: ActivatedRoute,
    private complainService: DisputeService,
    private alertService: AlertService,
    private router: Router
  ) {}

  ngOnInit() {
    this.dispute = history.state.disputeData;
    console.log('Dispute Data:', this.dispute);
    if (this.dispute.uploadedDocumentList) {
      this.imageUrl =
        environment.imageBaseUrl + this.dispute.uploadedDocumentList;
    }
    this.checkTakeActionVisibility();
  }

  private checkTakeActionVisibility() {
    this.complainService.fetchAccount().subscribe({
      next: (response) => {
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          const hasCustomerCareRole = response.data.roleList?.some(
            (role) => role.roleName?.toLowerCase() === 'cutomer-care'
          );

          this.showTakeAction =
            this.dispute?.complainStatus === 1 && !hasCustomerCareRole;
        }
      },
      error: (error) => {
        console.error('Error fetching account:', error);
      },
    });
  }
  getStatusClass(status: number): string {
    switch (status) {
      case 0:
        return 'bg-yellow-100 text-yellow-800';
      case 1:
        return 'bg-blue-100 text-blue-800';
      case 2:
        return 'bg-green-100 text-green-800';
      case 3:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusText(status: number): string {
    switch (status) {
      case 0:
        return 'Initiated';
      case 1:
        return 'Pending';
      case 2:
        return 'Resolved';
      case 3:
        return 'Rejected';
      default:
        return 'Unknown';
    }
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
  onKeydownHandler(event: KeyboardEvent) {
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
    this.complainService.fetchAccount().subscribe({
      next: (accountResponse) => {
        const userData = accountResponse.data;
        const payload = {
          complainRefNo: this.dispute.complainRefNo,

          complainStatus: status,
          complainRemarks: this.remarks,
        };

        this.complainService.updateComplaint(payload).subscribe({
          next: (response) => {
            this.alertService.showCommonAlertMessage(
              response.responseMessage,
              response.responseCode
            );
            this.router.navigate(['/admin/complain/list']);
          },
          error: (error: any) => {
            this.alertService.showCommonAlertMessage(
              error.error?.responseMessage || 'Failed to submit complaint'
            );
            console.error('Error submitting complaint:', error);
          },
        });
      },
      error: (error: any) => {
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage || 'Failed to submit complaint'
        );
        console.error('Error submitting complaint:', error);
      },
    });
  }

  toggleForm() {
    this.showForm = !this.showForm;
  }
  submitAction() {
    const payload = {
      complainRefNo: this.dispute.complainRefNo,
      complainStatus: 2,
      complainRemarks: this.remarks,
    };

    this.complainService.updateComplaint(payload).subscribe({
      next: (response) => {
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            response.responseMessage,
            response.responseCode
          );
          this.showForm = false;
          this.router.navigate(['/admin/complain/list']);
        }
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage || 'Failed to submit action'
        );
      },
    });
  }

  getUserTypeLabel(userType: number): string {
    const userTypeObj = this.userTypeList.find(
      (type) => type.value === String(userType)
    );
    return userTypeObj ? userTypeObj.label : 'Unknown';
  }
}
