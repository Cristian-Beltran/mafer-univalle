import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { PublishCommandDto } from './dto/publish-command.dto';
import { MqttService } from './mqtt.service';

@Controller('mqtt')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class MqttController {
  constructor(private readonly mqttService: MqttService) {}

  @Post('publish')
  publish(@Body() dto: PublishCommandDto) {
    return this.mqttService.publishCommand(dto.topic, dto.payload);
  }
}
