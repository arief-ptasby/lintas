import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  injectVehicleDocumentDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  PERMISSIONS,
  SessionService,
  VehicleDocumentsService,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-vehicle-document-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule],
  templateUrl: './vehicle-document-detail-page.component.html',
  styleUrls: ['./vehicle-document-detail-page.component.less'],
})
export class VehicleDocumentDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly vehicleDocumentsService = inject(VehicleDocumentsService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');
  readonly docId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly docQuery = injectVehicleDocumentDetailQuery(() => this.docId());

  readonly canUpdate = computed(() =>
    this.session.hasPermission(PERMISSIONS.VEHICLE_DOCUMENTS.UPDATE),
  );
  readonly canDelete = computed(() =>
    this.session.hasPermission(PERMISSIONS.VEHICLE_DOCUMENTS.DELETE),
  );

  get doc() {
    return this.docQuery.data();
  }

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.vehicleDocumentsService.delete(id)),
    onSuccess: () => {
      this.msg.success('Dokumen berhasil dihapus');
      this.router.navigate(['/vehicle-documents']);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus dokumen'));
    },
  }));

  formatDate(value: string | null | undefined): string {
    if (!value) return '-';
    return new Date(value).toLocaleDateString('id-ID');
  }

  edit(): void {
    const id = this.docId();
    if (id) this.router.navigate(['/vehicle-documents', id, 'edit']);
  }

  remove(): void {
    const id = this.docId();
    if (id) this.deleteMutation.mutate(id);
  }

  back(): void {
    this.router.navigate(['/vehicle-documents']);
  }
}
