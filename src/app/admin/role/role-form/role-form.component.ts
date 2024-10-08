import { TempRequestService } from './../../../core/services/temp-request.service';
import { HttpResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { finalize, Observable } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';

import { IRole, NewRole } from '../role.model';
import { RoleService } from '../role.service';

type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IRole for edit and NewRoleFormGroupInput for create.
 */
type RoleFormGroupInput = IRole | PartialWithRequiredKeyOf<NewRole>;

type RoleFormDefaults = Pick<NewRole, 'id'>;

type RoleFormGroupContent = {
  id: FormControl<IRole['id'] | NewRole['id']>;
  name: FormControl<IRole['name']>;
  isActive: FormControl<IRole['isActive']>;
};

export type RoleFormGroup = FormGroup<RoleFormGroupContent>;


@Component({
  selector: 'app-role-form',
  templateUrl: './role-form.component.html',
  styleUrls: ['./role-form.component.scss']
})
export class RoleFormComponent {

  editForm: RoleFormGroup = this.createRoleFormGroup();

  roleForm: FormGroup | null = null;
  role: any = null;
  isSaving = false;
  isEditMode = false;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    private roleService: RoleService,
    private tempRequestService: TempRequestService
  ) { }

  ngOnInit(): void {
    const roleId = this.activatedRoute.snapshot.params['id'] || null;
    if (roleId !== null) {
      this.getDetails(roleId);
      this.isEditMode = true;
    }
  }

  getDetails(id: string | any): void {
    this.roleService.find(id)
      .subscribe({
        next: (res: any) => {
          console.log(res);

          this.role = res.body.data;
          console.log(this.role);

          this.updateForm(this.role as any);
        },
        error: (err: any) => console.log(err)
      })
  }

  createRoleFormGroup(role: RoleFormGroupInput = { id: null, isActive: true }): RoleFormGroup {
    const roleRawValue = {
      ...this.getFormDefaults(),
      ...role,
    };
    return new FormGroup<RoleFormGroupContent>({
      id: new FormControl(
        { value: roleRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),
      name: new FormControl(roleRawValue.name || '', { validators: [Validators.required, Validators.pattern(/^(\s+\S+\s*)*(?!\s).*$/), Validators.maxLength(50), Validators.minLength(3)] }),
      isActive: new FormControl(roleRawValue.isActive),
    });
  }

  get roleFormControls() {
    return this.roleForm?.controls;
  }

  loadData() {
    this.previousData = {
      roleName: this.role?.name,
      isActive: this.role?.isActive,
    };

    this.updatedData = {
      roleName: this.editForm?.value.name,
      isActive: this.editForm?.value.isActive,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  submit(): void {
    this.loadData();
    this.isSaving = true;
    const role = this.getRole(this.editForm);
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);
      
      if(this.remarksDetails.startsWith('F')) {
        this.subscribeToSaveResponse(this.roleService.update(role, this.displayData, this.remarksDetails));
      } else {
        this.alertService.showCommonAlertMessage("You haven't made any changes");
      }
    } else {
      this.remarksDetails = "New data has been created";
      this.subscribeToSaveResponse(this.roleService.create(role, this.displayData, this.remarksDetails));
    }
  }

  getRole(form: RoleFormGroup): IRole | NewRole {
    return form.getRawValue() as IRole | NewRole;
  }

  protected subscribeToSaveResponse(result: Observable<HttpResponse<any>>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: (res: any) => this.onSaveSuccess(res.body.responseMessage, res.body.responseCode),
      error: (err) => this.onSaveError(err.error.responseMessage, err.error.responseCode),
    });
  }

  protected onSaveSuccess(message: string, code: string): void {
    this.alertService.showCommonAlertMessage(message, code);
    this.previousState();
  }

  protected onSaveError(message: string, code: string): void {
    this.alertService.showCommonAlertMessage(message, code);
  }

  protected onSaveFinalize(): void {
    this.isSaving = false;
  }

  resetForm(form: RoleFormGroup, role: RoleFormGroupInput): void {
    const roleRawValue = { ...this.getFormDefaults(), ...role };
    form.reset(
      {
        ...roleRawValue,
        id: { value: roleRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }


  private getFormDefaults(): RoleFormDefaults {
    return {
      id: null,
    };
  }


  protected updateForm(role: IRole): void {
    this.role = role;
    this.resetForm(this.editForm, role);
  }

  previousState(): void {
    window.history.back();
  }

}
