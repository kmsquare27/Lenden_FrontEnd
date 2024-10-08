import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkApprovedActionsComponent } from './bulk-approved-actions.component';

describe('BulkApprovedActionsComponent', () => {
  let component: BulkApprovedActionsComponent;
  let fixture: ComponentFixture<BulkApprovedActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkApprovedActionsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkApprovedActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
