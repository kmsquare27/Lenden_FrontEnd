import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.scss'],
})
export class BreadcrumbComponent implements OnInit {
  private static readonly ROUTE_DATA_BREADCRUMB = 'breadcrumb';
  private static readonly ROUTE_DATA_BREADCRUMB_PARENT = 'breadcrumbParent';

  items: MenuItem[] = [];

  constructor(private router: Router, private activatedRoute: ActivatedRoute) {}

  ngOnInit(): void {
    this.updateBreadcrumbs();
    this.subscribeToRouteChanges();
  }

  private subscribeToRouteChanges(): void {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.updateBreadcrumbs());
  }

  private updateBreadcrumbs(): void {
    this.items = this.createBreadcrumbs(this.activatedRoute.root);
  }

  private createBreadcrumbs(
    route: ActivatedRoute,
    url: string = '',
    breadcrumbs: MenuItem[] = []
  ): MenuItem[] {
    const children = route.children;

    if (children.length === 0) {
      return breadcrumbs;
    }

    for (const child of children) {
      const routeURL = this.buildRouteURL(child);

      if (routeURL) {
        url += `/${routeURL}`;
      }

      // Only process breadcrumb if this is the deepest route (no more children)
      const hasMoreChildren = child.children && child.children.length > 0;
      if (!hasMoreChildren) {
        this.addBreadcrumbIfValid(child, breadcrumbs);
      }

      return this.createBreadcrumbs(child, url, breadcrumbs);
    }

    return breadcrumbs;
  }

  private buildRouteURL(child: ActivatedRoute): string {
    return child.snapshot.url.map((segment) => segment.path).join('/');
  }

  private addBreadcrumbIfValid(
    child: ActivatedRoute,
    breadcrumbs: MenuItem[]
  ): void {
    const label =
      child.snapshot.data[BreadcrumbComponent.ROUTE_DATA_BREADCRUMB];
    const parentLabel =
      child.snapshot.data[BreadcrumbComponent.ROUTE_DATA_BREADCRUMB_PARENT];

    // Handle dynamic operator breadcrumbs
    if (this.isOperatorRoute(child)) {
      const operatorName = this.getOperatorName(child);
      this.addParentBreadcrumb('Recharge Configuration', breadcrumbs);
      this.addCurrentBreadcrumb(operatorName, breadcrumbs);
      return;
    }

    // Only add breadcrumb if there's a label (meaning this route should contribute to breadcrumb)
    if (label) {
      this.addParentBreadcrumb(parentLabel, breadcrumbs);
      this.addCurrentBreadcrumb(label, breadcrumbs);
    }
  }

  private addParentBreadcrumb(
    parentLabel: string,
    breadcrumbs: MenuItem[]
  ): void {
    if (
      this.isValidBreadcrumbLabel(parentLabel) &&
      !this.isLabelAlreadyAdded(parentLabel, breadcrumbs)
    ) {
      breadcrumbs.push({ label: parentLabel });
    }
  }

  private addCurrentBreadcrumb(label: string, breadcrumbs: MenuItem[]): void {
    if (
      this.isValidBreadcrumbLabel(label) &&
      !this.isLabelAlreadyAdded(label, breadcrumbs)
    ) {
      breadcrumbs.push({ label });
    }
  }

  private isValidBreadcrumbLabel(label: string): boolean {
    return label !== undefined && label !== null && label !== '';
  }

  private isLabelAlreadyAdded(label: string, breadcrumbs: MenuItem[]): boolean {
    return breadcrumbs.some((breadcrumb) => breadcrumb.label === label);
  }

  private isOperatorRoute(route: ActivatedRoute): boolean {
    const url = route.snapshot.url.map((segment) => segment.path).join('/');
    return (
      url.includes('offer/operator/') && route.snapshot.params['operatorType']
    );
  }

  private getOperatorName(route: ActivatedRoute): string {
    const operatorType = route.snapshot.params['operatorType'];
    const operatorMap: { [key: number]: string } = {
      1: 'Grameenphone',
      2: 'Banglalink',
      3: 'Robi',
      5: 'Teletalk',
      6: 'Airtel',
      13: 'Skitto',
    };

    const operatorId = Number(operatorType);
    return operatorMap[operatorId] || 'Unknown Operator';
  }
}
