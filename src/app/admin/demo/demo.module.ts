import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DemoRoutingModule } from './demo-routing.module';
import { PortfolioComponent } from './portfolio/portfolio.component';
import { TestComponent } from './test/test.component';


@NgModule({
  declarations: [
    PortfolioComponent,
    TestComponent
  ],
  imports: [
    CommonModule,
    DemoRoutingModule
  ]
})
export class DemoModule { }
