import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerReportDetailsComponent } from './customer-report-details.component';

describe('CustomerReportDetailsComponent', () => {
  let component: CustomerReportDetailsComponent;
  let fixture: ComponentFixture<CustomerReportDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerReportDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerReportDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
