import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantTransactionMonitorDetailsComponent } from './merchant-transaction-monitor-details.component';

describe('MerchantTransactionMonitorDetailsComponent', () => {
  let component: MerchantTransactionMonitorDetailsComponent;
  let fixture: ComponentFixture<MerchantTransactionMonitorDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantTransactionMonitorDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantTransactionMonitorDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
