import { AbstractControl, ValidationErrors } from '@angular/forms';

//username can't contain whitespace validation
export class UsernameValidator {
  static cannotContainSpace(control: AbstractControl): ValidationErrors | null {
    if ((control?.value as string)?.indexOf(' ') >= 0) {
      return { cannotContainSpace: true };
    }
    return null;
  }
}

//empty space validation
export class WhiteSpaceValidator {
  static cannotContainOnlySpace(
    control: AbstractControl
  ): ValidationErrors | null {
    if ((control?.value as string)?.trim() == '') {
      return { cannotContainOnlySpace: true };
    }
    return null;
  }
  static cannotContainSpaceInBewteenText(
    control: AbstractControl
  ): ValidationErrors | null {
    if ((control?.value as string)?.indexOf(' ') >= 0) {
      return { cannotContainSpace: true };
    }
    return null;
  }
}
