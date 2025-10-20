import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerCareManagementComponent } from './customer-care-management.component';

describe('CustomerCareManagementComponent', () => {
  let component: CustomerCareManagementComponent;
  let fixture: ComponentFixture<CustomerCareManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerCareManagementComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerCareManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
