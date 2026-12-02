import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import { CreateUser, UpdateUser, User } from '../../models/user-management/user.model';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'user-management/users';

  get(id: number) {
    return this.http.get<User>(`${this.base}/${id}`);
  }

  create(data: CreateUser) {
    return this.http.post<User>(this.base, data);
  }

  update(id: number, data: UpdateUser) {
    return this.http.patch<User>(`${this.base}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }
}
