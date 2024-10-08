import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicMenuListComponent } from './dynamic-menu-list.component';

describe('DynamicMenuListComponent', () => {
  let component: DynamicMenuListComponent;
  let fixture: ComponentFixture<DynamicMenuListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicMenuListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DynamicMenuListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
