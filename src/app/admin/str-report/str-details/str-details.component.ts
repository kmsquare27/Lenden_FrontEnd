import { Component, HostListener, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { STRReportService } from '../str-report.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { environment } from 'src/environments/environment';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';

@Component({
  selector: 'app-str-details',
  templateUrl: './str-details.component.html',
  styleUrls: ['./str-details.component.scss'],
})
export class STRDetailsComponent implements OnInit {
  report: any;
  imageUrls: string[] = [];
  currentImageIndex: number = 0;
  showTakeAction = false;
  selectedAction = 'Resolved';
  remarks = '';
  showForm: boolean = true;
  userTypeList = USER_TYPE_LIST;
  showPreviewModal = false;

  constructor(
    private route: ActivatedRoute,
    private strReportService: STRReportService,
    private alertService: AlertService,
    private router: Router
  ) {}

  ngOnInit() {
    this.report = history.state.reportData;
    console.log('STR Report Data:', this.report);
    
    if (this.report.uploadedDocumentList) {
      // Handle multiple documents separated by comma
      const documents = this.report.uploadedDocumentList.split(',');
      this.imageUrls = documents.map((doc: string) => 
        environment.imageBaseUrl + doc.trim()
      );
    }
    
    this.checkTakeActionVisibility();
  }

  private checkTakeActionVisibility() {
    this.strReportService.fetchAccount().subscribe({
      next: (response) => {
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          const hasCustomerCareRole = response.data.roleList?.some(
            (role) => role.roleName?.toLowerCase() === 'customer-care'
          );

          this.showTakeAction =
            this.report?.complainStatus === 1 && !hasCustomerCareRole;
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

  openPreview(index: number): void {
    this.currentImageIndex = index;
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
    this.strReportService.fetchAccount().subscribe({
      next: (accountResponse) => {
        const payload = {
          complainRefNo: this.report.complainRefNo,
          complainStatus: status,
          complainRemarks: this.remarks,
        };

        this.strReportService.updateSTRReport(payload).subscribe({
          next: (response) => {
            this.alertService.showCommonAlertMessage(
              response.responseMessage,
              response.responseCode
            );
            this.router.navigate(['/admin/str-report']);
          },
          error: (error: any) => {
            this.alertService.showCommonAlertMessage(
              error.error?.responseMessage || 'Failed to submit STR report'
            );
            console.error('Error submitting STR report:', error);
          },
        });
      },
      error: (error: any) => {
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage || 'Failed to submit STR report'
        );
        console.error('Error submitting STR report:', error);
      },
    });
  }

  toggleForm() {
    this.showForm = !this.showForm;
  }

  submitAction() {
    const payload = {
      complainRefNo: this.report.complainRefNo,
      complainStatus: 2,
      complainRemarks: this.remarks,
    };

    this.strReportService.updateSTRReport(payload).subscribe({
      next: (response) => {
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            response.responseMessage,
            response.responseCode
          );
          this.showForm = false;
          this.router.navigate(['/admin/str-report']);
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
