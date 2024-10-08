import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerActivityLogComponent } from './customer-activity-log.component';

describe('CustomerActivityLogComponent', () => {
  let component: CustomerActivityLogComponent;
  let fixture: ComponentFixture<CustomerActivityLogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerActivityLogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerActivityLogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
