import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import { useCart } from '../../contexts/CartContext';

const Homepage = () => {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [bestsellers, setBestsellers] = useState([]);
  const [collectionProducts, setCollectionProducts] = useState({});
  const [currentBannerSlide, setCurrentBannerSlide] = useState(0);
  const [testimonials] = useState([
    {
      id: 1,
      name: 'Priya Sharma',
      text: 'Every Deepus saree I wear transports me to a world of elegance and timeless beauty.',
      rating: 5,
      product: 'Silk Saree'
    },
    {
      id: 2,
      name: 'Anjali Patel',
      text: 'The craftsmanship and quality are exceptional. I feel like royalty wearing these sarees.',
      rating: 5,
      product: 'Bridal Collection'
    },
    {
      id: 3,
      name: 'Divya Nair',
      text: 'Wearing an Deepus saree is always a delightful experience. Highly recommended!',
      rating: 5,
      product: 'Designer Saree'
    }
  ]);

  // DEEPU'S COLLECTION - 12 round categories
  const aviraCollection = [
    { name: 'Kurta sets', link: '/product-collection-grid?category=kurta-sets', image: '/assets/images/collections/kurta set.webp' },
    { name: 'Blazers', link: '/product-collection-grid?category=blazers', image: '/assets/images/collections/blazers.webp' },
    { name: 'Shirts', link: '/product-collection-grid?category=shirts', image: '/assets/images/collections/shirts.webp' },
    { name: 'Jackets', link: '/product-collection-grid?category=jackets', image: '/assets/images/collections/jackets.webp' },
    { name: 'Dhoti sets', link: '/product-collection-grid?category=dhoti-sets', image: '/assets/images/collections/dhoti sets.webp' },
    { name: 'Waistcoats', link: '/product-collection-grid?category=waistcoats', image: '/assets/images/collections/waistcoat.webp' },
    { name: 'Frock', link: '/product-collection-grid?category=frock', image: '/assets/images/collections/frock.webp' },
    { name: 'Girls Kurta Set', link: '/product-collection-grid?category=girls-kurta-set', image: '/assets/images/collections/gkurta.jpg' },
    { name: 'Pattu Pavadai', link: '/product-collection-grid?category=pattu-pavadai', image: '/assets/images/collections/pattu pavadai.webp' },
    { name: 'Gown', link: '/product-collection-grid?category=gown', image: '/assets/images/collections/gown.webp' },
    { name: 'Lehanga Choli', link: '/product-collection-grid?category=lehanga-choli', image: '/assets/images/collections/lehanga choli.webp' },
    { name: 'Patiala Set', link: '/product-collection-grid?category=patiala-set', image: '/assets/images/collections/patiala set.webp' }
  ];

  // OCCATIONAL COLLECTION (5 featured categories)
  const trendingSarees = [
    { name: 'Casual Wear', image: '/assets/images/occational collection/casual collection.jpg', link: '/product-collection-grid?type=kanjeevaram' },
    { name: 'Ethnic Wear', image: '/assets/images/occational collection/ethanic collection.jpg', link: '/product-collection-grid?type=mangalagiri' },
    { name: 'Party wear', image: '/assets/images/occational collection/party collection.jpg', link: '/product-collection-grid?type=banarasi' },
    { name: 'Wedding Wear', image: '/assets/images/occational collection/wedding collection.jpg', link: '/product-collection-grid?type=arjakh-modal' },
    { name: 'Western wear', image: '/assets/images/occational collection/western collection.jpg', link: '/product-collection-grid?type=ikkath' },
    { name: 'Winter wear', image: '/assets/images/occational collection/winter collection.jpg', link: '/product-collection-grid?type=ikkath' }

  ];

  const aviraSpecials = [
    { id: 1, title: 'FLORAL ORGANZA SAREES', link: '/product-collection-grid?category=floral-organza', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=800&fit=crop' },
    { id: 2, title: 'MUL MUL COTTON SAREES', link: '/product-collection-grid?category=mulmul-cotton', image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&h=800&fit=crop' },
    { id: 3, title: 'FLORAL CHIFFON SAREES', link: '/product-collection-grid?category=floral-chiffon', image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=800&fit=crop' },
    { id: 4, title: 'HAND PAINTED SAREES', link: '/product-collection-grid?category=hand-painted', image: 'https://images.unsplash.com/photo-1617627231000-5b5a146ff323?w=600&h=800&fit=crop' }
  ];

  const spotlightCategories = [
    { name: 'DESIGNER SAREES', link: '/product-collection-grid?category=designer' },
    { name: 'LEHENGAS', link: '/product-collection-grid?category=lehenga' },
    { name: 'DRAPE SAREES', link: '/product-collection-grid?category=drape' },
    { name: 'ANARKALIS', link: '/product-collection-grid?category=anarkali' }
  ];

  const customerImages = [
    { id: 1, image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&h=600&fit=crop', caption: 'Beautiful bridal moment' },
    { id: 2, image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=600&fit=crop', caption: 'Festive elegance' },
    { id: 3, image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=600&fit=crop', caption: 'Traditional grace' },
    { id: 4, image: 'https://images.unsplash.com/photo-1617627231000-5b5a146ff323?w=600&h=600&fit=crop', caption: 'Wedding perfection' }
  ];

  const blogPosts = [
    {
      id: 1,
      title: 'Trending Festive Saree Styles for 2025',
      date: 'December 03, 2025',
      author: 'Deepus',
      image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400&h=300&fit=crop',
      excerpt: 'Discover the latest saree trends that are making waves this festive season...',
      link: '/blog/festive-saree-styles-2025'
    },
    {
      id: 2,
      title: 'How to Identify Authentic Handloom Sarees',
      date: 'November 28, 2025',
      author: 'Deepus',
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&h=300&fit=crop',
      excerpt: 'Learn the key indicators of genuine handloom craftsmanship...',
      link: '/blog/authentic-handloom-sarees'
    },
    {
      id: 3,
      title: 'Bridal Saree Selection Guide',
      date: 'November 20, 2025',
      author: 'Deepus',
      image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400&h=300&fit=crop',
      excerpt: 'Everything you need to know to choose the perfect bridal saree...',
      link: '/blog/bridal-saree-guide'
    }
  ];

  const trustBadges = [
    { id: 1, title: 'Express Delivery', desc: 'Fast & Reliable Shipping Worldwide', icon: '🚚' },
    { id: 2, title: 'Trusted By 10,000+ Customers', desc: 'Verified Customer Reviews', icon: '⭐' },
    { id: 3, title: 'Authentic Handpicked Fabrics', desc: 'Premium Quality Guaranteed', icon: '✅' },
    { id: 4, title: '100% Secure Payments', desc: 'Safe & Protected Transactions', icon: '🔒' }
  ];

  const bannerSlides = [
    { id: 1, image: '/assets/images/home banner/banner 1.webp', alt: 'Banner 1' },
    { id: 2, image: '/assets/images/home banner/banner 2.webp', alt: 'Banner 2' },
    { id: 3, image: '/assets/images/home banner/banner 3.webp', alt: 'Banner 3' }
  ];

  // Auto-advance banner slider
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBannerSlide((prev) => (prev + 1) % bannerSlides.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const goToBannerSlide = (index) => {
    setCurrentBannerSlide(index);
  };

  const nextBannerSlide = () => {
    setCurrentBannerSlide((prev) => (prev + 1) % bannerSlides.length);
  };

  const prevBannerSlide = () => {
    setCurrentBannerSlide((prev) => (prev - 1 + bannerSlides.length) % bannerSlides.length);
  };

  // Resolve product image to absolute backend URL
  const resolveProductImage = (product) => {
    const path = product?.imageUrl || product?.mainImage || product?.subImage1 || product?.subImage2 || product?.subImage3;
    if (!path) return '/assets/images/no_image.png';
    if (/^https?:\/\//i.test(path)) return path;
    const backendBase = 'http://localhost:8080';
    const normalized = path.startsWith('/') ? path : '/' + path;
    return backendBase + normalized;
  };

  useEffect(() => {
    const fetchLatestPerCategory = async () => {
      try {
        // Fetch newest-first from public products API via axios client (backend port 8080)
        const { getWithRetry } = await import('../../services/api');
        const res = await getWithRetry('/products', { params: { sort: 'newest' } });
        const all = res?.data || [];

        console.log('✅ Fetched products from DB:', all.length);

        if (!Array.isArray(all)) {
          console.warn('❌ API did not return an array');
          setBestsellers([]);
          return;
        }

        // Group newest product per category (1 product per unique category)
        const seen = new Set();
        const perCategory = [];
        for (const p of all) {
          const category = (p?.category || '').trim().toLowerCase();
          if (!category) continue;
          if (seen.has(category)) continue;
          seen.add(category);
          perCategory.push(p);
          console.log(`📦 Selected from category "${p.category}":`, p.name, '| ID:', p.id);
        }

        console.log('✅ Displaying', perCategory.length, 'products (1 per category)');
        setBestsellers(perCategory);

        // Map collection names to actual products
        const collectionMap = {};
        const collectionNames = [
          'Kurta sets', 'Blazers', 'Shirts', 'Jackets', 'Dhoti sets', 
          'Waistcoats', 'Frock', 'Girls Kurta Set', 'Pattu Pavadai', 
          'Gown', 'Lehanga Choli', 'Patiala Set'
        ];

        collectionNames.forEach(collectionName => {
          // Find product matching collection name (case-insensitive partial match)
          const matchedProduct = all.find(p => 
            p.name?.toLowerCase().includes(collectionName.toLowerCase()) ||
            p.category?.toLowerCase().includes(collectionName.toLowerCase())
          );
          if (matchedProduct) {
            collectionMap[collectionName] = matchedProduct;
            console.log(`🔗 Matched "${collectionName}" to product:`, matchedProduct.name, '| ID:', matchedProduct.id);
          }
        });

        setCollectionProducts(collectionMap);
      } catch (error) {
        console.error('❌ Error fetching latest per category:', error);
        setBestsellers([]);
      }
    };
    fetchLatestPerCategory();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>Deepus - Premium Kids Wear & Luxury Ethnic Wear</title>
        <meta name="description" content="Discover Deepus's exquisite collection of handcrafted sarees, featuring premium fabrics and timeless designs for every occasion." />
      </Helmet>

      <Header />

      <main className="flex-1">
        {/* CATEGORY CARDS SECTION - Horizontal scroll on mobile with 4 items visible */}
        <section className="py-4 md:py-8 px-2 md:px-8 bg-white overflow-hidden">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-nowrap md:grid md:grid-cols-3 lg:grid-cols-7 gap-2 md:gap-4 overflow-x-auto pb-4 scrollbar-hide">
              <Link
                to="/product-collection-grid?category=girls"
                className="group cursor-pointer transform transition-transform duration-300 hover:scale-105 flex-shrink-0 w-[22%] min-w-[80px] md:w-auto"
              >
                <div className="bg-gradient-to-br from-pink-100 to-pink-50 rounded-lg md:rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src="/assets/images/home banner/girls.webp"
                      alt="Girls"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {e.target.src = 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc338?w=300&h=300&fit=crop'}}
                    />
                  </div>
                </div>
              </Link>

              {/* Boys Category */}
              <Link
                to="/product-collection-grid?category=boys"
                className="group cursor-pointer transform transition-transform duration-300 hover:scale-105 flex-shrink-0 w-[22%] min-w-[80px] md:w-auto"
              >
                <div className="bg-gradient-to-br from-yellow-100 to-yellow-50 rounded-lg md:rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src="/assets/images/home banner/boys.webp"
                      alt="Boys"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {e.target.src = 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc338?w=300&h=300&fit=crop'}}
                    />
                  </div>
                </div>
              </Link>

              {/* Infant Category */}
              <Link
                to="/product-collection-grid?category=infant"
                className="group cursor-pointer transform transition-transform duration-300 hover:scale-105 flex-shrink-0 w-[22%] min-w-[80px] md:w-auto"
              >
                <div className="bg-gradient-to-br from-magenta-100 to-magenta-50 rounded-lg md:rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src="/assets/images/home banner/infant.webp"
                      alt="Infant"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {e.target.src = 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc338?w=300&h=300&fit=crop'}}
                    />
                  </div>
                </div>
              </Link>

              {/* Casual Wear Category */}
              <Link
                to="/product-collection-grid?category=casual"
                className="group cursor-pointer transform transition-transform duration-300 hover:scale-105 flex-shrink-0 w-[22%] min-w-[80px] md:w-auto"
              >
                <div className="bg-gradient-to-br from-amber-100 to-amber-50 rounded-lg md:rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src="/assets/images/home banner/casual wear.webp"
                      alt="Casual Wear"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {e.target.src = 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc338?w=300&h=300&fit=crop'}}
                    />
                  </div>
                </div>
              </Link>

              {/* Party Wear Category */}
              <Link
                to="/product-collection-grid?category=party"
                className="group cursor-pointer transform transition-transform duration-300 hover:scale-105 flex-shrink-0 w-[22%] min-w-[80px] md:w-auto"
              >
                <div className="bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg md:rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src="/assets/images/home banner/part wear.webp"
                      alt="Party Wear"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {e.target.src = 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc338?w=300&h=300&fit=crop'}}
                    />
                  </div>
                </div>
              </Link>

              {/* Ethnic Wear Category */}
              <Link
                to="/product-collection-grid?category=ethnic"
                className="group cursor-pointer transform transition-transform duration-300 hover:scale-105 flex-shrink-0 w-[22%] min-w-[80px] md:w-auto"
              >
                <div className="bg-gradient-to-br from-orange-100 to-orange-50 rounded-lg md:rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src="/assets/images/home banner/ethnic wear.webp"
                      alt="Ethnic Wear"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {e.target.src = 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc338?w=300&h=300&fit=crop'}}
                    />
                  </div>
                </div>
              </Link>

              {/* Luxe Category */}
              <Link
                to="/product-collection-grid?category=luxe"
                className="group cursor-pointer transform transition-transform duration-300 hover:scale-105 flex-shrink-0 w-[22%] min-w-[80px] md:w-auto"
              >
                <div className="bg-gradient-to-br from-rose-100 to-rose-50 rounded-lg md:rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src="/assets/images/home banner/luxe.webp"
                      alt="Luxe"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {e.target.src = 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc338?w=300&h=300&fit=crop'}}
                    />
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Banner Slider Section - Reduced height for mobile */}
        <section className="relative w-full h-[200px] xs:h-[250px] md:h-[500px] lg:h-[600px] overflow-hidden bg-gray-100">
          {/* Slides Container */}
          <div className="relative w-full h-full">
            {bannerSlides.map((slide, index) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                  index === currentBannerSlide
                    ? 'opacity-100 translate-x-0'
                    : index < currentBannerSlide
                    ? 'opacity-0 -translate-x-full'
                    : 'opacity-0 translate-x-full'
                }`}
              >
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          {/* Navigation Arrows */}
          <button
            onClick={prevBannerSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/80 hover:bg-white shadow-lg flex items-center justify-center transition-all duration-300 z-10"
            aria-label="Previous slide"
          >
            <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={nextBannerSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/80 hover:bg-white shadow-lg flex items-center justify-center transition-all duration-300 z-10"
            aria-label="Next slide"
          >
            <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Slide Indicators */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-10">
            {bannerSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToBannerSlide(index)}
                className={`transition-all duration-300 ${
                  index === currentBannerSlide
                    ? 'w-12 h-3 bg-white rounded-full'
                    : 'w-3 h-3 bg-white/50 rounded-full hover:bg-white/80'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </section>

        {/* KIDS CLOSET - Redesigned Section */}
        <section className="py-16 px-4 md:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold text-[#ef7122] mb-4">
                Kids Closet
              </h2>
              <p className="text-gray-600 text-lg md:text-xl font-medium">Outfits made to match every happy occasion</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-10 mb-12">
              {aviraCollection.map((item, index) => {
                const matchedProduct = collectionProducts[item.name];
                const linkTo = matchedProduct 
                  ? `/product-detail-page/${matchedProduct.id}` 
                  : item.link;
                
                return (
                  <Link
                    key={index}
                    to={linkTo}
                    className="group relative"
                  >
                    {/* Rectangular Image with Thick Border - Reduced size/border */}
                    <div className="relative mx-auto w-full aspect-[3/4] overflow-hidden rounded-[2rem] border-[4px] border-[#c0e3e5] shadow-md group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-[1.02]">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="text-center">
              <Link
                to="/product-collection-grid"
                className="inline-block px-8 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                View All
              </Link>
            </div>
          </div>
        </section>

        {/* BEST AT Deepus - Redesigned Section */}
        <section className="py-12 px-4 md:px-8 bg-white border-t border-gray-100">
          <div className="max-w-7xl mx-auto">
            {/* Header Redesign */}
            <div className="flex justify-between items-end mb-8 border-b-2 border-gray-100 pb-2">
              <div className="relative">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight uppercase">
                  BEST AT Deepus
                </h2>
                <div className="absolute -bottom-[10px] left-0 w-full h-[3px] bg-gray-900"></div>
              </div>
              <Link to="/product-collection-grid" className="text-orange-500 font-semibold text-sm md:text-base border-b border-orange-500 hover:text-orange-600 hover:border-orange-600 transition-colors">
                View All
              </Link>
            </div>

            {bestsellers.length > 0 ? (
              <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 overflow-x-auto md:overflow-visible pb-4 md:pb-0 scrollbar-hide">
                {bestsellers.map(product => (
                  <Link
                    key={product.id}
                    to={`/product-detail-page/${product.id}`}
                    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex-shrink-0 w-[70vw] sm:w-[45vw] md:w-auto"
                  >
                    {/* Product Image Container */}
                    <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden rounded-2xl m-1">
                      <img
                        src={resolveProductImage(product)}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      
                      {/* Just Arrived Badge */}
                      <div className="absolute top-2 left-2">
                        <span className="bg-orange-100/90 text-orange-600 px-2 py-0.5 rounded text-[10px] md:text-xs font-bold border border-orange-200">
                          Just Arrived
                        </span>
                      </div>

                      {/* Wishlist Button */}
                      <button className="absolute top-2 right-2 w-8 h-8 md:w-10 md:h-10 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-gray-50 transition-colors">
                        <svg className="w-4 h-4 md:w-5 md:h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </button>

                      {/* Pagination Dots (Visual only) */}
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                      </div>
                    </div>

                    {/* Product Info */}
                    <div className="p-3">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-semibold text-gray-800 text-xs md:text-sm line-clamp-2 flex-grow pr-2">
                          {product.name}
                        </h3>
                        <div className="w-8 h-8 border border-gray-200 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-primary/10 transition-colors">
                          <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                          </svg>
                        </div>
                      </div>
                      
                      {/* Price Section */}
                      <div className="flex items-center gap-1 mb-2">
                        <span className="text-gray-400 text-[10px] md:text-xs">From</span>
                        <span className="text-black font-bold text-xs md:text-base">
                          ₹{product.price}
                        </span>
                      </div>

                      {/* Size Range Badge */}
                      <div className="inline-block bg-white border border-gray-100 px-2 py-0.5 rounded-full shadow-sm text-[10px] md:text-xs font-semibold text-orange-500">
                        {product.gender === 'BOY' ? '1Y to 12Y' : '2Y to 8Y'}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-400 text-lg">Loading bestsellers...</p>
              </div>
            )}
          </div>
        </section>

        {/* ABOUT US - FOUNDER STORY */}
        <section className="py-16 px-4 md:px-8 bg-gradient-to-br from-purple-50 to-yellow-50">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Image */}
              <div className="order-2 lg:order-1">
                <img
                  src="/assets/images/founder.jpg"
                  alt="About Deepus – Our Founder's Story"
                  className="w-full h-auto rounded-2xl shadow-2xl"
                />
              </div>
              
              {/* Content */}
              <div className="order-1 lg:order-2">
                <h2 className="text-4xl md:text-5xl font-playfair font-bold text-primary mb-6">
                  About Deepus – Our Founder's Story
                </h2>
                <p className="text-royal-blue text-lg leading-relaxed mb-6 font-crimson">
                  Deepus was born from a love for sarees and stories. Our founder's journey started with the warmth of traditional weaves, 
                  festival drapes, and heirloom sarees passed down through generations. Deepus celebrates timeless craftsmanship and brings 
                  curated sarees that feel personal, elegant, and rooted in tradition.
                </p>
                <p className="text-royal-blue text-lg leading-relaxed mb-8 font-crimson">
                  Today, we continue this legacy by connecting artisans with customers who value authenticity, quality, and the stories woven 
                  into every thread of our sarees.
                </p>
                <Link
                  to="/about-us"
                  className="inline-block px-8 py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:from-secondary hover:to-primary transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  Know More
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* NEW ARRIVALS - Redesigned Section */}
        <section className="py-12 px-4 md:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            {/* Header Redesign */}
            <div className="flex justify-between items-end mb-8 border-b-2 border-gray-100 pb-2">
              <div className="relative">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight uppercase">
                  NEW ARRIVALS
                </h2>
                <div className="absolute -bottom-[10px] left-0 w-full h-[3px] bg-gray-900"></div>
              </div>
              <Link to="/product-collection-grid?filter=new" className="text-orange-500 font-semibold text-sm md:text-base border-b border-orange-500 hover:text-orange-600 hover:border-orange-600 transition-colors">
                View All
              </Link>
            </div>

            {bestsellers.length > 0 ? (
              <div className="flex md:grid md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6 overflow-x-auto md:overflow-visible pb-4 md:pb-0 scrollbar-hide">
                {bestsellers.slice(0, 10).map(product => (
                  <Link
                    key={product.id}
                    to={`/product-detail-page/${product.id}`}
                    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex-shrink-0 w-[70vw] sm:w-[45vw] md:w-auto"
                  >
                    {/* Product Image Container */}
                    <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden rounded-2xl m-1">
                      <img
                        src={resolveProductImage(product)}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      
                      {/* Just Arrived Badge */}
                      <div className="absolute top-2 left-2">
                        <span className="bg-orange-100/90 text-orange-600 px-2 py-0.5 rounded text-[10px] md:text-xs font-bold border border-orange-200">
                          Just Arrived
                        </span>
                      </div>

                      {/* Wishlist Button */}
                      <button className="absolute top-2 right-2 w-8 h-8 md:w-10 md:h-10 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-gray-50 transition-colors">
                        <svg className="w-4 h-4 md:w-5 md:h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </button>

                      {/* Pagination Dots */}
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                      </div>
                    </div>

                    {/* Product Info */}
                    <div className="p-3">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-semibold text-gray-800 text-xs md:text-sm line-clamp-2 flex-grow pr-2">
                          {product.name}
                        </h3>
                        <div className="w-8 h-8 border border-gray-200 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-primary/10 transition-colors">
                          <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                          </svg>
                        </div>
                      </div>
                      
                      {/* Price Section */}
                      <div className="flex items-center gap-1 mb-2">
                        <span className="text-gray-400 text-[10px] md:text-xs">From</span>
                        <span className="text-black font-bold text-xs md:text-base">
                          ₹{product.price}
                        </span>
                      </div>

                      {/* Size Range Badge */}
                      <div className="inline-block bg-white border border-gray-100 px-2 py-0.5 rounded-full shadow-sm text-[10px] md:text-xs font-semibold text-orange-500">
                        {product.gender === 'BOY' ? '1Y to 12Y' : '2Y to 8Y'}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-400 text-lg">Loading new arrivals...</p>
              </div>
            )}
          </div>
        </section>

        {/* OCCATIONAL COLLECTION */}
        <section className="py-12 md:py-16 px-4 md:px-8 bg-gradient-to-br from-slate-50 to-slate-100">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-playfair font-bold text-primary mb-4">
                OCCATIONAL COLLECTION
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {trendingSarees.map((item, index) => (
                <Link
                  key={index}
                  to={item.link}
                  className="group relative overflow-hidden rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300"
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end">
                    <div className="p-6 w-full">
                      <h3 className="text-white font-playfair font-bold text-xl mb-2">
                        {item.name}
                      </h3>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* SUBSCRIBE TO OUR EMAILS */}
        <section className="py-16 px-4 md:px-8 bg-gradient-to-r from-royal-blue to-secondary">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-playfair font-bold text-white mb-4">
              Subscribe to our emails
            </h2>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Be the first to know about new collections and exclusive offers.
            </p>
            
            <form className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-4">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-grow px-6 py-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
              />
              <button
                type="submit"
                className="px-8 py-4 bg-gold text-royal-blue font-bold rounded-lg hover:bg-yellow-300 transition-colors duration-300 shadow-lg"
              >
                Subscribe
              </button>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Homepage;