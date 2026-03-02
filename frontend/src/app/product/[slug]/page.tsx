'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { HiStar, HiOutlineHeart, HiHeart, HiOutlineShoppingBag, HiOutlineShieldCheck, HiOutlineTruck, HiOutlineRefresh, HiOutlineChevronRight } from 'react-icons/hi';
import toast from 'react-hot-toast';
import type { Product } from '@/types';
import { productService } from '@/services/product.service';
import { useCartStore } from '@/store/cart.store';
import { useWishlistStore } from '@/store/wishlist.store';
import { formatPrice, getStockStatus, getRatingColor, formatDate } from '@/lib/utils';
import ProductCard from '@/components/ui/ProductCard';
import { ProductDetailSkeleton } from '@/components/ui/Skeletons';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews'>('specs');

  const { addToCart, isLoading: cartLoading } = useCartStore();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlistStore();

  useEffect(() => {
    if (!slug) return;
    const fetchProduct = async () => {
      setIsLoading(true);
      try {
        const data = await productService.getBySlug(slug);
        setProduct(data);
        if (data.colors?.length) setSelectedColor(data.colors[0]);
        const relatedData = await productService.getRelated(data._id);
        setRelated(relatedData);
      } catch {
        toast.error('Failed to load product');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  if (isLoading) {
    return <div className="page-container py-10"><ProductDetailSkeleton /></div>;
  }

  if (!product) {
    return (
      <div className="page-container flex flex-col items-center justify-center py-32 text-center">
        <p className="text-6xl">😕</p>
        <h2 className="mt-4 text-2xl font-bold text-white">Product Not Found</h2>
        <p className="mt-2 text-gray-500">The product you&apos;re looking for doesn&apos;t exist.</p>
        <Link href="/products" className="mt-6 rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-500">
          Browse Shop
        </Link>
      </div>
    );
  }

  const wishlisted = isInWishlist(product._id);
  const stockStatus = getStockStatus(product.stock);

  const handleAddToCart = async () => {
    try {
      await addToCart(product._id, quantity, selectedColor);
      toast.success('Added to cart!');
    } catch {
      toast.error('Failed to add to cart');
    }
  };

  const handleWishlist = async () => {
    try {
      if (wishlisted) {
        await removeFromWishlist(product._id);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(product._id);
        toast.success('Added to wishlist!');
      }
    } catch {
      toast.error('Please login first');
    }
  };

  const specEntries = product.specifications
    ? Object.entries(product.specifications).filter(([, v]) => v && v !== '')
    : [];

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <div className="border-b border-white/5 bg-surface-50/50">
        <div className="page-container flex items-center gap-2 py-3 text-xs text-gray-500">
          <Link href="/" className="hover:text-primary-400">Home</Link>
          <HiOutlineChevronRight className="h-3 w-3" />
          <Link href="/products" className="hover:text-primary-400">Products</Link>
          <HiOutlineChevronRight className="h-3 w-3" />
          <span className="text-gray-400 truncate">{product.name}</span>
        </div>
      </div>

      <div className="page-container py-6 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* ===== Image Gallery ===== */}
          <div>
            <div className="glass-card overflow-hidden">
              <div className="relative aspect-square">
                <Image
                  src={product.images[selectedImage] || product.thumbnail}
                  alt={product.name}
                  fill
                  priority
                  className="object-contain p-4"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                {product.discount > 0 && (
                  <span className="absolute left-3 top-3 badge-discount text-sm">{product.discount}% OFF</span>
                )}
              </div>
            </div>
            {product.images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      selectedImage === idx ? 'border-primary-500 shadow-glow' : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    <Image src={img} alt={`View ${idx + 1}`} fill className="object-cover" sizes="64px" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ===== Product Info ===== */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary-400">{product.brand}</p>
            <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">{product.name}</h1>

            {/* Rating */}
            <div className="mt-3 flex items-center gap-3">
              <span className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-semibold text-white ${getRatingColor(product.ratings)}`}>
                <HiStar className="h-4 w-4" /> {product.ratings.toFixed(1)}
              </span>
              <span className="text-sm text-gray-500">{product.numReviews} reviews</span>
              <span className={`text-sm font-medium ${stockStatus.color}`}>{stockStatus.label}</span>
            </div>

            {/* Price */}
            <div className="mt-4 flex items-end gap-3">
              <span className="text-3xl font-bold text-white">{formatPrice(product.price)}</span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-lg text-gray-500 line-through">{formatPrice(product.originalPrice)}</span>
                  <span className="badge-discount">Save {product.discount}%</span>
                </>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-gray-400">{product.shortDescription || product.description}</p>

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="mt-6">
                <p className="text-sm font-medium text-gray-300">Color: <span className="text-white">{selectedColor}</span></p>
                <div className="mt-2 flex gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`rounded-lg border px-4 py-2 text-xs font-medium transition-all ${
                        selectedColor === color
                          ? 'border-primary-500 bg-primary-500/10 text-primary-400 shadow-glow'
                          : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mt-6">
              <p className="text-sm font-medium text-gray-300">Quantity</p>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-white/10 bg-white/5">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2.5 text-gray-400 transition-colors hover:text-white"
                  >−</button>
                  <span className="min-w-[2rem] text-center text-sm font-semibold text-white">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-4 py-2.5 text-gray-400 transition-colors hover:text-white"
                  >+</button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handleAddToCart}
                disabled={!product.inStock || cartLoading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-600 py-3.5 text-sm font-semibold text-white transition-all hover:bg-primary-500 hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-50"
              >
                <HiOutlineShoppingBag className="h-5 w-5" />
                {product.inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>
              <button
                onClick={handleWishlist}
                className={`flex items-center justify-center gap-2 rounded-xl border px-6 py-3.5 text-sm font-medium transition-all ${
                  wishlisted
                    ? 'border-pink-500/30 bg-pink-500/10 text-pink-400'
                    : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20 hover:text-white'
                }`}
              >
                {wishlisted ? <HiHeart className="h-5 w-5" /> : <HiOutlineHeart className="h-5 w-5" />}
              </button>
            </div>

            {/* Assurance badges */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { icon: HiOutlineTruck, label: 'Free Delivery' },
                { icon: HiOutlineShieldCheck, label: '1 Year Warranty' },
                { icon: HiOutlineRefresh, label: '7 Day Returns' },
              ].map((item) => (
                <div key={item.label} className="glass-card-sm flex flex-col items-center gap-1.5 p-3 text-center">
                  <item.icon className="h-5 w-5 text-primary-400" />
                  <span className="text-[10px] font-medium text-gray-400 sm:text-xs">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ===== Tabs: Specifications / Reviews ===== */}
        <div className="mt-12">
          <div className="flex gap-1 border-b border-white/10">
            {(['specs', 'reviews'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-medium transition-all ${
                  activeTab === tab
                    ? 'border-b-2 border-primary-500 text-primary-400'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {tab === 'specs' ? 'Specifications' : `Reviews (${product.numReviews})`}
              </button>
            ))}
          </div>

          <div className="mt-6">
            {activeTab === 'specs' ? (
              <div className="glass-card overflow-hidden">
                <table className="w-full">
                  <tbody>
                    {specEntries.map(([key, value], idx) => (
                      <tr key={key} className={idx % 2 === 0 ? 'bg-white/[0.02]' : ''}>
                        <td className="px-4 py-3 text-sm font-medium capitalize text-gray-400 sm:px-6 sm:w-1/3">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </td>
                        <td className="px-4 py-3 text-sm text-white sm:px-6">
                          {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="space-y-4">
                {product.reviews?.length > 0 ? (
                  product.reviews.map((review) => (
                    <div key={review._id} className="glass-card-sm p-4 sm:p-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-500/20 text-sm font-bold text-primary-400">
                          {review.user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{review.user.name}</p>
                          <p className="text-xs text-gray-500">{formatDate(review.createdAt)}</p>
                        </div>
                        <span className={`ml-auto flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold text-white ${getRatingColor(review.rating)}`}>
                          <HiStar className="h-3 w-3" /> {review.rating}
                        </span>
                      </div>
                      {review.title && <p className="mt-3 text-sm font-semibold text-white">{review.title}</p>}
                      <p className="mt-1 text-sm text-gray-400">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <div className="glass-card py-12 text-center">
                    <p className="text-4xl">💬</p>
                    <p className="mt-3 text-sm text-gray-500">No reviews yet. Be the first to review!</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ===== Related Products ===== */}
        {related.length > 0 && (
          <div className="mt-12">
            <h2 className="section-title">You May Also Like</h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {related.slice(0, 4).map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
