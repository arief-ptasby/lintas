import { Module } from '@nestjs/common';
import { BeritaAcaraModule } from '../berita-acara/berita-acara.module';
import { MutasiModule } from '../mutasi/mutasi.module';
import { VulkanisirModule } from '../vulkanisir/vulkanisir.module';
import { TireVisualCheckController } from './tire-visual-check.controller';
import { TireVisualCheckStorageService } from './tire-visual-check-storage.service';
import { TireVisualCheckService } from './tire-visual-check.service';
import { TvcFollowUpService } from './tvc-follow-up.service';

@Module({
  imports: [BeritaAcaraModule, MutasiModule, VulkanisirModule],
  controllers: [TireVisualCheckController],
  providers: [TireVisualCheckService, TireVisualCheckStorageService, TvcFollowUpService],
  exports: [TireVisualCheckService, TvcFollowUpService],
})
export class TireVisualCheckModule {}
