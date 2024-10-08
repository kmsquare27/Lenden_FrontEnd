import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerOnboardStepOneComponent } from './customer-onboard-step-one.component';

describe('CustomerOnboardStepOneComponent', () => {
  let component: CustomerOnboardStepOneComponent;
  let fixture: ComponentFixture<CustomerOnboardStepOneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerOnboardStepOneComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerOnboardStepOneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
