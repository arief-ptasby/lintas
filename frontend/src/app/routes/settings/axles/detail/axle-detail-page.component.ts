import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AddAxlePosition,
  AxleDetail,
  AxlesService,
  PERMISSIONS,
  SessionService,
  POSITION_TYPE_OPTIONS,
  countPrimaryPositions,
  countSparePositions,
  injectAxleDetailQuery,
  isSparePositionType,
  mutationErrorMessage,
  parseRouteId,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasAxleChassisVisualComponent, LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation, QueryClient } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-axle-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SHARED_IMPORTS,
    PageHeaderModule,
    LintasSelectComponent,
    LintasAxleChassisVisualComponent,
  ],
  templateUrl: './axle-detail-page.component.html',
  styleUrls: ['./axle-detail-page.component.less'],
})
export class AxleDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly axlesService = inject(AxlesService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly queryClient = inject(QueryClient);
  private readonly session = inject(SessionService);

  readonly axleId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly axleQuery = injectAxleDetailQuery(() => this.axleId());
  readonly canUpdate = computed(() => this.session.hasPermission(PERMISSIONS.AXLES.UPDATE));
  readonly positionTypeOptions = [...POSITION_TYPE_OPTIONS];

  positionModalVisible = false;

  positionForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    type: ['Cadangan' as AddAxlePosition['type'], [Validators.required]],
  });

  constructor() {
    effect(() => {
      const axle = this.axleQuery.data();
      if (axle) {
        this.cdr.markForCheck();
      }
    });
  }

  get axle(): AxleDetail | undefined {
    return this.axleQuery.data();
  }

  readonly addPositionMutation = injectMutation(() => ({
    mutationFn: async () => {
      const id = this.axleId();
      if (!id) throw new Error('Invalid axle id');

      const raw = this.positionForm.getRawValue();
      const payload: AddAxlePosition = {
        name: raw.name.trim().toUpperCase(),
        type: raw.type,
      };
      return lastValueFrom(this.axlesService.addPosition(id, payload));
    },
    onSuccess: () => {
      this.msg.success('Posisi ban berhasil ditambahkan');
      this.positionForm.reset({ type: 'Cadangan' });
      this.positionModalVisible = false;
      this.queryClient.invalidateQueries({ queryKey: ['axles'] });
      this.cdr.markForCheck();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menambahkan posisi ban'));
    },
  }));

  readonly removePositionMutation = injectMutation(() => ({
    mutationFn: (name: string) => {
      const id = this.axleId();
      if (!id) throw new Error('Invalid axle id');
      return lastValueFrom(this.axlesService.removePosition(id, name));
    },
    onSuccess: () => {
      this.msg.success('Posisi ban berhasil dihapus');
      this.queryClient.invalidateQueries({ queryKey: ['axles'] });
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus posisi ban'));
    },
  }));

  countPrimary(positions = this.axle?.tire_positions ?? []): number {
    return countPrimaryPositions(positions);
  }

  countSpare(positions = this.axle?.tire_positions ?? []): number {
    return countSparePositions(positions);
  }

  isSpareType(type: AddAxlePosition['type']): boolean {
    return isSparePositionType(type);
  }

  openPositionModal(): void {
    this.positionForm.reset({ type: 'Cadangan' });
    this.positionModalVisible = true;
  }

  closePositionModal(): void {
    this.positionModalVisible = false;
  }

  submitPosition(): void {
    if (this.positionForm.invalid) {
      Object.values(this.positionForm.controls).forEach((control) => {
        control.markAsDirty();
        control.updateValueAndValidity();
      });
      return;
    }
    this.addPositionMutation.mutate();
  }

  removePosition(name: string): void {
    this.removePositionMutation.mutate(name);
  }

  back(): void {
    this.router.navigate(['/axles']);
  }

  edit(): void {
    const id = this.axleId();
    if (id) {
      this.router.navigate(['/axles', id, 'edit']);
    }
  }
}
