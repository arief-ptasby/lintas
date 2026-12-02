import { Global, Module } from '@nestjs/common';
import { PrismaPaginationService } from './prisma-pagination.service';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService, PrismaPaginationService],
  exports: [PrismaService, PrismaPaginationService],
})
export class PrismaModule {}
