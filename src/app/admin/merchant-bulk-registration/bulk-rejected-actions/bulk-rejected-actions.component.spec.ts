import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkRejectedActionsComponent } from './bulk-rejected-actions.component';

describe('BulkRejectedActionsComponent', () => {
  let component: BulkRejectedActionsComponent;
  let fixture: ComponentFixture<BulkRejectedActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkRejectedActionsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkRejectedActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
