import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import env from '../config/env';
import User from '../models/user.model';
import Product from '../models/product.model';
import Category from '../models/category.model';
import Brand from '../models/brand.model';
import Banner from '../models/banner.model';
import Coupon from '../models/coupon.model';
import { hashPassword } from '../utils/password.util';

const seedDatabase = async () => {
  try {
    await mongoose.connect(env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Category.deleteMany({}),
      Brand.deleteMany({}),
      Banner.deleteMany({}),
      Coupon.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // ====== Users ======
    const adminPassword = await hashPassword('admin123');
    const userPassword = await hashPassword('user123');

    const users = await User.create([
      {
        name: 'Admin',
        email: 'admin@amoha.com',
        phone: '9999999999',
        password: adminPassword,
        role: 'admin',
        isVerified: true,
        addresses: [
          {
            fullName: 'Admin User',
            phone: '9999999999',
            addressLine1: '123 Admin Street',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400001',
            isDefault: true,
            type: 'work',
          },
        ],
      },
      {
        name: 'Test User',
        email: 'user@amoha.com',
        phone: '8888888888',
        password: userPassword,
        role: 'user',
        isVerified: true,
        addresses: [
          {
            fullName: 'Test User',
            phone: '8888888888',
            addressLine1: '456 User Lane',
            city: 'Delhi',
            state: 'Delhi',
            pincode: '110001',
            isDefault: true,
            type: 'home',
          },
        ],
      },
    ]);
    console.log(`👤 Created ${users.length} users`);

    // ====== Categories ======
    const categories = await Category.create([
      { name: 'Smartphones', slug: 'smartphones', image: '/images/categories/smartphones.png', description: 'Latest smartphones', productCount: 0 },
      { name: 'Feature Phones', slug: 'feature-phones', image: '/images/categories/feature-phones.png', description: 'Reliable feature phones', productCount: 0 },
      { name: 'Accessories', slug: 'accessories', image: '/images/categories/accessories.png', description: 'Mobile accessories', productCount: 0 },
      { name: 'Tablets', slug: 'tablets', image: '/images/categories/tablets.png', description: 'Tablets and iPads', productCount: 0 },
    ]);
    console.log(`📂 Created ${categories.length} categories`);

    // ====== Brands ======
    const brands = await Brand.create([
      { name: 'Samsung', slug: 'samsung', logo: '/images/brands/samsung.png', description: 'Samsung Electronics' },
      { name: 'Apple', slug: 'apple', logo: '/images/brands/apple.png', description: 'Apple Inc.' },
      { name: 'OnePlus', slug: 'oneplus', logo: '/images/brands/oneplus.png', description: 'OnePlus Technology' },
      { name: 'Xiaomi', slug: 'xiaomi', logo: '/images/brands/xiaomi.png', description: 'Xiaomi Corporation' },
      { name: 'Vivo', slug: 'vivo', logo: '/images/brands/vivo.png', description: 'Vivo Communication' },
      { name: 'Realme', slug: 'realme', logo: '/images/brands/realme.png', description: 'Realme' },
      { name: 'OPPO', slug: 'oppo', logo: '/images/brands/oppo.png', description: 'OPPO Electronics' },
      { name: 'Nothing', slug: 'nothing', logo: '/images/brands/nothing.png', description: 'Nothing Technology' },
    ]);
    console.log(`🏷️  Created ${brands.length} brands`);

    // ====== Products ======
    const products = await Product.create([
      {
        name: 'Samsung Galaxy S24 Ultra',
        slug: 'samsung-galaxy-s24-ultra',
        brand: 'Samsung',
        category: 'smartphones',
        description: 'The Samsung Galaxy S24 Ultra features a stunning 6.8-inch Dynamic AMOLED 2X display with S Pen integration, Snapdragon 8 Gen 3 processor, and an incredible 200MP camera system. Built with titanium frame for ultimate durability.',
        shortDescription: 'Premium flagship with S Pen, 200MP camera & titanium frame',
        price: 129999,
        originalPrice: 134999,
        discount: 4,
        images: ['/images/products/s24-ultra-1.jpg', '/images/products/s24-ultra-2.jpg', '/images/products/s24-ultra-3.jpg'],
        thumbnail: '/images/products/s24-ultra-thumb.jpg',
        specifications: {
          display: 'Dynamic AMOLED 2X, 120Hz',
          displaySize: '6.8 inches',
          processor: 'Snapdragon 8 Gen 3',
          ram: '12 GB',
          storage: '256 GB',
          expandableStorage: 'No',
          battery: '5000 mAh',
          chargingSpeed: '45W',
          rearCamera: '200MP + 12MP + 50MP + 10MP',
          frontCamera: '12MP',
          os: 'Android 14, One UI 6.1',
          network: '5G',
          sim: 'Dual SIM (Nano + eSIM)',
          weight: '232g',
          dimensions: '162.3 x 79 x 8.6 mm',
          waterResistant: 'IP68',
          fingerprint: 'In-display Ultrasonic',
          nfc: true,
        },
        stock: 25,
        tags: ['flagship', '5g', 's-pen', 'samsung', 'premium'],
        isFeatured: true,
        isTrending: true,
        colors: ['Titanium Black', 'Titanium Gray', 'Titanium Violet', 'Titanium Yellow'],
        ratings: 4.7,
        numReviews: 0,
      },
      {
        name: 'iPhone 15 Pro Max',
        slug: 'iphone-15-pro-max',
        brand: 'Apple',
        category: 'smartphones',
        description: 'iPhone 15 Pro Max features a titanium design, A17 Pro chip, a 48MP camera system with 5x optical zoom, and the Action button. Experience the most advanced iPhone ever.',
        shortDescription: 'Titanium design, A17 Pro chip & 48MP camera with 5x zoom',
        price: 159900,
        originalPrice: 159900,
        discount: 0,
        images: ['/images/products/iphone15promax-1.jpg', '/images/products/iphone15promax-2.jpg'],
        thumbnail: '/images/products/iphone15promax-thumb.jpg',
        specifications: {
          display: 'Super Retina XDR OLED, 120Hz ProMotion',
          displaySize: '6.7 inches',
          processor: 'A17 Pro',
          ram: '8 GB',
          storage: '256 GB',
          expandableStorage: 'No',
          battery: '4441 mAh',
          chargingSpeed: '27W',
          rearCamera: '48MP + 12MP + 12MP',
          frontCamera: '12MP',
          os: 'iOS 17',
          network: '5G',
          sim: 'Dual eSIM',
          weight: '221g',
          dimensions: '159.9 x 76.7 x 8.25 mm',
          waterResistant: 'IP68',
          fingerprint: 'Face ID',
          nfc: true,
        },
        stock: 15,
        tags: ['flagship', '5g', 'apple', 'iphone', 'premium'],
        isFeatured: true,
        isTrending: true,
        colors: ['Natural Titanium', 'Blue Titanium', 'White Titanium', 'Black Titanium'],
        ratings: 4.8,
        numReviews: 0,
      },
      {
        name: 'OnePlus 12',
        slug: 'oneplus-12',
        brand: 'OnePlus',
        category: 'smartphones',
        description: 'OnePlus 12 comes with Snapdragon 8 Gen 3, Hasselblad camera system, 100W SUPERVOOC charging, and a beautiful 2K LTPO AMOLED display.',
        shortDescription: 'Snapdragon 8 Gen 3, Hasselblad camera & 100W charging',
        price: 64999,
        originalPrice: 69999,
        discount: 7,
        images: ['/images/products/oneplus12-1.jpg', '/images/products/oneplus12-2.jpg'],
        thumbnail: '/images/products/oneplus12-thumb.jpg',
        specifications: {
          display: 'LTPO AMOLED, 120Hz, 2K',
          displaySize: '6.82 inches',
          processor: 'Snapdragon 8 Gen 3',
          ram: '12 GB',
          storage: '256 GB',
          expandableStorage: 'No',
          battery: '5400 mAh',
          chargingSpeed: '100W',
          rearCamera: '50MP + 64MP + 48MP',
          frontCamera: '32MP',
          os: 'Android 14, OxygenOS 14',
          network: '5G',
          sim: 'Dual SIM (Nano)',
          weight: '220g',
          dimensions: '164.3 x 75.8 x 9.15 mm',
          waterResistant: 'IP65',
          fingerprint: 'In-display Optical',
          nfc: true,
        },
        stock: 30,
        tags: ['flagship', '5g', 'oneplus', 'fast-charging'],
        isFeatured: true,
        isTrending: false,
        colors: ['Silky Black', 'Flowy Emerald'],
        ratings: 4.5,
        numReviews: 0,
      },
      {
        name: 'Xiaomi 14',
        slug: 'xiaomi-14',
        brand: 'Xiaomi',
        category: 'smartphones',
        description: 'Xiaomi 14 features Leica optics, Snapdragon 8 Gen 3, compact design, and blazing fast 90W HyperCharge.',
        shortDescription: 'Leica optics, Snapdragon 8 Gen 3 & compact flagship',
        price: 49999,
        originalPrice: 54999,
        discount: 9,
        images: ['/images/products/xiaomi14-1.jpg', '/images/products/xiaomi14-2.jpg'],
        thumbnail: '/images/products/xiaomi14-thumb.jpg',
        specifications: {
          display: 'LTPO AMOLED, 120Hz',
          displaySize: '6.36 inches',
          processor: 'Snapdragon 8 Gen 3',
          ram: '12 GB',
          storage: '256 GB',
          expandableStorage: 'No',
          battery: '4610 mAh',
          chargingSpeed: '90W',
          rearCamera: '50MP + 50MP + 50MP',
          frontCamera: '32MP',
          os: 'Android 14, HyperOS',
          network: '5G',
          sim: 'Dual SIM (Nano)',
          weight: '193g',
          dimensions: '152.8 x 71.5 x 8.2 mm',
          waterResistant: 'IP68',
          fingerprint: 'In-display Optical',
          nfc: true,
        },
        stock: 20,
        tags: ['flagship', '5g', 'xiaomi', 'leica', 'compact'],
        isFeatured: false,
        isTrending: true,
        colors: ['Black', 'White', 'Jade Green'],
        ratings: 4.4,
        numReviews: 0,
      },
      {
        name: 'Nothing Phone (2a)',
        slug: 'nothing-phone-2a',
        brand: 'Nothing',
        category: 'smartphones',
        description: 'Nothing Phone (2a) with unique Glyph Interface, MediaTek Dimensity 7200 Pro, and clean Nothing OS experience.',
        shortDescription: 'Glyph Interface, Dimensity 7200 Pro & Nothing OS',
        price: 23999,
        originalPrice: 25999,
        discount: 8,
        images: ['/images/products/nothing2a-1.jpg', '/images/products/nothing2a-2.jpg'],
        thumbnail: '/images/products/nothing2a-thumb.jpg',
        specifications: {
          display: 'AMOLED, 120Hz',
          displaySize: '6.7 inches',
          processor: 'MediaTek Dimensity 7200 Pro',
          ram: '8 GB',
          storage: '128 GB',
          expandableStorage: 'No',
          battery: '5000 mAh',
          chargingSpeed: '45W',
          rearCamera: '50MP + 50MP',
          frontCamera: '32MP',
          os: 'Android 14, Nothing OS 2.5',
          network: '5G',
          sim: 'Dual SIM (Nano)',
          weight: '190g',
          dimensions: '161.74 x 76.32 x 8.55 mm',
          waterResistant: 'No',
          fingerprint: 'In-display Optical',
          nfc: true,
        },
        stock: 40,
        tags: ['mid-range', '5g', 'nothing', 'glyph'],
        isFeatured: true,
        isTrending: true,
        colors: ['Black', 'White'],
        ratings: 4.3,
        numReviews: 0,
      },
      {
        name: 'Realme GT 6T',
        slug: 'realme-gt-6t',
        brand: 'Realme',
        category: 'smartphones',
        description: 'Realme GT 6T with Snapdragon 7+ Gen 3, 120W fast charging, and a stunning AMOLED display.',
        shortDescription: 'Snapdragon 7+ Gen 3, 120W charging & AMOLED display',
        price: 21999,
        originalPrice: 25999,
        discount: 15,
        images: ['/images/products/realme-gt6t-1.jpg', '/images/products/realme-gt6t-2.jpg'],
        thumbnail: '/images/products/realme-gt6t-thumb.jpg',
        specifications: {
          display: 'LTPO AMOLED, 120Hz',
          displaySize: '6.78 inches',
          processor: 'Snapdragon 7+ Gen 3',
          ram: '8 GB',
          storage: '128 GB',
          expandableStorage: 'No',
          battery: '5500 mAh',
          chargingSpeed: '120W',
          rearCamera: '50MP + 8MP',
          frontCamera: '32MP',
          os: 'Android 14, Realme UI 5.0',
          network: '5G',
          sim: 'Dual SIM (Nano)',
          weight: '191g',
          dimensions: '162 x 75.1 x 8.65 mm',
          waterResistant: 'IP65',
          fingerprint: 'In-display Optical',
          nfc: true,
        },
        stock: 50,
        tags: ['mid-range', '5g', 'realme', 'fast-charging', 'value'],
        isFeatured: false,
        isTrending: true,
        colors: ['Razor Green', 'Fluid Silver'],
        ratings: 4.2,
        numReviews: 0,
      },
      {
        name: 'Vivo V30 Pro',
        slug: 'vivo-v30-pro',
        brand: 'Vivo',
        category: 'smartphones',
        description: 'Vivo V30 Pro with ZEISS co-engineered cameras, Dimensity 8200, and Aura Light Portrait system.',
        shortDescription: 'ZEISS cameras, Aura Light & premium design',
        price: 33999,
        originalPrice: 39999,
        discount: 15,
        images: ['/images/products/vivo-v30pro-1.jpg', '/images/products/vivo-v30pro-2.jpg'],
        thumbnail: '/images/products/vivo-v30pro-thumb.jpg',
        specifications: {
          display: 'AMOLED, 120Hz',
          displaySize: '6.78 inches',
          processor: 'MediaTek Dimensity 8200',
          ram: '8 GB',
          storage: '128 GB',
          expandableStorage: 'No',
          battery: '5000 mAh',
          chargingSpeed: '80W',
          rearCamera: '50MP + 50MP',
          frontCamera: '50MP',
          os: 'Android 14, Funtouch OS 14',
          network: '5G',
          sim: 'Dual SIM (Nano)',
          weight: '187g',
          dimensions: '161.95 x 74.66 x 7.58 mm',
          waterResistant: 'IP54',
          fingerprint: 'In-display Optical',
          nfc: true,
        },
        stock: 35,
        tags: ['mid-range', '5g', 'vivo', 'zeiss', 'camera-phone'],
        isFeatured: true,
        isTrending: false,
        colors: ['Peacock Green', 'Classic Brown'],
        ratings: 4.3,
        numReviews: 0,
      },
      {
        name: 'Samsung Galaxy A55 5G',
        slug: 'samsung-galaxy-a55-5g',
        brand: 'Samsung',
        category: 'smartphones',
        description: 'Samsung Galaxy A55 5G with Super AMOLED display, Exynos 1480, and versatile triple camera.',
        shortDescription: 'Super AMOLED, Exynos 1480 & IP67 water resistance',
        price: 26999,
        originalPrice: 32999,
        discount: 18,
        images: ['/images/products/galaxy-a55-1.jpg', '/images/products/galaxy-a55-2.jpg'],
        thumbnail: '/images/products/galaxy-a55-thumb.jpg',
        specifications: {
          display: 'Super AMOLED, 120Hz',
          displaySize: '6.6 inches',
          processor: 'Samsung Exynos 1480',
          ram: '8 GB',
          storage: '128 GB',
          expandableStorage: 'Up to 1TB',
          battery: '5000 mAh',
          chargingSpeed: '25W',
          rearCamera: '50MP + 12MP + 5MP',
          frontCamera: '13MP',
          os: 'Android 14, One UI 6.1',
          network: '5G',
          sim: 'Dual SIM (Nano)',
          weight: '213g',
          dimensions: '161.7 x 77.4 x 8.2 mm',
          waterResistant: 'IP67',
          fingerprint: 'In-display Optical',
          nfc: true,
        },
        stock: 60,
        tags: ['mid-range', '5g', 'samsung', 'value'],
        isFeatured: false,
        isTrending: false,
        colors: ['Awesome Iceblue', 'Awesome Lilac', 'Awesome Lemon', 'Awesome Navy'],
        ratings: 4.1,
        numReviews: 0,
      },
    ]);
    console.log(`📱 Created ${products.length} products`);

    // ====== Banners ======
    const banners = await Banner.create([
      {
        title: 'Samsung Galaxy S24 Ultra',
        subtitle: 'Unleash epic performance with Galaxy AI',
        image: '/images/banners/s24-ultra-banner.jpg',
        link: '/product/samsung-galaxy-s24-ultra',
        order: 1,
      },
      {
        title: 'iPhone 15 Pro Max',
        subtitle: 'Titanium. So strong. So light. So Pro.',
        image: '/images/banners/iphone15-banner.jpg',
        link: '/product/iphone-15-pro-max',
        order: 2,
      },
      {
        title: 'Mega Sale - Up to 18% Off',
        subtitle: 'Shop the best deals on smartphones',
        image: '/images/banners/sale-banner.jpg',
        link: '/shop',
        order: 3,
      },
    ]);
    console.log(`🖼️  Created ${banners.length} banners`);

    // ====== Coupons ======
    const coupons = await Coupon.create([
      {
        code: 'WELCOME10',
        discount: 10,
        discountType: 'percentage',
        minOrderAmount: 1000,
        maxDiscount: 2000,
        usageLimit: 1000,
        expiresAt: new Date('2027-12-31'),
      },
      {
        code: 'FLAT500',
        discount: 500,
        discountType: 'fixed',
        minOrderAmount: 5000,
        usageLimit: 500,
        expiresAt: new Date('2027-06-30'),
      },
      {
        code: 'AMOHA20',
        discount: 20,
        discountType: 'percentage',
        minOrderAmount: 10000,
        maxDiscount: 5000,
        usageLimit: 200,
        expiresAt: new Date('2027-03-31'),
      },
    ]);
    console.log(`🎟️  Created ${coupons.length} coupons`);

    // Update category product counts
    const smartphoneCount = await Product.countDocuments({ category: 'smartphones' });
    await Category.findOneAndUpdate({ slug: 'smartphones' }, { productCount: smartphoneCount });

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('   Admin: admin@amoha.com / admin123');
    console.log('   User:  user@amoha.com / user123');
    console.log('\n🎟️  Coupon Codes: WELCOME10, FLAT500, AMOHA20\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
