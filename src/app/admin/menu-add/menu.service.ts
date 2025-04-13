import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Menu } from './menu-add.model';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { MenuResponse } from './menu-add.model';
import { MenuItem } from './menu-add.model';

@Injectable({
  providedIn: 'root',
})
export class MenuService {
  private requestaddmenu: string;
  private getMenuUrl: string;
  private addSubMenuUrl: string;
  private getLinkIdUrl: string;
  private getMenusForList: string;
  private subMenuDetails: string;
  private menuEdit: string;
  private subMenuEdit: string;

  constructor(
    private http: HttpClient,
    private applicationService: ApplicationConfigService
  ) {
    this.requestaddmenu = this.applicationService.getEndpointFor(
      'admin/menu/create/menu-category'
    );
    this.getMenuUrl = this.applicationService.getEndpointFor(
      'admin/menu/category/all'
    );
    this.addSubMenuUrl = this.applicationService.getEndpointFor(
      'admin/menu/create/menu-link'
    );
    this.getLinkIdUrl = this.applicationService.getEndpointFor(
      'admin/menu/category'
    );
    this.getMenusForList = this.applicationService.getEndpointFor(
      'admin/menu/grouped-data'
    );
    this.subMenuDetails = this.applicationService.getEndpointFor(
      'admin/menu/operation-url'
    );
    this.subMenuEdit = this.applicationService.getEndpointFor(
      'admin/menu/update/menu-link'
    );
    this.menuEdit = this.applicationService.getEndpointFor(
      'admin/menu/update/menu-category'
    );
  }

  createMenu(menu: Menu): Observable<MenuResponse> {
    return this.http.post<MenuResponse>(this.requestaddmenu, menu);
  }
  getMenu(): Observable<MenuResponse> {
    return this.http.get<MenuResponse>(this.getMenuUrl);
  }
  getMenuLinkId(mainMenuId: number): Observable<any> {
    const url = `${this.getLinkIdUrl}/${mainMenuId}`;
    return this.http.get<any>(url);
  }
  createSubMenu(menu: Menu): Observable<MenuResponse> {
    return this.http.post<MenuResponse>(this.addSubMenuUrl, menu);
  }
  createApiPermission(apiPermission: any): Observable<MenuResponse> {
    const apiPermissionUrl = this.applicationService.getEndpointFor(
      'admin/menu/create/operation-url'
    );
    return this.http.post<MenuResponse>(apiPermissionUrl, apiPermission);
  }

  getMenuList(): Observable<{ data: MenuItem[] }> {
    return this.http.get<{ data: MenuItem[] }>(this.getMenusForList);
  }

  getSubMenuDetails(subMenuId: number): Observable<any> {
    return this.http.get<any>(`${this.subMenuDetails}/${subMenuId}`);
  }
  updateMainMenu({ id, body }: { id: number; body: any }): Observable<any> {
    return this.http.put(`${this.menuEdit}/${id}`, body);
  }

  updateSubMenu({ id, body }: { id: number; body: any }): Observable<any> {
    return this.http.put(`${this.subMenuEdit}/${id}`, body);
  }
}
