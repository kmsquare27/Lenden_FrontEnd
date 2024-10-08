import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionFeatureFormComponent } from './transaction-feature-form.component';

describe('TransactionFeatureFormComponent', () => {
  let component: TransactionFeatureFormComponent;
  let fixture: ComponentFixture<TransactionFeatureFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionFeatureFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionFeatureFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
