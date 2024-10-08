import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkRegistrationPendingActionComponent } from './bulk-registration-pending-action.component';

describe('BulkRegistrationPendingActionComponent', () => {
  let component: BulkRegistrationPendingActionComponent;
  let fixture: ComponentFixture<BulkRegistrationPendingActionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkRegistrationPendingActionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkRegistrationPendingActionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
