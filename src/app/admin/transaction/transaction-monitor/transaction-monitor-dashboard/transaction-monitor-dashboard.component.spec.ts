import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionMonitorDashboardComponent } from './transaction-monitor-dashboard.component';

describe('TransactionMonitorDashboardComponent', () => {
  let component: TransactionMonitorDashboardComponent;
  let fixture: ComponentFixture<TransactionMonitorDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionMonitorDashboardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionMonitorDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
