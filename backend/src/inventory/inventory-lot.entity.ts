import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Medication } from '../medications/medication.entity';

@Entity('inventory_lots')
export class InventoryLot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Medication, (medication) => medication.lots, { eager: true })
  @JoinColumn({ name: 'medicationId' })
  medication: Medication;

  @Column()
  medicationId: string;

  @Column({ type: 'date' })
  entryDate: string;

  @Column({ type: 'date' })
  expirationDate: string;

  @Column({ type: 'integer' })
  quantityInitial: number;

  @Column({ type: 'integer' })
  quantityCurrent: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
