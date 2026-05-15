import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('cabinet_readings')
export class CabinetReading {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('float')
  temperature: number;

  @Column('float')
  humidity: number;

  @Column({ default: false })
  fanOn: boolean;

  @Column({ default: false })
  buzzerOn: boolean;

  @Column({ default: false })
  doorOpen: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
