import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GenerateQrListComponent } from './generate-qr-list/generate-qr-list.component';

const routes: Routes = [
  {
    path: '',
    component: GenerateQrListComponent,
    data: { breadcrumb: 'Generate QR' },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GenerateQrRoutingModule {}
