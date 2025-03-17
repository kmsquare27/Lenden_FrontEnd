import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PraListBaseComponent } from './pra-list-base.component';

describe('PraListBaseComponent', () => {
  let component: PraListBaseComponent;
  let fixture: ComponentFixture<PraListBaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PraListBaseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PraListBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
