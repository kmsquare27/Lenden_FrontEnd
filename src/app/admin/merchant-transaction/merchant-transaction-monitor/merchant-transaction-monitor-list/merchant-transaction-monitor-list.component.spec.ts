import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantTransactionMonitorListComponent } from './merchant-transaction-monitor-list.component';

describe('MerchantTransactionMonitorListComponent', () => {
  let component: MerchantTransactionMonitorListComponent;
  let fixture: ComponentFixture<MerchantTransactionMonitorListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantTransactionMonitorListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantTransactionMonitorListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
