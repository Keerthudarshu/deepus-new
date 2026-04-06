import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';

const ProductDetails = ({ product }) => {
  const [activeTab, setActiveTab] = useState('description');
  const [returnType, setReturnType] = useState('domestic');

  const tabs = [
    { id: 'description', label: 'Description', icon: 'FileText' },
    { id: 'returns', label: 'Returns', icon: 'RotateCcw' },
    { id: 'reviews', label: 'Reviews', icon: 'Star' },
    { id: 'shipping', label: 'Shipping', icon: 'Truck' }
  ];

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-1 mb-6 border-b border-border">
        {tabs?.map((tab) => (
          <button
            key={tab?.id}
            onClick={() => setActiveTab(tab?.id)}
            className={`flex items-center gap-2 px-4 py-3 font-body font-medium transition-colors duration-200 border-b-2 ${
              activeTab === tab?.id
                ? 'text-primary border-primary' :'text-muted-foreground border-transparent hover:text-foreground'
            }`}
          >
            <Icon name={tab?.icon} size={16} />
            <span className="hidden sm:inline">{tab?.label}</span>
          </button>
        ))}
      </div>
      {/* Tab Content */}
      <div className="space-y-4">
        {activeTab === 'description' && (
          <div className="space-y-4">
            <h3 className="font-heading font-semibold text-lg text-foreground">
              Product Description
            </h3>
            <div className="font-body text-muted-foreground space-y-3">
              <div className="whitespace-pre-line">
                {(() => {
                  // Remove any 'Key Features:' block from the description to avoid duplicate display
                  const desc = product?.description || '';
                  if (!desc) return 'No description available.';
                  const cleaned = desc.replace(/(?:key features?|features?):\s*[\s\S]*?(?:\n\n|$)/i, '').trim();
                  return cleaned || 'No description available.';
                })()}
              </div>
              {product?.features && product?.features.length > 0 && (
                <div className="space-y-2 mt-4">
                  <h4 className="font-medium text-foreground">Key Features:</h4>
                  <ul className="list-disc list-inside space-y-1">
                    {product?.features?.map((feature, index) => (
                      <li key={index}>{feature}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'returns' && (
          <div className="space-y-4">
            <h3 className="font-heading font-semibold text-lg text-foreground mb-4">
              Our Return Policy
            </h3>
            <p className="font-body text-muted-foreground mb-6">
              Your satisfaction is our priority! Enjoy a worry free shopping experience with our 3 day hassle-free <span className="font-semibold">return policy</span>.
            </p>
            
            {/* Return Type Buttons */}
            <div className="flex gap-4 mb-6 flex-wrap">
              <button 
                onClick={() => setReturnType('domestic')}
                className={`px-6 py-2 rounded-full font-semibold transition-all duration-300 ${
                  returnType === 'domestic'
                    ? 'bg-accent text-white'
                    : 'border-2 border-accent text-accent hover:bg-accent hover:text-white'
                }`}
              >
                Domestic (India)
              </button>
              <button 
                onClick={() => setReturnType('international')}
                className={`px-6 py-2 rounded-full font-semibold transition-all duration-300 ${
                  returnType === 'international'
                    ? 'bg-accent text-white'
                    : 'border-2 border-accent text-accent hover:bg-accent hover:text-white'
                }`}
              >
                International (Outside India)
              </button>
            </div>
            
            {/* Return Policy Content */}
            <div className="space-y-3">
              {returnType === 'domestic' ? (
                <>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Request a return within 3 days of delivery via our returns portal.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Please send items unused, in original condition, with all tags/packaging.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Innerwear, socks & hair accessories, personalized/customized items, and clearance/final sale pieces.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">₹99 per item; non-expiring credits added within 48 hours after QC.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Bank/UPI refunds: ₹149 per item (for items priced less than ₹5,000) or ₹199 per item (for items priced ₹5,000+); processed within 5-7 business days after QC.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Refunds are issued to Lagorii Wallet (store credits).</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Return charges apply per item; shipping and payment-gateway fees aren't refundable.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Refunds are post-QC approval; rejected returns aren't refunded. We don't do direct exchanges—please place a new order.</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Request a return within 3 days of delivery via our returns portal.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Please send items unused, in original condition, with all tags/packaging.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Innerwear, socks & hair accessories, personalized/customized items, and clearance/final sale pieces are non-returnable.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">No reverse pickup outside India—please self-ship to our warehouse (address on the returns page).</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Lagorii Wallet credits or refund to original payment method.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Processed 5-7 business days after QC.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-accent font-bold mt-1">•</span>
                    <p className="font-body text-muted-foreground">Order cancellations are subject to a 5% cancellation fee.</p>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-semibold text-lg text-foreground">
                Customer Reviews
              </h3>
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-accent text-lg">★</span>
                  ))}
                </div>
                <span className="font-body text-muted-foreground text-sm">(4.8 out of 5)</span>
              </div>
            </div>

            {/* Review Cards */}
            <div className="space-y-4">
              {/* Review 1 */}
              <div className="border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-foreground">Priya Sharma</h4>
                    <p className="text-sm text-muted-foreground">Verified Purchase</p>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="text-accent">★</span>
                    ))}
                  </div>
                </div>
                <p className="font-body text-muted-foreground">
                  Absolutely loved this product! The quality is exceptional and the fit is perfect. My son looked adorable in this outfit at the wedding. Highly recommend Deepus for anyone looking for premium kids wear.
                </p>
                <p className="text-xs text-muted-foreground">Reviewed on December 10, 2025</p>
              </div>

              {/* Review 2 */}
              <div className="border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-foreground">Anjali Patel</h4>
                    <p className="text-sm text-muted-foreground">Verified Purchase</p>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="text-accent">★</span>
                    ))}
                  </div>
                </div>
                <p className="font-body text-muted-foreground">
                  The fabric quality is outstanding! Very comfortable for my daughter to wear all day. The colors are vibrant and the stitching is neat. Worth every penny. Will definitely order again.
                </p>
                <p className="text-xs text-muted-foreground">Reviewed on December 5, 2025</p>
              </div>

              {/* Review 3 */}
              <div className="border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-foreground">Rajesh Kumar</h4>
                    <p className="text-sm text-muted-foreground">Verified Purchase</p>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={i < 4 ? "text-accent" : "text-gray-300"}>★</span>
                    ))}
                  </div>
                </div>
                <p className="font-body text-muted-foreground">
                  Good quality product. The delivery was fast and the packaging was excellent. My only suggestion would be to have more size options available. Overall, very satisfied with the purchase.
                </p>
                <p className="text-xs text-muted-foreground">Reviewed on November 28, 2025</p>
              </div>

              {/* Review 4 */}
              <div className="border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-foreground">Meera Singh</h4>
                    <p className="text-sm text-muted-foreground">Verified Purchase</p>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="text-accent">★</span>
                    ))}
                  </div>
                </div>
                <p className="font-body text-muted-foreground">
                  Beautiful traditional wear! The embroidery work is exquisite and the attention to detail is impressive. Perfect for festive occasions. Deepus has become my go-to store for ethnic kids wear.
                </p>
                <p className="text-xs text-muted-foreground">Reviewed on November 20, 2025</p>
              </div>

              {/* Review 5 */}
              <div className="border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-foreground">Divya Nair</h4>
                    <p className="text-sm text-muted-foreground">Verified Purchase</p>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="text-accent">★</span>
                    ))}
                  </div>
                </div>
                <p className="font-body text-muted-foreground">
                  Excellent quality and beautiful design! My daughter wore this to a family function and received so many compliments. The material is soft and breathable. Customer service was also very helpful.
                </p>
                <p className="text-xs text-muted-foreground">Reviewed on November 15, 2025</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'shipping' && (
          <div className="space-y-4">
            <h3 className="font-heading font-semibold text-lg text-foreground">
              Shipping Information
            </h3>
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Icon name="MapPin" size={16} className="text-primary" />
                  <span className="font-body font-medium text-foreground">
                    Bengaluru
                  </span>
                </div>
                <p className="font-caption text-sm text-muted-foreground">
                  Free shipping on orders above ₹500
                </p>
                <p className="font-caption text-sm text-muted-foreground">
                  Delivery in 1-2 business days
                </p>
              </div>
              
              <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Icon name="MapPin" size={16} className="text-secondary" />
                  <span className="font-body font-medium text-foreground">
                    Other Cities
                  </span>
                </div>
                <p className="font-caption text-sm text-muted-foreground">
                  Free shipping on orders above ₹1000
                </p>
                <p className="font-caption text-sm text-muted-foreground">
                  Delivery in 3-5 business days
                </p>
              </div>

              <div className="flex items-center gap-2 p-3 bg-success/10 rounded-lg">
                <Icon name="CheckCircle" size={16} className="text-success" />
                <span className="font-caption text-sm text-success font-medium">
                  Cash on Delivery Available
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;