import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Medication } from '../medications/medication.entity';
import { User } from '../users/user.entity';
import { MovementType } from './enums/movement-type.enum';
import { InventoryLot } from './inventory-lot.entity';

@Entity('inventory_movements')
export class InventoryMovement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  type: MovementType;

  @Column({ type: 'integer' })
  quantity: number;

  @Column({ type: 'date', nullable: true })
  entryDate?: string;

  @Column({ type: 'date' })
  expirationDate: string;

  @Column({ nullable: true })
  note?: string;

  @ManyToOne(() => InventoryLot, { eager: true, nullable: true })
  @JoinColumn({ name: 'lotId' })
  lot?: InventoryLot;

  @Column({ nullable: true })
  lotId?: string;

  @ManyToOne(() => Medication, (medication) => medication.movements, { eager: true })
  @JoinColumn({ name: 'medicationId' })
  medication: Medication;

  @Column()
  medicationId: string;

  @ManyToOne(() => User, (user) => user.movements, { eager: true })
  @JoinColumn({ name: 'createdByUserId' })
  createdBy: User;

  @Column()
  createdByUserId: string;

  @CreateDateColumn()
  createdAt: Date;
}
