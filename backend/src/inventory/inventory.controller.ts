import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateMovementDto } from './dto/create-movement.dto';
import { MovementType } from './enums/movement-type.enum';
import { UserRole } from '../common/enums/user-role.enum';

@Controller('inventory')
@UseGuards(JwtAuthGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('history')
  findAll() {
    return this.inventoryService.findAll();
  }

  @Get('history/medication/:medicationId')
  findByMedication(@Param('medicationId') medicationId: string) {
    return this.inventoryService.findByMedication(medicationId);
  }

  @Get('lots/:medicationId')
  findLotsByMedication(@Param('medicationId') medicationId: string) {
    return this.inventoryService.findLotsByMedication(medicationId);
  }

  @Post('entry')
  createEntry(
    @Body() dto: Omit<CreateMovementDto, 'type'>,
    @Req() request: { user: { sub: string; role: string } },
  ) {
    return this.inventoryService.createMovement(
      { ...dto, type: MovementType.ENTRY },
      request.user.sub,
      request.user.role as UserRole,
    );
  }

  @Post('exit')
  createExit(
    @Body() dto: Omit<CreateMovementDto, 'type'>,
    @Req() request: { user: { sub: string; role: string } },
  ) {
    return this.inventoryService.createMovement(
      { ...dto, type: MovementType.EXIT },
      request.user.sub,
      request.user.role as UserRole,
    );
  }

  @Post('discard-expired')
  createDiscard(
    @Body() dto: Omit<CreateMovementDto, 'type'>,
    @Req() request: { user: { sub: string; role: string } },
  ) {
    return this.inventoryService.createMovement(
      { ...dto, type: MovementType.DISCARD_EXPIRED },
      request.user.sub,
      request.user.role as UserRole,
    );
  }
}
