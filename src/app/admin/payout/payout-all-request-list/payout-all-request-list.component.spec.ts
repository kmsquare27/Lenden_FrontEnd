import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayoutAllRequestListComponent } from './payout-all-request-list.component';

describe('PayoutAllRequestListComponent', () => {
  let component: PayoutAllRequestListComponent;
  let fixture: ComponentFixture<PayoutAllRequestListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PayoutAllRequestListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PayoutAllRequestListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
