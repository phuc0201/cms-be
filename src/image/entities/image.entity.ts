import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Product } from '../../product/entities/product.entity';

@Entity({ name: 'images' })
export class Image {
  @PrimaryColumn('uuid')
  id: string;

  @Column()
  url: string;

  @Column({ name: 'file_path' })
  filePath: string;

  @Column({ length: 20, default: 'product' })
  scope:
    | 'product'
    | 'prod-thumb'
    | 'prod-desc'
    | 'site-config'
    | 'blog'
    | 'blog-thumb'
    | 'manu-process'
    | 'policy'
    | '';

  @ManyToOne(() => Product, (product) => product.images, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'product_id' })
  product: Product | null;

  @Column('int', { name: 'product_id', nullable: true })
  productId: number | null;

  @Column('int', { name: 'blog_id', nullable: true })
  blogId: number | null;

  @Column('int', { name: 'policy_id', nullable: true })
  policyId: number | null;

  @Column('varchar', { name: 'site_config_id', nullable: true })
  siteConfigId: string | null;

  @Column('varchar', { nullable: true })
  alt: string | null;

  @Column('int', { nullable: true })
  index: number | null;

  @Column({ default: true })
  active: boolean;

  @Column({ default: false })
  deleted: boolean;
}
