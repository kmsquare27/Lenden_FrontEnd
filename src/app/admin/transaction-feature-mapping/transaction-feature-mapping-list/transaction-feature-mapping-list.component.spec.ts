import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionFeatureMappingListComponent } from './transaction-feature-mapping-list.component';

describe('TransactionFeatureMappingListComponent', () => {
  let component: TransactionFeatureMappingListComponent;
  let fixture: ComponentFixture<TransactionFeatureMappingListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionFeatureMappingListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionFeatureMappingListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
