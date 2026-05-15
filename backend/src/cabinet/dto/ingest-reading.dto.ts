import { IsBoolean, IsNumber, IsOptional } from 'class-validator';

export class IngestReadingDto {
  @IsNumber()
  temperature: number;

  @IsNumber()
  humidity: number;

  @IsBoolean()
  fanOn: boolean;

  @IsBoolean()
  buzzerOn: boolean;

  @IsOptional()
  @IsBoolean()
  doorOpen?: boolean;
}
