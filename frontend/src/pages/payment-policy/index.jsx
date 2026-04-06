import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';

const PaymentPolicy = () => {
  const [activeTab, setActiveTab] = useState('methods');

  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>Payments & Invoices | Deepus</title>
        <meta name="description" content="Learn about our secure payment methods and security measures at Deepus." />
      </Helmet>
      <Header />
      <main className="flex-1 bg-white">
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="md:col-span-1">
              <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-6">
                PAYMENTS & INVOICES
              </h3>
              <nav className="space-y-3">
                <button
                  onClick={() => setActiveTab('methods')}
                  className={`w-full text-left px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === 'methods'
                      ? 'bg-orange-100 text-orange-900 border border-orange-300'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Payment Methods
                </button>
                <button
                  onClick={() => setActiveTab('security')}
                  className={`w-full text-left px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === 'security'
                      ? 'bg-orange-100 text-orange-900 border border-orange-300'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Payment Security
                </button>
              </nav>
              <div className="mt-12 pt-8 border-t border-gray-200">
                <p className="text-sm text-gray-600 mb-2">Can't find what you're looking for?</p>
                <Link to="/contact" className="text-blue-600 font-medium hover:underline">
                  Contact us
                </Link>
              </div>
            </div>

            {/* Main Content */}
            <div className="md:col-span-3">

              {/* Payment Methods Tab */}
              {activeTab === 'methods' && (
                <div>
                  <h1 className="text-4xl font-bold text-gray-900 mb-2">Payment Methods</h1>
                  <p className="text-sm text-gray-500 mb-6">Updated: September 2025</p>
                  <p className="text-gray-600 mb-8">We support quick, secure checkout across UPI, cards, netbanking, and more.</p>

                  <h3 className="font-bold text-gray-900 mb-6">We accept:</h3>

                  {/* Payment Methods List */}
                  <div className="space-y-3 mb-8">
                    {[
                      { name: 'VISA', logo: '/assets/images/payment logo/visa.jpeg' },
                      { name: 'Mastercard', logo: '/assets/images/payment logo/Mastercard.png' },
                      { name: 'PayPal', logo: '/assets/images/payment logo/PayPal.png' },
                      { name: 'American Express', logo: '/assets/images/payment logo/American Express.png' },
                      { name: 'NetBanking', logo: '/assets/images/payment logo/NetBanking.png' },
                      { name: 'UPI', logo: '/assets/images/payment logo/UPI.png' },
                      { name: 'RuPay', logo: '/assets/images/payment logo/RuPay.png' },
                      { name: 'Cash On Delivery', logo: '/assets/images/payment logo/Cash_On_Delivery.png' }
                    ].map((method) => (
                      <div key={method.name} className="flex items-center gap-4">
                        <img src={method.logo} alt={method.name} className="h-8 w-auto object-contain" />
                        <span className="text-gray-700">{method.name}</span>
                      </div>
                    ))}
                  </div>

                  {/* Availability Note */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-8 text-sm text-gray-600">
                    <p>Available payment methods may vary by order value or account history. COD may be disabled for repeated rejections or high return patterns.</p>
                  </div>

                  {/* Payment Security Section */}
                  <h3 className="font-bold text-gray-900 mb-4 text-lg">Payment Security</h3>
                  <p className="text-gray-600 mb-4">
                    All transactions are processed securely. We do not store your card details. Card data is encrypted with industry standards during transmission.
                  </p>

                  {/* Gift Cards */}
                  <h3 className="font-bold text-gray-900 mb-4 text-lg">Gift Cards / Store Credits</h3>
                  <p className="text-gray-600">
                    You can redeem gift cards or store credits during checkout. They can be combined with other payment methods if the balance is insufficient.
                  </p>
                </div>
              )}

              {/* Payment Security Tab */}
              {activeTab === 'security' && (
                <div>
                  <h1 className="text-4xl font-bold text-gray-900 mb-3">Payment Security</h1>
                  <p className="text-gray-600 mb-8">We invest in best-in-class systems and certifications to keep your data safe.</p>

                  {/* Security Features with Emojis */}
                  <div className="space-y-4 mb-8">
                    <div className="flex items-start gap-4">
                      <span className="text-2xl">🔒</span>
                      <p className="text-gray-700 pt-1">PCI-DSS compliant processing and encryption.</p>
                    </div>
                    <div className="flex items-start gap-4">
                      <span className="text-2xl">💳</span>
                      <p className="text-gray-700 pt-1">Card data is never stored on our servers.</p>
                    </div>
                    <div className="flex items-start gap-4">
                      <span className="text-2xl">✅</span>
                      <p className="text-gray-700 pt-1">3-D Secure / OTP flows where applicable.</p>
                    </div>
                  </div>

                  {/* Hold Info */}
                  <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-900">
                    <p>If a payment fails, your bank may place a temporary hold. It will auto‑reverse as per their timelines.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PaymentPolicy;
