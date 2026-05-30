import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { About } from './about.entity';

@Entity({ name: 'about_core_values' })
export class AboutCoreValue {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  title: string;

  @Column('int', { nullable: true })
  index: number | null;

  @ManyToOne(() => About, (about) => about.coreValues, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'about_id' })
  about?: About | null;
}
