import { Routes } from '@nestjs/core';
import { BeritaAcaraModule } from './berita-acara.module';

export const berita_acara: Routes = [
  {
    path: 'berita-acara',
    module: BeritaAcaraModule,
  },
];
