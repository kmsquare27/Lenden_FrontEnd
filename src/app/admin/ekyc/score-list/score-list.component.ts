import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { EkycService } from '../ekyc.service';
import { Observable, finalize } from 'rxjs';
import { HttpResponse } from '@angular/common/http';
import { ConfiguredScore } from '../ekyc.model';
import { DialogService } from 'primeng/dynamicdialog';
import { ScoreConfigEditDialogComponent } from '../score-config-edit-dialog/score-config-edit-dialog.component';

@Component({
    selector: 'app-score-list',
    templateUrl: './score-list.component.html',
    styleUrls: ['./score-list.component.scss'],
    providers: [DialogService],
    standalone: false
})
export class ScoreListComponent implements OnInit {
  scoreConfigs: ConfiguredScore[] = [];
  isLoading = false;

  constructor(
    private router: Router,
    private messageService: MessageService,
    private ekycService: EkycService,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    this.loadScoreConfigs();
  }

  loadScoreConfigs(): void {
    this.isLoading = true;
    this.subscribeToLoadResponse(this.ekycService.getKycScores());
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
    result.pipe(finalize(() => this.onLoadFinalize())).subscribe({
      next: (res: any) => this.onLoadSuccess(res.data),
      error: (err) => this.onLoadError(err),
    });
  }

  protected onLoadSuccess(data: ConfiguredScore[]): void {
    this.scoreConfigs = data || [];
  }

  protected onLoadError(error: any): void {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to load score configurations',
    });
  }

  protected onLoadFinalize(): void {
    this.isLoading = false;
  }
}
