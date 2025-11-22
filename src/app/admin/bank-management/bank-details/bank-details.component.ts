import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { flatMap, map, mergeMap, switchMap } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { BranchFilter, IBankInfo, IBranchInfo } from '../bank-management.models';
import { BankManagementService } from '../bank-management.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-bank-details',
    templateUrl: './bank-details.component.html',
    styleUrls: ['./bank-details.component.scss'],
    standalone: false
})
export class BankDetailsComponent {
  bankDetails : IBankInfo | null = null;
  queryModel : BranchFilter = new BranchFilter(0, 10);
  branchList: IBranchInfo [] = [];
  totalSize:number = 0;
  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
]
  constructor(private activatedRoute : ActivatedRoute, 
    private route: Router, 
    private alertService: AlertService,
    private bankService: BankManagementService, 
    private commonService:CommonService) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id']
    if (id) {
      this.getBankDetails(id);
    }
  }

  getBankDetails(id:string) {
     this.bankService.getBankDetails(id).subscribe({
      next: (res:any) => {
        this.bankDetails = res.data;
      },
      error: (err:any) => {

      }
     })
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {...this.commonService.getPaginationQuery(event)}
    this.fetchBranchList();
  }

  onFilter(op:OverlayPanel, event:any) {
    if(
      this.queryModel.branchName ||
      this.queryModel.branchCode ||
      this.queryModel.isActive
      ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.fetchBranchList();
    }
    op.toggle(event)
  }

  onReset (op:OverlayPanel, event:any) {
    op.toggle(event);
    this.queryModel = new BranchFilter(0, 10);
    this.fetchBranchList();
  }

  fetchBranchList() {
    if(!this.bankDetails) {
      return
    }
     this.queryModel.instituteCode = this.bankDetails.instituteCode;
     this.bankService.getBranchList(this.queryModel, this.bankDetails?.instituteCode).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.branchList = [...res.data.data]
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  onBranchEdit(bankCode:string, branchCode:string) {
      this.route.navigate([`/admin/bank/${bankCode}/branch/edit/${branchCode}`]);
  }

}
