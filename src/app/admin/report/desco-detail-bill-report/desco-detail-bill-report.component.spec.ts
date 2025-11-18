import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DescoDetailBillReportComponent } from './desco-detail-bill-report.component';

describe('DescoDetailBillReportComponent', () => {
  let component: DescoDetailBillReportComponent;
  let fixture: ComponentFixture<DescoDetailBillReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DescoDetailBillReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DescoDetailBillReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
