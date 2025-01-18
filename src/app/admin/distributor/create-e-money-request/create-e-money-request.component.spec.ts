import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateEMoneyRequestComponent } from './create-e-money-request.component';

describe('CreateEMoneyRequestComponent', () => {
  let component: CreateEMoneyRequestComponent;
  let fixture: ComponentFixture<CreateEMoneyRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateEMoneyRequestComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateEMoneyRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
