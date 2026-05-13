import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { MovementType } from '../enums/movement-type.enum';

export class CreateMovementDto {
  @IsString()
  medicationId: string;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsOptional()
  @IsDateString()
  expirationDate?: string;

  @IsOptional()
  @IsString()
  lotId?: string;

  @IsOptional()
  @IsString()
  note?: string;

  @IsEnum(MovementType)
  type: MovementType;
}
