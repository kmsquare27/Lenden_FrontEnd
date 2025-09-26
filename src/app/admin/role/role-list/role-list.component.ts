import { Component } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';
import { ActivatedRoute, Data, ParamMap, Router } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';

import { ITEMS_PER_PAGE, PAGE_HEADER, TOTAL_COUNT_RESPONSE_HEADER } from 'src/app/config/pagination.constants';
import { ASC, DESC, SORT, DEFAULT_SORT_DATA } from 'src/app/config/navigation.constants';
import { combineLatest, Observable, switchMap, tap } from 'rxjs';
import { EntityArrayResponseType, RoleService } from '../role.service';
import { IRole, IRoleFilter } from '../role.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CommonService } from 'src/app/shared/services/common.service';

@Component({
    selector: 'app-role-list',
    templateUrl: './role-list.component.html',
    styleUrls: ['./role-list.component.scss'],
    standalone: false
})
export class RoleListComponent {

    queryModel: IRoleFilter = new IRoleFilter(0, 10);
    roles: IRole[] | any[] = [];
    isLoading = false;

    maxFromDate: any = new Date();

    predicate = 'id';
    ascending = true;

    itemsPerPage = ITEMS_PER_PAGE;
    totalItems = 0;
    page = 1;
    status = [
        { name: 'Active', value: 'true' },
        { name: 'Inactive', value: 'false' },
    ]
    totalSize = 0;

    constructor(
        public router: Router,
        protected roleService: RoleService,
        protected activatedRoute: ActivatedRoute,
        private alertService: AlertService,
        protected commonService: CommonService,
        protected confirmationService: ConfirmationService,
    ) { }

    ngOnInit() { }

    protected getList() {
        this.roleService.query(this.queryModel)
            .subscribe({
                next: (res: any) => {
                    this.queryModel.pageNumber = res.data.currentPage;
                    this.queryModel.pageSize = res.data.pageSize;
                    this.totalSize = res.data.totalItems;
                    this.roles = [...res.data.data];
                },
                error: (err: any) => {
                    console.log(err);
                }
            });
    }

    protected loadData(event: TableLazyLoadEvent) {
        this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel)}
        this.getList();
    }

    protected onFilter(op: OverlayPanel, event: any) {
        if (this.queryModel?.fromDate) {
            this.queryModel.fromDate = new Date(this.queryModel.fromDate);
            // this.queryModel.toDate = new Date(this.queryModel.toDate);
      
            this.queryModel.fromDate = this.queryModel?.fromDate ? this.commonService.getUTCDate(this.queryModel.fromDate).toISOString().split('T')[0] : null;
            // this.queryModel.toDate = this.queryModel?.toDate ? this.commonService.getUTCDate(this.queryModel.toDate).toISOString().split('T')[0] : null;
        }

        if (
            this.queryModel.status ||
            this.queryModel.name ||
            this.queryModel.fromDate
        ) {
            this.queryModel.pageNumber = 0;
            this.queryModel.pageSize = 10;
            this.getList();
        }
        op.toggle(event);
    }

    protected onReset(op: OverlayPanel, event: Event) {
        this.queryModel = new IRoleFilter(0, 10);
        this.getList();
        op.toggle(event);
    }

    protected delete(id: any) {
        this.confirmationService.confirm({
            message: 'Are you sure that you want to delete this Role?',
            header: 'Delete Role',
            icon: 'pi pi-exclamation-triangle',
            rejectButtonStyleClass: 'confirm-dialog__reject',
            acceptButtonStyleClass: 'confirm-dialog__accept',
            accept: () => {
                this.roleService.delete(id)
                    .subscribe({
                        next: (res: any) => {
                            if (res) {
                                this.getList();
                                this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
                            }
                        }
                    })
            },
            reject: () => {
                this.alertService.showAlertMessage("Warning", "Role is not Deleted")
            }
        });
    }

}
