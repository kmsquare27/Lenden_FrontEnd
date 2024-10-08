import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerFeedbackListComponent } from './customer-feedback-list.component';

describe('CustomerFeedbackListComponent', () => {
  let component: CustomerFeedbackListComponent;
  let fixture: ComponentFixture<CustomerFeedbackListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerFeedbackListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerFeedbackListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
