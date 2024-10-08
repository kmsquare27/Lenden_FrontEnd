import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerOnboardStepFourComponent } from './customer-onboard-step-four.component';

describe('CustomerOnboardStepFourComponent', () => {
  let component: CustomerOnboardStepFourComponent;
  let fixture: ComponentFixture<CustomerOnboardStepFourComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerOnboardStepFourComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerOnboardStepFourComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
