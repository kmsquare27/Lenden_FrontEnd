import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommissionConfigFormComponent } from './commission-config-form.component';

describe('CommissionConfigFormComponent', () => {
  let component: CommissionConfigFormComponent;
  let fixture: ComponentFixture<CommissionConfigFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CommissionConfigFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommissionConfigFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
