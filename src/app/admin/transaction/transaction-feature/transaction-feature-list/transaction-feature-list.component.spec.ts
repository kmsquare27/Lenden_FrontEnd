import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionFeatureListComponent } from './transaction-feature-list.component';

describe('TransactionFeatureListComponent', () => {
  let component: TransactionFeatureListComponent;
  let fixture: ComponentFixture<TransactionFeatureListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionFeatureListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionFeatureListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
