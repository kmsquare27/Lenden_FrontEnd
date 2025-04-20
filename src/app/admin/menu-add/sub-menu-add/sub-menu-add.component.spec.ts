import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubMenuAddComponent } from './sub-menu-add.component';

describe('SubMenuAddComponent', () => {
  let component: SubMenuAddComponent;
  let fixture: ComponentFixture<SubMenuAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SubMenuAddComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubMenuAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
