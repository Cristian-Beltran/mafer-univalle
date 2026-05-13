import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { CabinetService } from './cabinet.service';
import { IngestReadingDto } from './dto/ingest-reading.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('cabinet')
export class CabinetController {
  constructor(private readonly cabinetService: CabinetService) {}

  @Post('ingest')
  ingest(@Body() ingestReadingDto: IngestReadingDto) {
    return this.cabinetService.ingestReading(ingestReadingDto);
  }

  @Get('readings')
  @UseGuards(JwtAuthGuard)
  findReadings(@Query('from') from?: string, @Query('to') to?: string) {
    return this.cabinetService.findReadings(from, to);
  }
}
