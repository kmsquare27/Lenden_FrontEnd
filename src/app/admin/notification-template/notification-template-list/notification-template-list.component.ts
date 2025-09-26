import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { INotificationTemplateFilter } from '../notification-template.model';
import { NotificationTemplateService } from '../notification-template.service';
import { NotificationTypeEnum } from 'src/app/shared/Entity/notification-type.enum';

@Component({
    selector: 'app-notification-template-list',
    templateUrl: './notification-template-list.component.html',
    styleUrls: ['./notification-template-list.component.scss'],
    standalone: false
})
export class NotificationTemplateListComponent {
  queryModel: INotificationTemplateFilter = new INotificationTemplateFilter(
    0,
    10
  );
  queryModel1: INotificationTemplateFilter = new INotificationTemplateFilter(
    0,
    -1
  );
  templateList: any[] = [];
  templateListFilterOps: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;
  templateEnums = NotificationTypeEnum;
  templateName: any;
  notificationCode: any = [];

  totalSize = 0;
  templates = [
    { Code: 'General', value: 1 },
    { name: 'Push', value: 2 },
    { name: 'Instant', value: 3 },
  ];
  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];
  templateType: any;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private notificationTemplateService: NotificationTemplateService
  ) {}

  ngOnInit() {
    this.queryModel1.templateName = null;
    this.queryModel1.templateCode = null;
    this.queryModel.pageNumber = 0;
    this.activatedRoute.params.subscribe((params) => {
      this.queryModel.templateType = params['type'];
      this.queryModel.isActive = true;
      this.queryModel1.templateType = params['type'];
      this.queryModel1.isActive = true;
      this.templateName = this.templateEnums[this.queryModel.templateType];
      this.getList();
      this.getListFilter();
    });
  }

  protected getList() {
    this.queryModel.pageNumber = 0;
    this.getListFilter();
    this.notificationTemplateService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;
        this.templateList = [...res.body.data.data];
        // this.notificationCode = this.templateList.map(template => {
        //   return template.notificationCode;
        // });
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }
  protected getListFilter() {
    this.notificationTemplateService.query(this.queryModel1).subscribe({
      next: (res: any) => {
        this.templateListFilterOps = [...res.body.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    this.queryModel.templateName = this.queryModel1.templateName;
    this.queryModel.templateCode = this.queryModel1.templateCode;
    if (
      this.queryModel.templateType ||
      this.queryModel.isActive ||
      this.queryModel.templateName ||
      this.queryModel.templateCode ||
      this.queryModel.notificationCode
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    this.queryModel.templateName = null;
    this.queryModel.templateCode = null;
    this.queryModel1.templateName = null;
    this.queryModel1.templateCode = null;
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new INotificationTemplateFilter(0, 10);
    this.queryModel1 = new INotificationTemplateFilter(0, -1);
    this.ngOnInit();
    // this.getList();
    // this.getListFilter();
    op.hide();
  }
}
