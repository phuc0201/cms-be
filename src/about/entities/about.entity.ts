import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { AboutCoreValue } from './about-core-value.entity';

@Entity({ name: 'abouts' })
export class About {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('text', { nullable: true })
  intro: string | null;

  @Column('text', { nullable: true })
  vision: string | null;

  @Column('text', { nullable: true })
  mission: string | null;

  @OneToMany(() => AboutCoreValue, (coreValue) => coreValue.about)
  coreValues?: AboutCoreValue[];
}
