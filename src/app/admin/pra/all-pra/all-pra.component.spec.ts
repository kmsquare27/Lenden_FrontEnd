import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllPraComponent } from './all-pra.component';

describe('AllPraComponent', () => {
  let component: AllPraComponent;
  let fixture: ComponentFixture<AllPraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AllPraComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AllPraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
