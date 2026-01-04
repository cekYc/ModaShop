const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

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
      role: 'ADMIN',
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
        { sku: 'KKP-30-BLUE', size: '30', color: 'Mavi', price: 399.99, stock: 35 },
        { sku: 'KKP-32-BLUE', size: '32', color: 'Mavi', price: 399.99, stock: 50 },
        { sku: 'KKP-34-BLUE', size: '34', color: 'Mavi', price: 399.99, stock: 45 },
        { sku: 'KKP-30-BLACK', size: '30', color: 'Siyah', price: 399.99, stock: 25 },
        { sku: 'KKP-32-BLACK', size: '32', color: 'Siyah', price: 399.99, stock: 40 },
      ],
    },
    {
      name: 'Yazlık Elbise',
      slug: 'yazlik-elbise',
      description: 'Hafif kumaş, çiçek desenli yazlık elbise',
      categoryId: subCategories[2].id,
      variants: [
        { sku: 'YE-S-RED', size: 'S', color: 'Kırmızı', price: 449.99, stock: 20 },
        { sku: 'YE-M-RED', size: 'M', color: 'Kırmızı', price: 449.99, stock: 30 },
        { sku: 'YE-L-RED', size: 'L', color: 'Kırmızı', price: 449.99, stock: 25 },
        { sku: 'YE-S-BLUE', size: 'S', color: 'Mavi', price: 449.99, stock: 15 },
        { sku: 'YE-M-BLUE', size: 'M', color: 'Mavi', price: 449.99, stock: 25 },
      ],
    },
    {
      name: 'Saten Bluz',
      slug: 'saten-bluz',
      description: 'Zarif saten kumaş, ofis şıklığı',
      categoryId: subCategories[3].id,
      variants: [
        { sku: 'SB-S-WHITE', size: 'S', color: 'Beyaz', price: 299.99, stock: 30 },
        { sku: 'SB-M-WHITE', size: 'M', color: 'Beyaz', price: 299.99, stock: 45 },
        { sku: 'SB-L-WHITE', size: 'L', color: 'Beyaz', price: 299.99, stock: 35 },
        { sku: 'SB-S-BLACK', size: 'S', color: 'Siyah', price: 299.99, stock: 25 },
        { sku: 'SB-M-BLACK', size: 'M', color: 'Siyah', price: 299.99, stock: 40 },
      ],
    },
    {
      name: 'Oversize Hoodie',
      slug: 'oversize-hoodie',
      description: 'Oversize kesim, yumuşak iç dokulu hoodie',
      categoryId: subCategories[0].id,
      variants: [
        { sku: 'OH-M-GRAY', size: 'M', color: 'Gri', price: 349.99, stock: 60 },
        { sku: 'OH-L-GRAY', size: 'L', color: 'Gri', price: 349.99, stock: 70 },
        { sku: 'OH-XL-GRAY', size: 'XL', color: 'Gri', price: 349.99, stock: 45 },
        { sku: 'OH-M-BLACK', size: 'M', color: 'Siyah', price: 349.99, stock: 55 },
        { sku: 'OH-L-BLACK', size: 'L', color: 'Siyah', price: 349.99, stock: 65 },
      ],
    },
    {
      name: 'Chino Pantolon',
      slug: 'chino-pantolon',
      description: 'Slim fit kesim, rahat chino pantolon',
      categoryId: subCategories[1].id,
      variants: [
        { sku: 'CP-30-BEIGE', size: '30', color: 'Bej', price: 329.99, stock: 40 },
        { sku: 'CP-32-BEIGE', size: '32', color: 'Bej', price: 329.99, stock: 55 },
        { sku: 'CP-34-BEIGE', size: '34', color: 'Bej', price: 329.99, stock: 45 },
        { sku: 'CP-30-NAVY', size: '30', color: 'Lacivert', price: 329.99, stock: 35 },
        { sku: 'CP-32-NAVY', size: '32', color: 'Lacivert', price: 329.99, stock: 50 },
      ],
    },
    {
      name: 'Midi Etek',
      slug: 'midi-etek',
      description: 'A kesim, diz altı midi etek',
      categoryId: subCategories[3].id,
      variants: [
        { sku: 'ME-S-BLACK', size: 'S', color: 'Siyah', price: 279.99, stock: 25 },
        { sku: 'ME-M-BLACK', size: 'M', color: 'Siyah', price: 279.99, stock: 35 },
        { sku: 'ME-L-BLACK', size: 'L', color: 'Siyah', price: 279.99, stock: 30 },
        { sku: 'ME-S-NAVY', size: 'S', color: 'Lacivert', price: 279.99, stock: 20 },
        { sku: 'ME-M-NAVY', size: 'M', color: 'Lacivert', price: 279.99, stock: 30 },
      ],
    },
    {
      name: 'Polo Yaka Tişört',
      slug: 'polo-yaka-tisort',
      description: 'Klasik polo yaka, premium pamuk tişört',
      categoryId: subCategories[0].id,
      variants: [
        { sku: 'PYT-S-WHITE', size: 'S', color: 'Beyaz', price: 229.99, stock: 35 },
        { sku: 'PYT-M-WHITE', size: 'M', color: 'Beyaz', price: 229.99, stock: 50 },
        { sku: 'PYT-L-WHITE', size: 'L', color: 'Beyaz', price: 229.99, stock: 40 },
        { sku: 'PYT-S-NAVY', size: 'S', color: 'Lacivert', price: 229.99, stock: 30 },
        { sku: 'PYT-M-NAVY', size: 'M', color: 'Lacivert', price: 229.99, stock: 45 },
      ],
    },
    {
      name: 'Maxi Elbise',
      slug: 'maxi-elbise',
      description: 'Yaz akşamları için zarif maxi elbise',
      categoryId: subCategories[2].id,
      variants: [
        { sku: 'MAX-S-BLACK', size: 'S', color: 'Siyah', price: 549.99, stock: 15 },
        { sku: 'MAX-M-BLACK', size: 'M', color: 'Siyah', price: 549.99, stock: 25 },
        { sku: 'MAX-L-BLACK', size: 'L', color: 'Siyah', price: 549.99, stock: 20 },
        { sku: 'MAX-S-GREEN', size: 'S', color: 'Yeşil', price: 549.99, stock: 10 },
        { sku: 'MAX-M-GREEN', size: 'M', color: 'Yeşil', price: 549.99, stock: 20 },
      ],
    },
  ];

  for (const productData of products) {
    const { variants, ...product } = productData;
    
    const existingProduct = await prisma.product.findUnique({
      where: { slug: product.slug },
    });

    if (!existingProduct) {
      await prisma.product.create({
        data: {
          ...product,
          variants: {
            create: variants,
          },
        },
      });
      console.log('Product created:', product.name);
    } else {
      console.log('Product already exists:', product.name);
    }
  }

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
