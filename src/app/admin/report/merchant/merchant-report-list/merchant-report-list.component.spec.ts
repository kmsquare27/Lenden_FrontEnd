import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantReportListComponent } from './merchant-report-list.component';

describe('MerchantReportListComponent', () => {
  let component: MerchantReportListComponent;
  let fixture: ComponentFixture<MerchantReportListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantReportListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantReportListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
