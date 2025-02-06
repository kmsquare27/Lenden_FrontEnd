import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PsdReportGovernmentPaymentComponent } from './psd-report-government-payment.component';

describe('PsdReportGovernmentPaymentComponent', () => {
  let component: PsdReportGovernmentPaymentComponent;
  let fixture: ComponentFixture<PsdReportGovernmentPaymentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PsdReportGovernmentPaymentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PsdReportGovernmentPaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
