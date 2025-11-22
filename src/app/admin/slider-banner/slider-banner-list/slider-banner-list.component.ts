import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { SliderBannerService } from '../slider-banner.service';
import { ISliderBanner } from '../slider-banner.model';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
    selector: 'app-slider-banner-list',
    templateUrl: './slider-banner-list.component.html',
    styleUrls: ['./slider-banner-list.component.scss'],
    standalone: false
})
export class SliderBannerListComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  
  queryModel: ISliderBanner = new ISliderBanner(0, 10);
  totalSize: number = 0;
  sliderBanners: any[] = [];
  storeLinkedFeatureName: any[] = [];
  loading: boolean = false;
  tableConfig!: DataTableConfig;

  status = [
    { value: true, name: 'Active' },
    { value: false, name: 'Inactive' }
  ];
  
  platform = [
    { value: 1, name: 'Customer' },
    { value: 2, name: 'Merchant' }
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private commonService: CommonService,
    private alertService: AlertService,
    private sliderBannerService: SliderBannerService,
    protected confirmationService: ConfirmationService,
  ) { }

  ngOnInit(): void {
    this.initializeTableConfig();
    this.linkedFeature();
    this.bannerList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'slider-banner-list',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'bannerTitle',
          header: 'Banner Title',
          minWidth: '200px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'linkedFeatureName',
          header: 'Linked Feature',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'platformName',
          header: 'Platform',
          minWidth: '120px',
          filterable: false,
        },
        {
          field: 'bannerOrder',
          header: 'Banner Order',
          width: '120px',
          filterable: false,
        },
        {
          field: 'statusLabel',
          header: 'Status',
          width: '120px',
          filterable: false,
          dataType: 'badge',
          badgeSeverityMap: {
            'Active': 'success',
            'Inactive': 'danger',
          },
        },
      ],
      features: {
        pagination: true,
        create: true,
        rowHover: true,
        frozenActionColumn: true,
        alignFrozenActionColumn: 'right',
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 20, 30, 50, 100],
        showCurrentPageReport: true,
      },
      actions: [
        {
          id: 'view',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
        {
          id: 'edit',
          label: 'Edit',
          icon: 'pi pi-pencil',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No slider banners found.',
      card: {
        enabled: true,
        title: 'Slider Banner List',
      },
    };
  }


  private linkedFeature(): void {
    this.sliderBannerService
      .getlinkedFeatureTypeDropDown()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.storeLinkedFeatureName = res.data || [];
        },
        error: (err: any) => {
          this.storeLinkedFeatureName = [];
        },
      });
  }

  private getFeatureName(featureCode: string): string {
    const foundFeature = this.storeLinkedFeatureName.find(
      (item) => item.featureCode === featureCode
    );
    return foundFeature ? foundFeature.featureName : featureCode;
  }

  private getStatus(value: any): string {
    return this.status.find((el) => el.value == value)?.name ?? '';
  }

  private getPlatform(value: any): string {
    return this.platform.find((el) => el.value == value)?.name ?? '';
  }

  private bannerList(): void {
    this.loading = true;
    this.sliderBannerService
      .sliderBannerList(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;

          this.sliderBanners = (res.body.data.data ?? []).map(
            (item: any, index: number) => ({
              ...item,
              rowIndex:
                this.queryModel.pageNumber * this.queryModel.pageSize +
                index +
                1,
              linkedFeatureName: this.getFeatureName(item.linkedFeatureCode),
              platformName: this.getPlatform(item.platformType),
              statusLabel: item.isActive ? 'Active' : 'Inactive',
            })
          );
          this.loading = false;
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
          this.loading = false;
        },
      });
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        this.queryModel = {
          ...this.commonService.getPaginationQuery(
            lazyEvent as any,
            this.queryModel
          ),
        };
        this.bannerList();
        break;
      }

      case 'create':
        this.router.navigate(['create'], { relativeTo: this.activatedRoute });
        break;

      case 'action':
        if (event.action === 'view') {
          this.router.navigate([
            '/admin/slider-banner',
            'details',
            event.data.id,
          ]);
        } else if (event.action === 'edit') {
          this.router.navigate(['/admin/slider-banner', 'edit', event.data.id]);
        }
        break;

      default:
        break;
    }
  }
}
