import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerOnboardStepThreeComponent } from './customer-onboard-step-three.component';

describe('CustomerOnboardStepThreeComponent', () => {
  let component: CustomerOnboardStepThreeComponent;
  let fixture: ComponentFixture<CustomerOnboardStepThreeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerOnboardStepThreeComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerOnboardStepThreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
