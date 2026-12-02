import { Module } from '@nestjs/common';
import { TireTransactionBaHelper } from '../../common/helpers/tire-transaction-ba.helper';
import { BeritaAcaraModule } from '../berita-acara/berita-acara.module';
import { MutasiController } from './mutasi.controller';
import { MutasiStorageService } from './mutasi-storage.service';
import { MutasiService } from './mutasi.service';

@Module({
  imports: [BeritaAcaraModule],
  controllers: [MutasiController],
  providers: [MutasiService, MutasiStorageService, TireTransactionBaHelper],
  exports: [MutasiService],
})
export class MutasiModule {}
