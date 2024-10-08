import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerPinResetComponent } from './customer-pin-reset.component';

describe('CustomerPinResetComponent', () => {
  let component: CustomerPinResetComponent;
  let fixture: ComponentFixture<CustomerPinResetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerPinResetComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerPinResetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
