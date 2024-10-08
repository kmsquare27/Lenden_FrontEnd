import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators, FormControl} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {AlertService} from 'src/app/shared/services/alert.service';
import {CbsReportService} from "../../cbs-report.service";
import { CommonService } from 'src/app/shared/services/common.service';
import {DatePipe} from "@angular/common";
import {ResponseCodeEnum} from "../../../../shared/Entity/response.enum";
import {catchError, forkJoin, of} from "rxjs";
import { LazyLoadEvent } from 'primeng/api';
import * as saveAs from 'file-saver';
import { ALL_ITEMS, ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import {ErrorMessage} from "../../../../shared/Entity/error-message.enum";
import { IGeneralLedger } from '../../cbs-report-response.model';

export let data: any;
@Component({
  selector: 'app-general-ledger-form',
  templateUrl: './general-ledger-form.component.html',
  styleUrls: ['./general-ledger-form.component.scss']
})
export class GeneralLedgerFormComponent implements OnInit {

  queryModel: IGeneralLedger = new IGeneralLedger(0,10);

  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  maxDate: any;
  minDate: any;

  balanceSheetForm: FormGroup | any;
  data:any[]=[];
  columnHeaders:any[]=[];
  columnNames:any[]=[];
  rows:any[]=[];
  endDate: IGeneralLedger | any;
  listDataTemp: any[] = [];
  isResponse:boolean=false;
  colSize:any;
  noOfRows:any;
  rowsPerPageOptions = [10, 20, 30, 50, 100];
  first = 0;
  totalRecords: number = 0;
  rowss: number = 10;


  formattedDate: string = '';

  balanceSheetList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;
  selectedItems: any = [];
  
  isExportable: boolean = false;

  fromDate: any = new Date();
  toDate: any = new Date();

  generalLedgerForm: FormGroup | any;

  formattedStartDate: string = '';

  formattedEndDate: string = '';

  glAccountlist: any[] = [];

  today: Date = new Date();

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private cbsReportService: CbsReportService,
    private formBuilder: FormBuilder,
    private datePipe: DatePipe
  ) {
  }

  ngOnInit(): void {
this.getDropDowns();

    this.initiateForm();
  }

  
  initiateForm() {
    this.generalLedgerForm = this.formBuilder.group({
      endDate: ['', [Validators.required]],
      startDate: ['', [Validators.required]],
      glAccountId: ['', [Validators.required]],
    });
  }

  protected loadData(event: LazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    // this.searchBalanceSheet();
  }

  onDateSelect($event: any, type: string) {
    const selectedDateTime = new Date($event);

    if (!isNaN(selectedDateTime.getTime())) {
      if (type.toLowerCase() == 'start') {
        this.formattedStartDate = this.formatDate(selectedDateTime);
        this.minToDate = new Date(this.formattedStartDate);
      } else if (type.toLowerCase() == 'end') {
        this.formattedEndDate = this.formatDate(selectedDateTime);
}
    }
  }

  private formatDate(date: Date): string {
    return this.datePipe.transform(date, 'yyyy-MM-dd') || '';
  }

private getDropDowns() {
    forkJoin({
      glAccount: this.cbsReportService.getAllGlAccounts().pipe(catchError(error => of(error))),
    }).subscribe((res: any) => {
      this.glAccountlist = [...res.glAccount.data]
    })
  }

  checkDateValidity() {
    const startDate = this.generalLedgerForm.get('startDate').value;
    const endDate = this.generalLedgerForm.get('endDate').value;

    if (startDate && endDate && startDate > endDate) {
      this.generalLedgerForm.get('startDate').setErrors({greaterThanEndDate: true});
      this.generalLedgerForm.get('endDate').setErrors({lessThanStartDate: true});

      this.alertService.showCommonAlertMessage(ErrorMessage.GREATER_THAN_END_DATE, ResponseCodeEnum.DATE_ERROR);

    } else {
      this.generalLedgerForm.get('startDate').setErrors(null);
      this.generalLedgerForm.get('endDate').setErrors(null);
    }

    if (startDate && startDate > this.today) {
      this.generalLedgerForm.get('startDate').setErrors({greaterThanToday: true});
      this.alertService.showCommonAlertMessage(ErrorMessage.START_DATE_GREATER_THAN_TODAY, ResponseCodeEnum.DATE_ERROR);
    } else {
      this.generalLedgerForm.get('startDate').setErrors(null);
    }

    if (endDate && endDate > this.today) {
      this.generalLedgerForm.get('endDate').setErrors({greaterThanToday: true});
      this.alertService.showCommonAlertMessage(ErrorMessage.END_DATE_GREATER_THAN_TODAY, ResponseCodeEnum.DATE_ERROR);
    } else {
      this.generalLedgerForm.get('endDate').setErrors(null);
    }

  }

  searchGeneralLedger() {

    this.checkDateValidity();

    if (this.generalLedgerForm?.invalid) {
      return;
    }

    this.generalLedgerForm?.patchValue({
      startDate: this.formattedStartDate,
      endDate: this.formattedEndDate,
    });
  
    this.cbsReportService.getGeneralLedger(this.generalLedgerForm?.value).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.isResponse = true;
          this.balanceSheetList = res.data;
          this.data = res.data.data; // Store row data array
          console.log(this.data);
          
          this.columnHeaders = res.data.columnHeaders; // Store columnHeaders array
          this.columnNames = this.columnHeaders.map(column => column.columnName); // Store all columnName values
          this.rows = this.data.map(column => column.row); // Store all rows
          console.log(this.rows);
          
          this.colSize = this.columnNames.length;
          this.noOfRows = this.rows.length;
          console.log(this.colSize);
          console.log(this.noOfRows);
          
          
          // this.router.navigate(['/admin/cbs-report/balance-sheet/list'], {});
        }
        this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    });

  }

  exportReport() {
    this.queryModel.pageSize = -1;
    this.checkDateValidity();

    if (this.generalLedgerForm?.invalid) {
      return;
    }
    
    // this.generalLedgerForm?.patchValue({
    //   startDate: this.formattedDate,
    //   endDate: this.formattedDate,
    // });
    this.cbsReportService.exportGeneralLedger(this.generalLedgerForm?.value)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          this.queryModel.pageSize = 10;
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });
  }

  downloadFile(res: any) {
    const fileName = 'General-Ledger-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', { type: 'application/vnd.ms.excel' });
    saveAs(file);
  }

}
