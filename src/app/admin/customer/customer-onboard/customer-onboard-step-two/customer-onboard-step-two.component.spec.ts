import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerOnboardStepTwoComponent } from './customer-onboard-step-two.component';

describe('CustomerOnboardStepTwoComponent', () => {
  let component: CustomerOnboardStepTwoComponent;
  let fixture: ComponentFixture<CustomerOnboardStepTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerOnboardStepTwoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerOnboardStepTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
