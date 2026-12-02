import { Module } from '@nestjs/common';
import { BeritaAcaraModule } from '../berita-acara/berita-acara.module';
import { RotasiController } from './rotasi.controller';
import { RotasiStorageService } from './rotasi-storage.service';
import { RotasiService } from './rotasi.service';

@Module({
  imports: [BeritaAcaraModule],
  controllers: [RotasiController],
  providers: [RotasiService, RotasiStorageService],
  exports: [RotasiService],
})
export class RotasiModule {}
