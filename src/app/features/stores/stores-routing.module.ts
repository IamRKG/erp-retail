import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { StoreListComponent } from './components/store-list/store-list.component';
import { StoreDetailComponent } from './components/store-detail/store-detail.component';
import { StoreFormComponent } from './components/store-form/store-form.component';
import { AuthGuard } from '../../core/guards/auth.guard';
import { UserRole } from '../../core/models/user.model';

const routes: Routes = [
  {
    path: '',
    component: StoreListComponent
  },
  {
    path: 'new',
    component: StoreFormComponent
  },
  {
    path: ':id',
    component: StoreDetailComponent
  },
  {
    path: ':id/edit',
    component: StoreFormComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StoresRoutingModule { }
