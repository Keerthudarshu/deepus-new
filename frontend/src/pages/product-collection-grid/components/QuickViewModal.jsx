import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';

const QuickViewModal = ({ product, isOpen, onClose, onAddToCart }) => {
  const [selectedVariant, setSelectedVariant] = useState(product?.variants?.[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [displayImage, setDisplayImage] = useState(product?.image || product?.imageUrl);

  // Sync modal state whenever product changes or modal opens
  useEffect(() => {
    if (!product) return;
    const firstVariant = product?.variants?.[0] || null;
    setSelectedVariant(firstVariant);
    setQuantity(1);
    setSelectedImageIndex(0);
    setDisplayImage(firstVariant?.mainImage || product?.image || product?.imageUrl);
  }, [product, isOpen]);

  if (!isOpen || !product) return null;

  const calculateSavings = (originalPrice, salePrice) => {
    if (!originalPrice || !salePrice || originalPrice <= salePrice) return 0;
    return Math.round(((originalPrice - salePrice) / originalPrice) * 100);
  };

  // ...existing code...

  const currentPrice = selectedVariant?.salePrice || product?.salePrice;
  const originalPrice = selectedVariant?.originalPrice || product?.originalPrice;
  const savings = calculateSavings(originalPrice, currentPrice);

  const availableStock = selectedVariant?.stock ?? product?.stockQuantity ?? null;

  const productImages = product?.gallery || [product?.image];

  const handleAddToCart = () => {
    onAddToCart(product, selectedVariant, quantity);
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/50 z-[1004]"
        onClick={onClose}
      />
      {/* Modal */}
      <div className="fixed inset-4 md:inset-8 lg:inset-16 bg-card rounded-lg shadow-warm-xl z-[1004] overflow-hidden">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="font-heading font-semibold text-lg text-foreground">
              Quick View
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-full transition-colors duration-200"
            >
              <Icon name="X" size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
              {/* Product Images */}
              <div className="space-y-4">
                <div className="w-full max-h-[500px] rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                  <Image
                    src={displayImage || productImages?.[selectedImageIndex]}
                    alt={product?.name}
                    className="w-full h-full max-h-[500px] object-contain"
                  />
                </div>
                
                {productImages?.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto">
                    {productImages?.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImageIndex(index)}
                        className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors duration-200 ${
                          selectedImageIndex === index
                            ? 'border-primary' :'border-border hover:border-primary/50'
                        }`}
                      >
                        <Image
                          src={image}
                          alt={`${product?.name} ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Details */}
              <div className="space-y-6">
                {/* Product Name & Rating */}
                <div className="space-y-3">
                  <h1 className="font-heading font-bold text-2xl text-foreground">
                    {product?.name}
                  </h1>
                  
                  {/* Rating removed from UI */}
                </div>

                {/* Badges */}
                {product?.badges && product?.badges?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {product?.badges?.map((badge, index) => (
                      <span
                        key={index}
                        className="bg-primary/10 text-primary text-sm font-caption font-medium px-3 py-1 rounded-full border border-primary/20"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                )}

                {/* Price */}
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="font-data font-bold text-3xl text-foreground">
                      ₹{currentPrice}
                    </span>
                    {originalPrice && originalPrice > currentPrice && (
                      <span className="font-data text-xl text-muted-foreground line-through">
                        ₹{originalPrice}
                      </span>
                    )}
                    {savings > 0 && (
                      <span className="bg-success text-success-foreground text-sm font-caption font-bold px-2 py-1 rounded-full">
                        {savings}% OFF
                      </span>
                    )}
                  </div>
                  {savings > 0 && (
                    <p className="font-caption text-success">
                      You save ₹{((parseFloat(originalPrice) || 0) - (parseFloat(currentPrice) || 0)).toFixed(2)}
                    </p>
                  )}
                </div>

                {/* Size Variant Selection */}
                {product?.variants && product?.variants?.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-body font-semibold text-foreground">
                      Size Options:
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {product?.variants?.map((variant, index) => (
                        <button
                          key={variant?.id || index}
                          onClick={() => {
                            setSelectedVariant(variant);
                            const variantImage = variant?.mainImage || product?.image || product?.imageUrl;
                            setDisplayImage(variantImage);
                          }}
                          className={`min-w-[2.25rem] h-9 px-3 rounded-full border text-sm font-medium transition-all flex items-center justify-center ${
                            selectedVariant?.id === variant?.id
                              ? 'border-royal-blue text-royal-blue bg-royal-blue/10'
                              : 'border-gray-300 text-foreground hover:border-royal-blue'
                          }`}
                          title={variant?.size || `Size ${index + 1}`}
                        >
                          {variant?.size || '—'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity Selector */}
                <div className="space-y-3">
                  <h3 className="font-body font-semibold text-foreground">
                    Quantity:
                  </h3>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 rounded-lg border border-border flex items-center justify-center hover:bg-muted transition-colors duration-200"
                      disabled={quantity <= 1}
                    >
                      <Icon name="Minus" size={16} />
                    </button>
                    <span className="font-data font-semibold text-lg w-12 text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(Math.min((availableStock ?? Infinity), quantity + 1))}
                      className="w-10 h-10 rounded-lg border border-border flex items-center justify-center hover:bg-muted transition-colors duration-200"
                      disabled={availableStock !== null && quantity >= availableStock}
                    >
                      <Icon name="Plus" size={16} />
                    </button>
                  </div>
                </div>

                {/* Description */}
                {product?.shortDescription && (
                  <div className="space-y-2">
                    <h3 className="font-body font-semibold text-foreground">
                      Description:
                    </h3>
                    <p className="font-body text-muted-foreground leading-relaxed">
                      {product?.shortDescription}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Button
                    variant="default"
                    fullWidth
                    onClick={handleAddToCart}
                    iconName="ShoppingCart"
                    iconPosition="left"
                  >
                    Add to Cart - ₹{(currentPrice * quantity)?.toFixed(2)}
                  </Button>
                  
                  <Link to={`/product-detail-page?id=${product?.id}`}>
                    <Button variant="outline" fullWidth onClick={onClose}>
                      View Full Details
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default QuickViewModal;