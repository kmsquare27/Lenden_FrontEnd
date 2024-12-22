import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommissionConfigListComponent } from './commission-config-list.component';

describe('CommissionConfigListComponent', () => {
  let component: CommissionConfigListComponent;
  let fixture: ComponentFixture<CommissionConfigListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CommissionConfigListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommissionConfigListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
