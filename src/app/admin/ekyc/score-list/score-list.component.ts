import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { EkycService } from '../ekyc.service';
import { Observable, Subject, finalize, takeUntil } from 'rxjs';
import { HttpResponse } from '@angular/common/http';
import { ConfiguredScore } from '../ekyc.model';
import { DialogService } from 'primeng/dynamicdialog';
import { ScoreConfigEditDialogComponent } from '../score-config-edit-dialog/score-config-edit-dialog.component';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';

@Component({
    selector: 'app-score-list',
    templateUrl: './score-list.component.html',
    styleUrls: ['./score-list.component.scss'],
    providers: [DialogService],
    standalone: false
})
export class ScoreListComponent implements OnInit, OnDestroy {
  tableConfig!: DataTableConfig;
  scoreConfigs: any[] = [];
  totalSize = 0;
  loading = false;

  private unsubscribe$ = new Subject<void>();

  constructor(
    private router: Router,
    private messageService: MessageService,
    private ekycService: EkycService,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.loadScoreConfigs();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'score-config-table',
      columns: [
        {
          field: 'id',
          header: 'ID',
          width: '80px',
          filterable: false,
        },
        {
          field: 'applicantPhotoCardEcMatchScore',
          header: 'Photo Card EC Match Score',
          minWidth: '180px',
          filterable: false,
          dataType: 'custom',
          templateRef: 'percentageTemplate',
        },
        {
          field: 'applicantPhotoAppEcMatchScore',
          header: 'Photo App EC Match Score',
          minWidth: '180px',
          filterable: false,
          dataType: 'custom',
          templateRef: 'percentageTemplate',
        },
        {
          field: 'nid',
          header: 'NID',
          minWidth: '120px',
          dataType: 'badge',
          badgeSeverityMap: {
            'Enable': 'success',
            'Disable': 'danger',
          },
          filterable: false,
        },
        {
          field: 'dob',
          header: 'Date of Birth',
          minWidth: '140px',
          dataType: 'badge',
          badgeSeverityMap: {
            'Enable': 'success',
            'Disable': 'danger',
          },
          filterable: false,
        },
        {
          field: 'nameEng',
          header: 'Name (English)',
          minWidth: '150px',
          dataType: 'badge',
          badgeSeverityMap: {
            'Enable': 'success',
            'Disable': 'danger',
          },
          filterable: false,
        },
        {
          field: 'nameBn',
          header: 'Name (Bangla)',
          minWidth: '150px',
          dataType: 'badge',
          badgeSeverityMap: {
            'Enable': 'success',
            'Disable': 'danger',
          },
          filterable: false,
        },
        {
          field: 'fatherName',
          header: 'Father Name',
          minWidth: '140px',
          dataType: 'badge',
          badgeSeverityMap: {
            'Enable': 'success',
            'Disable': 'danger',
          },
          filterable: false,
        },
        {
          field: 'motherName',
          header: 'Mother Name',
          minWidth: '140px',
          dataType: 'badge',
          badgeSeverityMap: {
            'Enable': 'success',
            'Disable': 'danger',
          },
          filterable: false,
        },
        {
          field: 'spouseName',
          header: 'Spouse Name',
          minWidth: '140px',
          dataType: 'badge',
          badgeSeverityMap: {
            'Enable': 'success',
            'Disable': 'danger',
          },
          filterable: false,
        },
        {
          field: 'isEnable',
          header: 'Status',
          minWidth: '120px',
          dataType: 'badge',
          badgeSeverityMap: {
            'Enable': 'success',
            'Disable': 'danger',
          },
          filterable: false,
        },
      ],
      features: {
        create: true,
        rowHover: true,
      },
      actions: [
        {
          id: 'edit',
          label: 'Edit',
          icon: 'fa-regular fa-pen-to-square',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: false,
      emptyMessage: 'No score configurations found.',
      card: {
        enabled: true,
        title: 'Score Configuration',
      },
      labels: {
        create: 'Configure Score',
      },
    };
  }

  loadScoreConfigs(): void {
    this.loading = true;
    this.subscribeToLoadResponse(this.ekycService.getKycScores());
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'create':
        this.addNewScoreConfig();
        break;

      case 'action':
        if (event.action === 'edit') {
          this.editScoreConfig(event.data);
        }
        break;

      case 'rowClick':
        this.editScoreConfig(event.data);
        break;
    }
  }

  getStatusSeverity(value: boolean): "success" | "secondary" | "info" | "warn" | "danger" | "contrast" {
    return value ? 'success' : 'danger';
  }

  getStatusText(value: boolean): string {
    return value ? 'Enable' : 'Disable';
  }

  editScoreConfig(config: ConfiguredScore): void {
    const ref = this.dialogService.open(ScoreConfigEditDialogComponent, {
      header: 'Edit Score Configuration',
      width: '50%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
      data: {
        config: config,
      },
      closeOnEscape: true,
      dismissableMask: true,
    });

    ref.onClose.subscribe((result) => {
      if (result) {
        this.loadScoreConfigs(); // Reload the list after successful edit
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Score configuration updated successfully',
        });
      }
    });
  }

  addNewScoreConfig(): void {
    this.router.navigate(['/admin/ekyc/score-config']);
  }

  protected subscribeToLoadResponse(
    result: Observable<HttpResponse<ConfiguredScore[]>>
  ): void {
    result
      .pipe(
        finalize(() => this.onLoadFinalize()),
        takeUntil(this.unsubscribe$)
      )
      .subscribe({
        next: (res: any) => this.onLoadSuccess(res.data),
        error: (err) => this.onLoadError(err),
      });
  }

  protected onLoadSuccess(data: ConfiguredScore[]): void {
    // Transform boolean fields to display text for badges
    this.scoreConfigs = (data || []).map((config) => ({
      ...config,
      nid: this.getStatusText(config.nid),
      dob: this.getStatusText(config.dob),
      nameEng: this.getStatusText(config.nameEng),
      nameBn: this.getStatusText(config.nameBn),
      fatherName: this.getStatusText(config.fatherName),
      motherName: this.getStatusText(config.motherName),
      spouseName: this.getStatusText(config.spouseName),
      isEnable: this.getStatusText(config.isEnable),
    }));
    this.totalSize = this.scoreConfigs.length;
  }

  protected onLoadError(error: any): void {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to load score configurations',
    });
  }

  protected onLoadFinalize(): void {
    this.loading = false;
  }
}
