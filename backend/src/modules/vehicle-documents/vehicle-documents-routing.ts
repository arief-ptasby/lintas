import { Routes } from '@nestjs/core';
import { VehicleDocumentsModule } from './vehicle-documents.module';

export const vehicle_documents: Routes = [
  {
    path: 'vehicle-documents',
    module: VehicleDocumentsModule,
  },
];
