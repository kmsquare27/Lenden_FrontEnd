import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillerAccountStatementComponent } from './biller-account-statement.component';

describe('BillerAccountStatementComponent', () => {
  let component: BillerAccountStatementComponent;
  let fixture: ComponentFixture<BillerAccountStatementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillerAccountStatementComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillerAccountStatementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
