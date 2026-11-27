/**
 * About Us Page — Company information and developer credit.
 */
import { Building2, Zap, Users, Award, ExternalLink } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <title>About Us — Jewaco Electronics</title>
      <meta name="description" content="Learn about Jewaco Electronics - Nigeria's premier destination for premium electronics with negotiable prices." />

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Zap size={32} className="text-blue-600" fill="currentColor" />
          </div>
          <h1 className="text-[32px] md:text-[40px] font-black mb-4">About Jewaco Electronics</h1>
          <p className="text-[16px] md:text-[18px] opacity-90 max-w-2xl mx-auto">
            Nigeria's premier destination for premium electronics with a unique twist — negotiate your best price!
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
        
        {/* Who We Are */}
        <section className="bg-white rounded-2xl p-8 shadow-sm border border-border">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <Building2 size={24} className="text-primary" />
            </div>
            <h2 className="text-[24px] font-bold text-foreground">Who We Are</h2>
          </div>
          <div className="space-y-4 text-[15px] text-muted-foreground leading-relaxed">
            <p>
              Jewaco Electronics is a leading electronics retailer in Nigeria, committed to providing our customers with 
              premium quality products at competitive prices. We specialize in laptops, smartphones, tablets, accessories, 
              and a wide range of consumer electronics.
            </p>
            <p>
              What sets us apart is our unique negotiation system — we believe in transparent pricing and giving our 
              customers the power to negotiate for the best deals. Whether you're a student, professional, or tech 
              enthusiast, we have something for everyone.
            </p>
          </div>
        </section>

        {/* Our Mission */}
        <section className="bg-white rounded-2xl p-8 shadow-sm border border-border">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <Award size={24} className="text-primary" />
            </div>
            <h2 className="text-[24px] font-bold text-foreground">Our Mission</h2>
          </div>
          <div className="space-y-4 text-[15px] text-muted-foreground leading-relaxed">
            <p>
              Our mission is to make premium electronics accessible to everyone in Nigeria. We strive to:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Provide authentic, high-quality electronics from trusted brands</li>
              <li>Offer competitive prices with room for negotiation</li>
              <li>Deliver exceptional customer service and support</li>
              <li>Create a seamless online shopping experience</li>
              <li>Build long-lasting relationships with our customers</li>
            </ul>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="bg-white rounded-2xl p-8 shadow-sm border border-border">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <Users size={24} className="text-primary" />
            </div>
            <h2 className="text-[24px] font-bold text-foreground">Why Choose Jewaco?</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-[16px] font-semibold text-foreground">💰 Negotiable Prices</h3>
              <p className="text-[14px] text-muted-foreground">
                Make an offer on any product and negotiate directly with us for the best deal.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-[16px] font-semibold text-foreground">✅ Authentic Products</h3>
              <p className="text-[14px] text-muted-foreground">
                All our products are 100% genuine and sourced from authorized distributors.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-[16px] font-semibold text-foreground">🚚 Fast Delivery</h3>
              <p className="text-[14px] text-muted-foreground">
                Quick and reliable delivery across Nigeria with order tracking.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-[16px] font-semibold text-foreground">🔒 Secure Payment</h3>
              <p className="text-[14px] text-muted-foreground">
                Multiple payment options including card, bank transfer, and cryptocurrency.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-[16px] font-semibold text-foreground">💬 24/7 Support</h3>
              <p className="text-[14px] text-muted-foreground">
                Our customer support team is always ready to assist you via WhatsApp and email.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-[16px] font-semibold text-foreground">🎁 Loyalty Rewards</h3>
              <p className="text-[14px] text-muted-foreground">
                Earn points with every purchase and refer friends for exclusive benefits.
              </p>
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="bg-white rounded-2xl p-8 shadow-sm border border-border">
          <h2 className="text-[24px] font-bold text-foreground mb-6">Get in Touch</h2>
          <div className="space-y-4 text-[15px] text-muted-foreground">
            <p>
              Have questions or need assistance? We're here to help!
            </p>
            <div className="space-y-2">
              <p><strong className="text-foreground">Email:</strong> support@jewaco.ng</p>
              <p><strong className="text-foreground">WhatsApp:</strong> Available on every product page</p>
              <p><strong className="text-foreground">Location:</strong>Ado-Ekiti, Nigeria</p>
            </div>
          </div>
        </section>

        {/* Developer Credit */}
        <section className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 border border-border">
          <div className="text-center space-y-4">
            <h2 className="text-[20px] font-bold text-foreground">Platform Development</h2>
            <p className="text-[14px] text-muted-foreground max-w-2xl mx-auto">
              The Jewaco Electronics e-commerce platform was professionally developed by iWORKS GLOBAL, 
              a leading technology solutions provider specializing in custom web and mobile applications.
            </p>
            <a
              href="https://share.google/oPD6z15a6Gyjvc3pU"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold text-[14px] hover:bg-blue-700 transition-colors group">

              <span>Visit iWORKS GLOBAL</span>
              <ExternalLink size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </a>
            <p className="text-[12px] text-muted-foreground">
              Need a custom e-commerce platform or web application? Contact iWORKS GLOBAL for professional development services.
            </p>
          </div>
        </section>

      </div>
    </div>);

}