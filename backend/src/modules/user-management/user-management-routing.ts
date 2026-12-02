import { Routes } from '@nestjs/core';
import { PermissionsModule } from './permissions/permissions.module';
import { RolesModule } from './roles/roles.module';
import { UserManagementModule } from './user-management.module';
import { UsersModule } from './users/users.module';

export const user_management: Routes = [
  {
    path: 'user-management',
    module: UserManagementModule,
    children: [
      {
        path: 'users',
        module: UsersModule,
      },
      {
        path: 'roles',
        module: RolesModule,
      },
      {
        path: 'permissions',
        module: PermissionsModule,
      },
    ],
  },
];
