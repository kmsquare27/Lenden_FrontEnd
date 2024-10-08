import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerOnboardComponent } from './customer-onboard.component';

describe('CustomerOnboardComponent', () => {
  let component: CustomerOnboardComponent;
  let fixture: ComponentFixture<CustomerOnboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerOnboardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerOnboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
