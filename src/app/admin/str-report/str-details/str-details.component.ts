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
  isLoading = false;
  showReceiveButton = false;
  showResolveForm = false;
  currentUsername = '';
  showReceiveModal = false;

  constructor(
    private route: ActivatedRoute,
    private strReportService: STRReportService,
    private alertService: AlertService,
    private router: Router
  ) {}

  ngOnInit() {
    this.report = history.state.reportData;

    if (!this.report) {
      this.alertService.showErrorMessage(
        'No report data available. Please select a report from the list.'
      );
      const userType = this.route.snapshot.data['userType'] || 3;
      const userTypePath = userType === 2 ? 'merchant' : 'agent';
      this.router.navigate(['/admin/str-report', userTypePath]);
      return;
    }
    this.processReportData();
  }

  private processReportData(): void {
    if (this.report?.uploadedDocumentList) {
      const documents = this.report.uploadedDocumentList.split(',');
      this.imageUrls = documents.map(
        (doc: string) => environment.imageBaseUrl + doc.trim()
      );
    }

    this.checkTakeActionVisibility();
  }

  private checkTakeActionVisibility() {
    this.strReportService.fetchAccount().subscribe({
      next: (response) => {
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.currentUsername = response.data.username;
          
          // Never show any action buttons if status is Resolved (2) or Rejected (3)
          if (this.report?.complainStatus === 2 || this.report?.complainStatus === 3) {
            this.showReceiveButton = false;
            this.showResolveForm = false;
            return;
          }
          
          // Show receive button only if status is Pending (0)
          this.showReceiveButton = this.report?.complainStatus === 0;
          
          // Show resolve form only if:
          // 1. Status is Received (1) AND assignedTo equals current username
          // 2. OR if assignedTo is null and status is Received
          this.showResolveForm = 
            this.report?.complainStatus === 1 && 
            (this.report?.assignedTo === this.currentUsername || this.report?.assignedTo === null);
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
        return 'Pending';
      case 1:
        return 'Received';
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

  downloadDocument(): void {
    const imageUrl = this.imageUrls[this.currentImageIndex];
    if (!imageUrl) return;

    // Extract filename from URL or use a default name
    const urlParts = imageUrl.split('/');
    const filename = urlParts[urlParts.length - 1] || `document-${this.currentImageIndex + 1}.jpg`;

    // Create a temporary anchor element to trigger download
    fetch(imageUrl)
      .then(response => response.blob())
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      })
      .catch(error => {
        console.error('Error downloading document:', error);
        this.alertService.showErrorMessage('Failed to download document');
      });
  }

  @HostListener('document:keydown.escape', ['$event'])
  onKeydownHandler(event: KeyboardEvent) {
    if (this.showPreviewModal) {
      this.closePreview();
    }
  }

  onResolve(): void {
    this.prepareAndSubmitPayload(2);
  }

  private prepareAndSubmitPayload(status: number): void {
    if (!this.remarks || this.remarks.trim() === '') {
      this.alertService.showErrorMessage('Please enter remarks');
      return;
    }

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
        const userType = this.route.snapshot.data['userType'] || 3;
        const userTypePath = userType === 2 ? 'merchant' : 'agent';
        this.router.navigate(['/admin/str-report', userTypePath]);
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
    if (!this.remarks || this.remarks.trim() === '') {
      this.alertService.showErrorMessage('Please enter remarks');
      return;
    }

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
          const userType = this.route.snapshot.data['userType'] || 3;
          const userTypePath = userType === 2 ? 'merchant' : 'agent';
          this.router.navigate(['/admin/str-report', userTypePath]);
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

  openReceiveModal(): void {
    this.showReceiveModal = true;
  }

  handleReceive(data: { assignedTo: string; remarks: string }): void {
    const payload = {
      complainRefNo: this.report.complainRefNo,
      complainStatus: 1,
      complainRemarks: data.remarks,
      assignedTo: data.assignedTo,
    };

    this.strReportService.updateSTRReport(payload).subscribe({
      next: (res) => {
        this.alertService.showCommonAlertMessage(
          res.responseMessage,
          res.responseCode
        );
        const userType = this.route.snapshot.data['userType'] || 3;
        const userTypePath = userType === 2 ? 'merchant' : 'agent';
        this.router.navigate(['/admin/str-report', userTypePath]);
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Failed to receive report'
        );
      },
    });
  }
}
