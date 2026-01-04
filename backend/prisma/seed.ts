import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Admin user
  const hashedPassword = await bcrypt.hash('Admin123!', 10);
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: Role.ADMIN,
    },
  });

  console.log('Admin user created:', adminUser.email);

  // Categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'erkek' },
      update: {},
      create: { name: 'Erkek', slug: 'erkek' },
    }),
    prisma.category.upsert({
      where: { slug: 'kadin' },
      update: {},
      create: { name: 'Kadın', slug: 'kadin' },
    }),
    prisma.category.upsert({
      where: { slug: 'cocuk' },
      update: {},
      create: { name: 'Çocuk', slug: 'cocuk' },
    }),
  ]);

  console.log('Categories created:', categories.length);

  // Subcategories
  const subCategories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'erkek-tisort' },
      update: {},
      create: { name: 'Tişört', slug: 'erkek-tisort', parentId: categories[0].id },
    }),
    prisma.category.upsert({
      where: { slug: 'erkek-pantolon' },
      update: {},
      create: { name: 'Pantolon', slug: 'erkek-pantolon', parentId: categories[0].id },
    }),
    prisma.category.upsert({
      where: { slug: 'kadin-elbise' },
      update: {},
      create: { name: 'Elbise', slug: 'kadin-elbise', parentId: categories[1].id },
    }),
    prisma.category.upsert({
      where: { slug: 'kadin-bluz' },
      update: {},
      create: { name: 'Bluz', slug: 'kadin-bluz', parentId: categories[1].id },
    }),
  ]);

  console.log('Subcategories created:', subCategories.length);

  // Products with variants
  const products = [
    {
      name: 'Basic Beyaz Tişört',
      slug: 'basic-beyaz-tisort',
      description: 'Rahat kesim, %100 pamuk beyaz tişört',
      categoryId: subCategories[0].id,
      variants: [
        { sku: 'BWT-S-WHITE', size: 'S', color: 'Beyaz', price: 199.99, stock: 50 },
        { sku: 'BWT-M-WHITE', size: 'M', color: 'Beyaz', price: 199.99, stock: 100 },
        { sku: 'BWT-L-WHITE', size: 'L', color: 'Beyaz', price: 199.99, stock: 75 },
        { sku: 'BWT-XL-WHITE', size: 'XL', color: 'Beyaz', price: 199.99, stock: 30 },
      ],
    },
    {
      name: 'Slim Fit Siyah Tişört',
      slug: 'slim-fit-siyah-tisort',
      description: 'Slim fit kesim, premium kalite siyah tişört',
      categoryId: subCategories[0].id,
      variants: [
        { sku: 'SFT-S-BLACK', size: 'S', color: 'Siyah', price: 249.99, stock: 40 },
        { sku: 'SFT-M-BLACK', size: 'M', color: 'Siyah', price: 249.99, stock: 80 },
        { sku: 'SFT-L-BLACK', size: 'L', color: 'Siyah', price: 249.99, stock: 60 },
      ],
    },
    {
      name: 'Klasik Kot Pantolon',
      slug: 'klasik-kot-pantolon',
      description: 'Klasik kesim, yüksek kalite denim pantolon',
      categoryId: subCategories[1].id,
      variants: [
        { sku: 'KKP-30-BLUE', size: '30', color: 'Mavi', price: 449.99, stock: 25 },
        { sku: 'KKP-32-BLUE', size: '32', color: 'Mavi', price: 449.99, stock: 45 },
        { sku: 'KKP-34-BLUE', size: '34', color: 'Mavi', price: 449.99, stock: 35 },
        { sku: 'KKP-36-BLUE', size: '36', color: 'Mavi', price: 449.99, stock: 20 },
      ],
    },
    {
      name: 'Slim Fit Chino Pantolon',
      slug: 'slim-fit-chino-pantolon',
      description: 'Slim fit chino pantolon, şık ve rahat',
      categoryId: subCategories[1].id,
      variants: [
        { sku: 'SFC-30-BEIGE', size: '30', color: 'Bej', price: 399.99, stock: 30 },
        { sku: 'SFC-32-BEIGE', size: '32', color: 'Bej', price: 399.99, stock: 50 },
        { sku: 'SFC-30-NAVY', size: '30', color: 'Lacivert', price: 399.99, stock: 25 },
        { sku: 'SFC-32-NAVY', size: '32', color: 'Lacivert', price: 399.99, stock: 40 },
      ],
    },
    {
      name: 'Yazlık Midi Elbise',
      slug: 'yazlik-midi-elbise',
      description: 'Hafif kumaş, çiçek desenli yazlık elbise',
      categoryId: subCategories[2].id,
      variants: [
        { sku: 'YME-S-FLORAL', size: 'S', color: 'Çiçekli', price: 599.99, stock: 20 },
        { sku: 'YME-M-FLORAL', size: 'M', color: 'Çiçekli', price: 599.99, stock: 35 },
        { sku: 'YME-L-FLORAL', size: 'L', color: 'Çiçekli', price: 599.99, stock: 25 },
      ],
    },
    {
      name: 'Saten Gece Elbisesi',
      slug: 'saten-gece-elbisesi',
      description: 'Zarif saten kumaş, özel geceler için',
      categoryId: subCategories[2].id,
      variants: [
        { sku: 'SGE-S-BLACK', size: 'S', color: 'Siyah', price: 1299.99, stock: 10 },
        { sku: 'SGE-M-BLACK', size: 'M', color: 'Siyah', price: 1299.99, stock: 15 },
        { sku: 'SGE-S-RED', size: 'S', color: 'Kırmızı', price: 1299.99, stock: 8 },
        { sku: 'SGE-M-RED', size: 'M', color: 'Kırmızı', price: 1299.99, stock: 12 },
      ],
    },
    {
      name: 'Şifon Bluz',
      slug: 'sifon-bluz',
      description: 'Hafif şifon kumaş, zarif kesim bluz',
      categoryId: subCategories[3].id,
      variants: [
        { sku: 'SB-S-WHITE', size: 'S', color: 'Beyaz', price: 349.99, stock: 40 },
        { sku: 'SB-M-WHITE', size: 'M', color: 'Beyaz', price: 349.99, stock: 55 },
        { sku: 'SB-L-WHITE', size: 'L', color: 'Beyaz', price: 349.99, stock: 35 },
      ],
    },
    {
      name: 'V Yaka Triko Bluz',
      slug: 'v-yaka-triko-bluz',
      description: 'Yumuşak triko, v yaka şık bluz',
      categoryId: subCategories[3].id,
      variants: [
        { sku: 'VTB-S-PINK', size: 'S', color: 'Pembe', price: 299.99, stock: 30 },
        { sku: 'VTB-M-PINK', size: 'M', color: 'Pembe', price: 299.99, stock: 45 },
        { sku: 'VTB-S-GRAY', size: 'S', color: 'Gri', price: 299.99, stock: 25 },
        { sku: 'VTB-M-GRAY', size: 'M', color: 'Gri', price: 299.99, stock: 40 },
      ],
    },
    {
      name: 'Oversize Hoodie',
      slug: 'oversize-hoodie',
      description: 'Rahat oversize kesim, kapşonlu sweatshirt',
      categoryId: subCategories[0].id,
      variants: [
        { sku: 'OH-M-BLACK', size: 'M', color: 'Siyah', price: 449.99, stock: 60 },
        { sku: 'OH-L-BLACK', size: 'L', color: 'Siyah', price: 449.99, stock: 80 },
        { sku: 'OH-XL-BLACK', size: 'XL', color: 'Siyah', price: 449.99, stock: 50 },
        { sku: 'OH-M-GRAY', size: 'M', color: 'Gri', price: 449.99, stock: 45 },
        { sku: 'OH-L-GRAY', size: 'L', color: 'Gri', price: 449.99, stock: 55 },
      ],
    },
    {
      name: 'Denim Ceket',
      slug: 'denim-ceket',
      description: 'Klasik denim ceket, her kombine uyumlu',
      categoryId: subCategories[0].id,
      variants: [
        { sku: 'DC-S-BLUE', size: 'S', color: 'Mavi', price: 699.99, stock: 20 },
        { sku: 'DC-M-BLUE', size: 'M', color: 'Mavi', price: 699.99, stock: 35 },
        { sku: 'DC-L-BLUE', size: 'L', color: 'Mavi', price: 699.99, stock: 30 },
        { sku: 'DC-S-BLACK', size: 'S', color: 'Siyah', price: 699.99, stock: 15 },
        { sku: 'DC-M-BLACK', size: 'M', color: 'Siyah', price: 699.99, stock: 25 },
      ],
    },
  ];

  for (const productData of products) {
    const { variants, ...product } = productData;
    
    const existingProduct = await prisma.product.findUnique({
      where: { slug: product.slug },
    });

    if (!existingProduct) {
      const createdProduct = await prisma.product.create({
        data: {
          ...product,
          variants: {
            create: variants,
          },
        },
      });
      console.log('Product created:', createdProduct.name);
    } else {
      console.log('Product already exists:', product.name);
    }
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
