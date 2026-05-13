import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('alerts')
export class Alert {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  type: string;

  @Column({ length: 20, default: 'medium' })
  severity: string;

  @Column({ length: 255 })
  message: string;

  @Column({ type: 'simple-json', nullable: true })
  metadata?: Record<string, unknown>;

  @Column({ default: false })
  acknowledged: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
