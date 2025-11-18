import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  getUserTypeLabel,
} from '../../../shared/common/common.constant';
import { EmoneyService } from '../emoney.service';

@Component({
    selector: 'app-emoney-form',
    templateUrl: './emoney-form.component.html',
    styleUrls: ['./emoney-form.component.scss'],
    standalone: false
})
export class EmoneyFormComponent implements OnInit, OnDestroy {
  emoneyDetails: any;
  reqId: any;
  emoneyStatus = EMONEY_STATUS;
  showStatusUpdateAction: boolean = false;
  displayDialog: boolean = false;
  remarks: string = '';
  unsubscribe$ = new Subject<void>();
  level: string | null = null;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private alertService: AlertService,
    private emoneyService: EmoneyService
  ) { }

  ngOnInit(): void {
    // Capture query parameter 'level'
    this.activatedRoute.queryParams
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((params) => {
        this.level = params['level'] || null;
      });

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

  /**
   * Get the appropriate service method based on level
   * @returns Observable for the status update API call
   */
  private getStatusUpdateMethod(payload: any) {
    if (this.level === '1') {
      return this.emoneyService.updateFirstLevelEmoneyStatus(payload);
    } else if (this.level === '2') {
      return this.emoneyService.updateStatus(payload);
    } else {
      // Default to first level if level is not specified
      return this.emoneyService.updateFirstLevelEmoneyStatus(payload);
    }
  }

  /**
   * Common method to handle status update API call
   * @param status - Status code (4 for approve, 5 for reject)
   */
  private handleStatusUpdate(status: number): void {
    if (!this.remarks?.trim()) {
      return;
    }

    const payload = {
      id: this.emoneyDetails.id,
      status,
      comments: this.remarks,
    };

    this.getStatusUpdateMethod(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.displayDialog = false;
          this.goBack();
        },
        error: (err) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  onApprove(): void {
    this.handleStatusUpdate(4);
  }

  onReject(): void {
    this.handleStatusUpdate(5);
  }
}
