import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefundableComponent } from './refundable.component';

describe('RefundableComponent', () => {
  let component: RefundableComponent;
  let fixture: ComponentFixture<RefundableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RefundableComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RefundableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
