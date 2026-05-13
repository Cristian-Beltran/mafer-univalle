import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { InventoryMovement } from '../inventory/inventory-movement.entity';
import { InventoryLot } from '../inventory/inventory-lot.entity';

@Entity('medications')
export class Medication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 180 })
  name: string;

  @Column({ unique: true, length: 120 })
  barcode: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ default: 'unidad', length: 60 })
  unit: string;

  @Column({ type: 'integer', default: 0 })
  stockCurrent: number;

  @Column({ type: 'date', nullable: true })
  lastExpirationDate?: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => InventoryMovement, (movement) => movement.medication)
  movements: InventoryMovement[];

  @OneToMany(() => InventoryLot, (lot) => lot.medication)
  lots: InventoryLot[];
}
