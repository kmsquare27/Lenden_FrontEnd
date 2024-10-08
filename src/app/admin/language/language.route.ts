import { LanguageFormComponent } from "./language-form/language-form.component";
import { LanguageListComponent } from "./language-list/language-list.component";

export const LANGUAGE_ROUTES = [
  {
    path: ':type',
    component: LanguageListComponent
  },
  {
    path: ':type/create',
    component: LanguageFormComponent
  },
  {
    path: ':type/edit/:id',
    component: LanguageFormComponent
  }
]