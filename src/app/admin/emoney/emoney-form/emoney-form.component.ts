import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { EmoneyService } from '../emoney.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  getUserTypeLabel,
} from '../../../shared/common/common.constant';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-emoney-form',
  templateUrl: './emoney-form.component.html',
  styleUrls: ['./emoney-form.component.scss'],
})
export class EmoneyFormComponent implements OnInit, OnDestroy {
  emoneyDetails: any;
  reqId: any;
  emoneyStatus = EMONEY_STATUS;
  showStatusUpdateAction: boolean = false;
  displayDialog: boolean = false;
  remarks: string = '';
  unsubscribe$ = new Subject<void>();

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private alertService: AlertService,
    private emoneyService: EmoneyService
  ) {}

  ngOnInit(): void {
    // Read showStatusUpdateAction from route state
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state as {
      selectedRequest?: any;
      showStatusUpdateAction?: boolean;
    };
    if (state?.showStatusUpdateAction !== undefined) {
      this.showStatusUpdateAction = state.showStatusUpdateAction;
    } else if (history.state.showStatusUpdateAction !== undefined) {
      this.showStatusUpdateAction = history.state.showStatusUpdateAction;
    }

    this.reqId = this.activatedRoute.snapshot.params['id'] ?? null;
    if (this.reqId) {
      this.getDetails(this.reqId);
    }
  }
  getUserTypeLabel = getUserTypeLabel;

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  getDetails(id: any) {
    this.emoneyService.find(id).subscribe({
      next: (res: any) => {
        this.emoneyDetails = res.body.data;
      },
      error: (err: any) => {
        this.alertService.showAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  isImage(fileType: string): boolean {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
    const extension = fileType.toLowerCase().split('.').pop();
    return imageExtensions.includes(extension || '');
  }

  getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el) => el.value == value)?.label ?? '';
  }

  getEmoneyStatusClass(value: any): string {
    const key = String(value);
    return EMONEY_STATUS_STYLE[key] ?? 'bg-blue-100 text-blue-800';
  }

  goBack(): void {
    this.location.back();
  }

  updateRequestStatus() {
    this.displayDialog = true;
  }

  onApprove() {
    if (this.remarks?.trim()) {
      const payload = {
        id: this.emoneyDetails.id,
        status: 4,
        comments: this.remarks,
      };
      this.emoneyService
        .updateStatus(payload)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.displayDialog = false;
            this.remarks = '';
            // Refresh the details to get updated status
            if (this.reqId) {
              this.getDetails(this.reqId);
            }
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    }
  }

  onReject() {
    if (this.remarks?.trim()) {
      const payload = {
        id: this.emoneyDetails.id,
        status: 5,
        comments: this.remarks,
      };
      this.emoneyService
        .updateStatus(payload)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.displayDialog = false;
            this.remarks = '';
            // Refresh the details to get updated status
            if (this.reqId) {
              this.getDetails(this.reqId);
            }
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    }
  }
}
