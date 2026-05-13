import { IsObject, IsString } from 'class-validator';

export class PublishCommandDto {
  @IsString()
  topic: string;

  @IsObject()
  payload: Record<string, unknown>;
}
