import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard } from '@core';

import { RolesComponent } from './roles';
import { UserDetailPageComponent } from './users/detail/user-detail-page.component';
import { UserFormPageComponent } from './users/form/user-form-page.component';
import { UsersComponent } from './users/users.component';

export const usersRoutes: Routes = [
  {
    path: 'users',
    component: UsersComponent,
    canActivate: [permissionGuard(PERMISSIONS.USER_MANAGEMENT.USERS.READ)],
    data: { title: 'Users' },
  },
  {
    path: 'users/new',
    component: UserFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.USER_MANAGEMENT.USERS.CREATE)],
    data: { title: 'Add User' },
  },
  {
    path: 'users/:id/edit',
    component: UserFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.USER_MANAGEMENT.USERS.UPDATE)],
    data: { title: 'Edit User' },
  },
  {
    path: 'users/:id',
    component: UserDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.USER_MANAGEMENT.USERS.READ)],
    data: { title: 'User Detail' },
  },
  {
    path: 'roles',
    component: RolesComponent,
    canActivate: [permissionGuard(PERMISSIONS.USER_MANAGEMENT.ROLES.READ)],
    data: { title: 'Roles' },
  },
];
