import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantReportDetailsComponent } from './merchant-report-details.component';

describe('MerchantReportDetailsComponent', () => {
  let component: MerchantReportDetailsComponent;
  let fixture: ComponentFixture<MerchantReportDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantReportDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantReportDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
