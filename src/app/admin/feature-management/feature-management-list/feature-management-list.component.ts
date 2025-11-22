import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { FeatureManagementDetailsComponent } from '../feature-management-details/feature-management-details.component';
import { FeatureManagementService } from '../feature-management.service';

@Component({
    selector: 'app-feature-management-list',
    templateUrl: './feature-management-list.component.html',
    styleUrls: ['./feature-management-list.component.scss'],
    standalone: false
})
export class FeatureManagementListComponent {
  menus: any[] = [];
  menuName : any;
  ref: DynamicDialogRef | any;



  constructor(
    private dialogService: DialogService,
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private featureManagementService: FeatureManagementService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
  ) { }

  ngOnInit(): void {
    this.getAllVisibleMenu();
  }

  getAllVisibleMenu() {
    this.featureManagementService.getMenuList().subscribe({
      next :(res:any) => {
        this.menus = res.body.data;
      }
    })
  }

  openMenuDetailsDialog(menu: any): void {
     this.ref = this.dialogService.open(FeatureManagementDetailsComponent, {
      header: `Feature : ${menu.menuName}`,
      data: {
        menu: menu
      },
      width: '70%',
      contentStyle: { "max-height": "500px", "overflow": "auto" }
    });
    this.ref.onClose.subscribe((data: any) => {
    })
  }

  ngOnDestroy() {
    if (this.ref) {
      this.ref.close();
    }
  }

}
