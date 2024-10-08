import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantUserService } from '../merchant-user.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';


@Component({
  selector: 'app-merchant-menu-permission',
  templateUrl: './merchant-menu-permission.component.html',
  styleUrls: ['./merchant-menu-permission.component.scss']
})
export class MerchantMenuPermissionComponent {
  menus: any[] = [];
  merchantMenus: any[] = [];
  username: any;
  menuLinkCodeList: any[] = [];
  displayData: any;		
  remarksDetails: any;		
  previousMenu: any;		
  previousData: any;		
  updatedData: any;		
  menusCopy: any[] = [];

  constructor(
    private alertService: AlertService,
    private activatedRoute: ActivatedRoute,
    private merchantUserService: MerchantUserService,
    private tempRequestService: TempRequestService,
  ) { }

  ngOnInit() {
    this.username = this.activatedRoute.snapshot.params['username'];
    // this.getAll();
    this.getMenuByUser(this.username);
  }

  getMenuByUser(username: any) {
    this.merchantUserService.merchantUserMenus(username).subscribe({
      next: (res: any) => {
        
        // const sortedMenus = res.body.data.sort((a: any, b: any) => {
        //   return a.position - b.position;
        // });
        // this.merchantMenus = res.body.data;
        this.menus = res.body.data;
        this.previousMenu = res.body.data.map((menu :any)=> menu);		
        console.log(this.previousMenu);		
        this.menusCopy = JSON.parse(JSON.stringify(this.previousMenu));

        
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  checkPermissions() {

  }

  updatePermission(event: any) {
    console.log(event);

  }

  findAllByKey(obj: any, keyToFind: any): any {
    if (obj.hasAccess !== 'N') {
      return Object.entries(obj)
        .reduce((acc, [key, value]: any) => (key === keyToFind)
          ? acc.concat(value)
          : (typeof value === 'object')
          ? acc.concat(this.findAllByKey(value, keyToFind))
          : acc
        , []).filter(item => item);
    }
  }

  findAllByKeySubMenus(): any {
    const subMenuLinkCode= this.menus.map(menu => this.findAllByKey(menu.menuResponses, 'menuLinkCode'));
    return subMenuLinkCode.flat();
    
  }
  
  

  loadData() {
    this.previousData = this.menusCopy.map((data:any) => ({
      menuLink: data.menuLink,
      menuLinkCode: data.menuLinkCode,
      menuTitle: data.menuTitle,
      hasAccess: data.hasAccess,
      menuResponses: data.menuResponses,
    }));

    this.updatedData = this.menus.map(menu => ({
      menuLink: menu.menuLink,
      menuLinkCode: menu.menuLinkCode,
      menuTitle: menu.menuTitle,
      hasAccess: menu.hasAccess,
      menuResponses: menu.menuResponses,
    }));
    this.displayData = this.updatedData;
    this.displayData = this.updatedData.map((menu:any) => {
      const { menuResponses, ...rest } = menu;
      return rest;
    });
    this.displayData.push({userName: this.username});
    console.log(this.displayData);
    this.displayData = JSON.stringify(this.displayData);
    console.log('Previous Data:', this.previousData);
    console.log('Updated Data:', this.updatedData);
  }

  submit() {
    this.loadData();
    let menuLinkCodeSet = new Set<string>(this.findAllByKey(this.menus, 'menuLinkCode'));
    menuLinkCodeSet = new Set([...menuLinkCodeSet, ...this.findAllByKeySubMenus()]);
    const menuLinkCode = Array.from(menuLinkCodeSet);

    const payload = {
      menuLinkCode,
      userName: this.username,
    }
    
  
    this.remarksDetails = this.tempRequestService.compareChangesInArrayForMenuPermission('','menuTitle',this.previousData, this.updatedData,false);
    console.log(payload);
    console.log(this.findAllByKey(this.menus, 'menuLinkCode'));

  // if (this.remarksDetails?.startsWith('M')) {
    this.merchantUserService.updateMerchantUserMenus(payload,this.displayData,this.remarksDetails)
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      });
  // }else {
  //   this.alertService.showCommonAlertMessage("You haven't made any changes");
  // }
  }

}
