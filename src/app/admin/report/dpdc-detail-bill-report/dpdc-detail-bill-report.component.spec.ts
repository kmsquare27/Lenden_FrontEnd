import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DpdcDetailBillReportComponent } from './dpdc-detail-bill-report.component';

describe('DpdcDetailBillReportComponent', () => {
  let component: DpdcDetailBillReportComponent;
  let fixture: ComponentFixture<DpdcDetailBillReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DpdcDetailBillReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DpdcDetailBillReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
