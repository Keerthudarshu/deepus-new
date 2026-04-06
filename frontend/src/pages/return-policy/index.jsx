import React from 'react';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import Icon from '../../components/AppIcon';
import { Link } from 'react-router-dom';

const ReturnPolicy = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>Return & Refund Policy - Deepus</title>
        <meta name="description" content="Learn about our return and refund policy at Deepus. Easy returns within 7 days of delivery." />
      </Helmet>

      <Header />

      <main className="flex-1 bg-gradient-to-br from-slate-50 to-white">
        {/* Page Header */}
        <div className="bg-gradient-to-r from-primary to-secondary text-white py-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-playfair font-bold mb-4">
              Deepus — Return & Refund Policy
            </h1>
            <p className="text-lg text-blue-100">
              Effective for all orders placed on or after September 1, 2025
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-5xl mx-auto px-4 py-16">
          {/* Key Takeaways Banner */}
          <div className="bg-gradient-to-r from-gold to-amber-400 rounded-xl p-8 mb-12 shadow-xl">
            <h2 className="text-3xl font-playfair font-bold text-white mb-6 text-center">
              KEY TAKEAWAYS
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-white">
                <div className="flex items-start gap-3">
                  <span className="text-3xl">⏰</span>
                  <div>
                    <h3 className="font-bold mb-1">Return window:</h3>
                    <p className="text-sm">7 days from delivery (approval after quality check).</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-white">
                <div className="flex items-start gap-3">
                  <span className="text-3xl">🛍️</span>
                  <div>
                    <h3 className="font-bold mb-1">Condition:</h3>
                    <p className="text-sm">Items must be unused, in original condition, with tags & packaging</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-white">
                <div className="flex items-start gap-3">
                  <span className="text-3xl">💳</span>
                  <div>
                    <h3 className="font-bold mb-1">Refunds:</h3>
                    <p className="text-sm">Store Credit (₹99/item deduction, instant) or Bank/UPI Refund (₹149–₹199/item deduction, 5–7 days). COD refunds go only to Lagorii Wallet.</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-white">
                <div className="flex items-start gap-3">
                  <span className="text-3xl">🌍</span>
                  <div>
                    <h3 className="font-bold mb-1">International Orders:</h3>
                    <p className="text-sm">No reverse pickup; customers must self-ship items to Lagorii's warehouse.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Policy Section */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-playfair font-bold text-primary mb-4">Main Policy</h2>
            <p className="text-royal-blue">
              To initiate returns: <Link to="/contact" className="text-accent font-semibold hover:underline">Click Here</Link>
            </p>
          </div>

          {/* Eligibility for Return */}
          <section className="mb-12">
            <h2 className="text-2xl font-playfair font-bold text-primary mb-6 border-b-2 border-gold pb-2">
              Eligibility for Return
            </h2>
            <div className="bg-white rounded-lg shadow-md p-6">
              <ul className="space-y-3 text-royal-blue">
                <li className="flex items-start gap-3">
                  <Icon name="Check" size={20} className="text-gold mt-1 flex-shrink-0" />
                  <span>Return requests allowed within 7 days of delivery.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="Check" size={20} className="text-gold mt-1 flex-shrink-0" />
                  <span>Products must be unused, original condition, with all tags/labels intact.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="Check" size={20} className="text-gold mt-1 flex-shrink-0" />
                  <span>Subject to quality control approval.</span>
                </li>
              </ul>
            </div>
          </section>

          {/* Non-Returnable Items */}
          <section className="mb-12">
            <h2 className="text-2xl font-playfair font-bold text-primary mb-6 border-b-2 border-gold pb-2">
              Non-Returnable Items
            </h2>
            <div className="bg-white rounded-lg shadow-md p-6">
              <ul className="space-y-3 text-royal-blue">
                <li className="flex items-start gap-3">
                  <Icon name="X" size={20} className="text-red-500 mt-1 flex-shrink-0" />
                  <span>Innerwear</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="X" size={20} className="text-red-500 mt-1 flex-shrink-0" />
                  <span>Socks & Hair Accessories</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="X" size={20} className="text-red-500 mt-1 flex-shrink-0" />
                  <span>Personalized/Customized Products</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="X" size={20} className="text-red-500 mt-1 flex-shrink-0" />
                  <span>Clearance/Final Sale items</span>
                </li>
              </ul>
            </div>
          </section>

          {/* Refund Methods & Charges */}
          <section className="mb-12">
            <h2 className="text-2xl font-playfair font-bold text-primary mb-6 border-b-2 border-gold pb-2">
              Refund Methods & Charges
            </h2>

            {/* Bank Account / UPI Refunds */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="text-xl font-semibold text-royal-blue mb-4 flex items-center gap-2">
                <Icon name="CreditCard" size={24} className="text-gold" />
                Bank Account / UPI Refunds
              </h3>
              <ul className="space-y-3 text-royal-blue">
                <li className="flex items-start gap-3">
                  <Icon name="Check" size={20} className="text-gold mt-1 flex-shrink-0" />
                  <span>Returns for products <strong>under ₹5,000</strong> will have a <strong>₹149 deduction per item</strong>.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="Check" size={20} className="text-gold mt-1 flex-shrink-0" />
                  <span>For products <strong>₹5,000 or more</strong>, a <strong>₹199 deduction per item</strong> will apply.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="Check" size={20} className="text-gold mt-1 flex-shrink-0" />
                  <span>Processed within <strong>5–7 business days</strong> after QC</span>
                </li>
              </ul>
            </div>

            {/* Cash on Delivery (COD) Orders */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="text-xl font-semibold text-royal-blue mb-4 flex items-center gap-2">
                <Icon name="Wallet" size={24} className="text-gold" />
                Cash on Delivery (COD) Orders
              </h3>
              <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded">
                <p className="text-royal-blue font-medium">
                  Refunds only as <strong>Lagorii Wallet store credits</strong>
                </p>
              </div>
            </div>

            {/* International Orders */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold text-royal-blue mb-4 flex items-center gap-2">
                <Icon name="Globe" size={24} className="text-gold" />
                International Orders
              </h3>
              <ul className="space-y-3 text-royal-blue">
                <li className="flex items-start gap-3">
                  <Icon name="Check" size={20} className="text-gold mt-1 flex-shrink-0" />
                  <span>No reverse pickup outside India</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="Check" size={20} className="text-gold mt-1 flex-shrink-0" />
                  <span>Customers must self-ship to Lagorii warehouse</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="Check" size={20} className="text-gold mt-1 flex-shrink-0" />
                  <span>Refunds can be store credits or original payment refund, as chosen by customer</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="Check" size={20} className="text-gold mt-1 flex-shrink-0" />
                  <span>Order cancellations are subject to a <strong>5% cancellation fee</strong></span>
                </li>
              </ul>
            </div>
          </section>

          {/* General Conditions */}
          <section className="mb-12">
            <h2 className="text-2xl font-playfair font-bold text-primary mb-6 border-b-2 border-gold pb-2">
              General Conditions
            </h2>
            <div className="bg-white rounded-lg shadow-md p-6">
              <ul className="space-y-3 text-royal-blue">
                <li className="flex items-start gap-3">
                  <Icon name="AlertCircle" size={20} className="text-accent mt-1 flex-shrink-0" />
                  <span>Return charges apply per item (not per order)</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="AlertCircle" size={20} className="text-accent mt-1 flex-shrink-0" />
                  <span>Shipping charges & payment gateway fees are non-refundable</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="AlertCircle" size={20} className="text-accent mt-1 flex-shrink-0" />
                  <span>Refunds are processed only after quality check approval</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="AlertCircle" size={20} className="text-accent mt-1 flex-shrink-0" />
                  <span>No direct exchanges → customer must place a new order</span>
                </li>
              </ul>
            </div>
          </section>

          {/* Things to Note */}
          <section className="mb-12">
            <h2 className="text-2xl font-playfair font-bold text-primary mb-6 border-b-2 border-gold pb-2">
              Things to Note
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-white rounded-lg shadow-md p-6 border-l-4 border-accent">
                <div className="flex items-start gap-3">
                  <span className="text-2xl font-bold text-accent">1</span>
                  <p className="text-royal-blue">Refunds differ by payment mode (Store Credit vs Bank/UPI vs COD).</p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
                <div className="flex items-start gap-3">
                  <span className="text-2xl font-bold text-green-500">2</span>
                  <p className="text-royal-blue">Store Credits are fastest (within 48 hrs).</p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
                <div className="flex items-start gap-3">
                  <span className="text-2xl font-bold text-purple-500">3</span>
                  <p className="text-royal-blue">International customers bear self-shipping responsibility.</p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
                <div className="flex items-start gap-3">
                  <span className="text-2xl font-bold text-red-500">4</span>
                  <p className="text-royal-blue">All refunds are strictly post-QC — rejected returns will not be refunded.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Contact Section */}
          <div className="bg-gradient-to-r from-primary to-secondary text-white rounded-xl p-8 text-center">
            <h3 className="text-2xl font-playfair font-bold mb-4">Need Help?</h3>
            <p className="mb-6">
              For any questions about our return policy, please contact our customer support team.
            </p>
            <Link
              to="/contact"
              className="inline-block bg-white text-primary px-8 py-3 rounded-full font-semibold hover:bg-gold hover:text-white transition-all duration-300"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ReturnPolicy;
