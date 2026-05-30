import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Category } from '../../category/entities/category.entity';
import { Image } from '../../image/entities/image.entity';

@Entity({ name: 'products' })
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column('text')
  description: string;

  @Column('int')
  price: number;

  @Column('int', { nullable: true, name: 'sale_price' })
  salePrice: number | null;

  @ManyToOne(() => Category, (category) => category.products, {
    eager: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'category_id', referencedColumnName: 'id' })
  category: Category;

  @Column('int', { name: 'category_id', nullable: true })
  categoryId: number | null;

  @OneToMany(() => Image, (Image) => Image.product, {
    cascade: true,
    eager: true,
  })
  images: Image[];

  @Column('varchar', { nullable: true, name: 'thumbnail_url' })
  thumbnailUrl: string | null;

  @Column('text', { nullable: true })
  summary: string | null;

  @Column({ name: 'is_draft', default: true })
  isDraft: boolean;

  @Column({ name: 'pin', default: false })
  pin: boolean;
}
