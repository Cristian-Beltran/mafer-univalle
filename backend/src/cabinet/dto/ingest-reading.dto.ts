import { IsBoolean, IsNumber } from 'class-validator';

export class IngestReadingDto {
  @IsNumber()
  temperature: number;

  @IsNumber()
  humidity: number;

  @IsBoolean()
  fanOn: boolean;

  @IsBoolean()
  buzzerOn: boolean;
}
