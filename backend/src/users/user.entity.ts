import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { UserRole } from '../common/enums/user-role.enum';
import { InventoryMovement } from '../inventory/inventory-movement.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 120 })
  name: string;

  @Column({ unique: true, length: 120 })
  username: string;

  @Column()
  passwordHash: string;

  @Column({ type: 'text', default: UserRole.EMPLOYEE })
  role: UserRole;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => InventoryMovement, (movement) => movement.createdBy)
  movements: InventoryMovement[];
}
