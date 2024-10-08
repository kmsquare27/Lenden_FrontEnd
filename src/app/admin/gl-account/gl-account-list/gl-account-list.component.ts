import { Component, ViewChild } from '@angular/core';
import { GlAccountFilter } from '../gl-account.model';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { GlAccountService } from '../gl-account.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import {
  DynamicDialogModule,
  DialogService,
  DynamicDialogRef,
} from 'primeng/dynamicdialog';
import { GlAccountDescriptionComponenet } from '../gl-account-description/gl-account-description.component';

@Component({
  selector: 'app-gl-account-list',
  templateUrl: './gl-account-list.component.html',
  styleUrls: ['./gl-account-list.component.scss'],
  providers: [DialogService, DynamicDialogRef],
})
export class GlAccountListComponent {
  @ViewChild('dataTable') dataTable: any;
  ref: DynamicDialogRef | undefined;
  glAccountList: any[] = [];
  glAccountListTemp: any[] = [];
  isLoading = false;

  rowsPerPageOptions = [10, 20, 30, 50, 100];

  predicate = 'id';
  ascending = true;

  first = 0;
  rows = 10;
  totalRecords = 0;

  filterCriteria: GlAccountFilter = {};

  constructor(
    public router: Router,
    private alertService: AlertService,
    private glAccountService: GlAccountService,
    public dialogService: DialogService,
    public ref2: DynamicDialogRef
  ) {}

  ngOnInit() {
    this.loadGlAccountList();
  }

  protected loadGlAccountList() {
    this.isLoading = true;
    this.glAccountService.getAllGlAccount(this.filterCriteria).subscribe({
      next: (res: any) => {
        this.glAccountList = res.body.data;
        this.glAccountList.sort((a, b) => a.id - b.id);
        this.glAccountList.reverse();
        this.glAccountListTemp = this.glAccountList;
        this.totalRecords = res.body.data.length;
        this.isLoading = false;

        console.log(this.totalRecords);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
        this.isLoading = false;
      },
    });
  }

  protected paginateData() {
    const startIndex = this.first;
    const endIndex = startIndex + this.rows;

    console.log(this.rows);
    console.log(startIndex);
    console.log(endIndex);
    this.glAccountListTemp = this.glAccountList.slice(startIndex, endIndex);

    console.log(this.glAccountListTemp);
  }

  onLazyLoad(event: any) {
    if (!this.isLoading) {
      this.rows = event.rows;
      this.first = event.first; 
      this.paginateData(); 
    }
  }

  onRowsPerPageChange(event: any) {
    this.rows = event;
    this.first = 0;
    this.loadGlAccountList();
  }

  show(content: any) {
    this.ref = this.dialogService.open(GlAccountDescriptionComponenet, {
      data: {
        content: content,
      },
      header: 'GL Account Description',
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }

  onFilter(op: OverlayPanel, event: any) {
    this.first = 0;
    this.loadGlAccountList();
    if(this.dataTable) {
      this.dataTable.reset();
    }
    op.toggle(event);
  }

  onReset(op: OverlayPanel, event: any) {
    op.toggle(event);
    this.filterCriteria = {};
    this.first = 0;
    this.loadGlAccountList();
    if(this.dataTable) {
      this.dataTable.reset();
    }
  }
}
