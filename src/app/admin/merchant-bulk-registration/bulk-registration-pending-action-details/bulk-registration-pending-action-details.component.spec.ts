import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkRegistrationPendingActionDetailsComponent } from './bulk-registration-pending-action-details.component';

describe('BulkRegistrationPendingActionDetailsComponent', () => {
  let component: BulkRegistrationPendingActionDetailsComponent;
  let fixture: ComponentFixture<BulkRegistrationPendingActionDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkRegistrationPendingActionDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkRegistrationPendingActionDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
