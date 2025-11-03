import { Component, OnInit, OnDestroy } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { ISanctionScreeningConfigFilter } from '../sanction-screening-config.model';
import { SanctionScreeningConfigService } from '../sanction-screening-config.service';
import { SanctionScreeningConfigFormComponent } from '../sanction-screening-config-form/sanction-screening-config-form.component';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

const ITEMS_PER_PAGE = 100;

@Component({
  selector: 'app-sanction-screening-config-list',
  templateUrl: './sanction-screening-config-list.component.html',
  styleUrls: ['./sanction-screening-config-list.component.scss'],
})
export class SanctionScreeningConfigListComponent implements OnInit, OnDestroy {
  configList: any[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;

  statusOptions = [
    { name: 'Active', value: true },
    { name: 'Inactive', value: false },
  ];

  unsubscribe$ = new Subject<void>();
  ref: DynamicDialogRef | undefined;

  constructor(
    private alertService: AlertService,
    private commonService: CommonService,
    private configService: SanctionScreeningConfigService,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    this.getLatestConfig();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();

    if (this.ref) {
      this.ref.close();
    }
  }

  protected getLatestConfig() {
    this.isLoading = true;
    this.configService
      .getLatest()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          if (
            res &&
            res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL &&
            res.data
          ) {
            this.configList = Array.isArray(res.data) ? res.data : [];
            this.totalSize = this.configList.length;
          } else {
            this.configList = [];
            this.totalSize = 0;
          }
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage(
            'Failed to load sanction screening config'
          );
          this.configList = [];
          this.totalSize = 0;
        },
      });
  }

  protected loadData(event: LazyLoadEvent) {
    // Reload all configs from the list endpoint
    this.getLatestConfig();
  }

  openCreateDialog() {
    this.ref = this.dialogService.open(SanctionScreeningConfigFormComponent, {
      header: 'Create New Sanction Screening Config',
      width: '700px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {},
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getLatestConfig();
      }
    });
  }

  openEditDialog(config: any) {
    this.ref = this.dialogService.open(SanctionScreeningConfigFormComponent, {
      header: 'Update Sanction Screening Config',
      width: '700px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {
        config,
      },
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getLatestConfig();
      }
    });
  }
}
