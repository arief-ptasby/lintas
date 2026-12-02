import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { ExecuteWarehousePutawayDto, FindWarehousePutawayStagingDto } from './dto/warehouse-putaway.dto';
import { WarehousePutawayService } from './warehouse-putaway.service';

@ApiTags('Warehouse Putaway')
@ApiBearerAuth('token')
@Controller('')
export class WarehousePutawayController {
  constructor(private readonly putawayService: WarehousePutawayService) {}

  @Get()
  @Permissions(PERMISSIONS.WAREHOUSE_PUTAWAY.READ)
  findStaging(@Query() query: FindWarehousePutawayStagingDto) {
    return this.putawayService.findStagingBans(query);
  }

  @Post()
  @Permissions(PERMISSIONS.WAREHOUSE_PUTAWAY.CREATE)
  execute(@Body() dto: ExecuteWarehousePutawayDto, @CurrentUser() user: JwtPayload) {
    return this.putawayService.execute(dto, user);
  }
}