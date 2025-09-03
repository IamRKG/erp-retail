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
    component: StoreListComponent,
    canActivate: [AuthGuard],
    data: { roles: [UserRole.ADMIN, UserRole.REGIONAL_MANAGER, UserRole.STORE_MANAGER] }
  },
  {
    path: 'new',
    component: StoreFormComponent,
    canActivate: [AuthGuard],
    data: { roles: [UserRole.ADMIN, UserRole.REGIONAL_MANAGER] }
  },
  {
    path: ':id',
    component: StoreDetailComponent,
    canActivate: [AuthGuard],
    data: { roles: [UserRole.ADMIN, UserRole.REGIONAL_MANAGER, UserRole.STORE_MANAGER] }
  },
  {
    path: ':id/edit',
    component: StoreFormComponent,
    canActivate: [AuthGuard],
    data: { roles: [UserRole.ADMIN, UserRole.REGIONAL_MANAGER] }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StoresRoutingModule { }
