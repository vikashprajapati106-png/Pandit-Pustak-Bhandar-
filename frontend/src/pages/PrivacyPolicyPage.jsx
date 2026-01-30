import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const PrivacyPolicyPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-[#3D6B1F] shadow-md">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center space-x-4">
          <button
            onClick={() => navigate('/')}
            className="text-white hover:bg-green-700 p-2 rounded transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-white text-2xl font-bold">Privacy Policy</h1>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Privacy Policy</h2>
          <p className="text-sm text-gray-600 mb-8">Last updated: {new Date().toLocaleDateString('en-IN')}</p>

          <div className="space-y-6 text-gray-700">
            {/* Introduction */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-3">1. Introduction</h3>
              <p>
                Welcome to Pandit Pustak Bhandar BKP ("we," "our," or "us"). We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application and website.
              </p>
            </section>

            {/* Information We Collect */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-3">2. Information We Collect</h3>
              <p className="mb-3">We collect information that you provide directly to us, including:</p>
              <ul className="list-disc ml-6 space-y-2">
                <li><strong>Account Information:</strong> Name, email address, phone number, and password when you create an account</li>
                <li><strong>Order Information:</strong> Delivery address, payment information, and purchase history</li>
                <li><strong>Communication:</strong> Information you provide when you contact us for customer support</li>
                <li><strong>Device Information:</strong> Device type, operating system, and browser information</li>
                <li><strong>Usage Data:</strong> Pages visited, products viewed, and search queries</li>
              </ul>
            </section>

            {/* How We Use Your Information */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-3">3. How We Use Your Information</h3>
              <p className="mb-3">We use the information we collect to:</p>
              <ul className="list-disc ml-6 space-y-2">
                <li>Process and fulfill your orders</li>
                <li>Provide customer support and respond to your inquiries</li>
                <li>Send you order confirmations, updates, and promotional communications</li>
                <li>Improve our services, website, and mobile application</li>
                <li>Prevent fraud and enhance security</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            {/* Information Sharing */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-3">4. Information Sharing and Disclosure</h3>
              <p className="mb-3">We do not sell your personal information. We may share your information with:</p>
              <ul className="list-disc ml-6 space-y-2">
                <li><strong>Service Providers:</strong> Third-party companies that help us deliver products and services</li>
                <li><strong>Payment Processors:</strong> To process your payments securely</li>
                <li><strong>Delivery Partners:</strong> To deliver your orders</li>
                <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
              </ul>
            </section>

            {/* Data Security */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-3">5. Data Security</h3>
              <p>
                We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
              </p>
            </section>

            {/* Your Rights */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-3">6. Your Rights and Choices</h3>
              <p className="mb-3">You have the right to:</p>
              <ul className="list-disc ml-6 space-y-2">
                <li>Access, update, or delete your personal information</li>
                <li>Opt-out of marketing communications</li>
                <li>Request a copy of your data</li>
                <li>Close your account at any time</li>
              </ul>
              <p className="mt-3">
                To exercise these rights, please contact us at: <strong>9608663140</strong>
              </p>
            </section>

            {/* Cookies */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-3">7. Cookies and Tracking Technologies</h3>
              <p>
                We use cookies and similar tracking technologies to enhance your experience, analyze usage patterns, and deliver personalized content. You can control cookies through your browser settings.
              </p>
            </section>

            {/* Children's Privacy */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-3">8. Children's Privacy</h3>
              <p>
                Our services are not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. If you believe we have collected information from a child under 13, please contact us immediately.
              </p>
            </section>

            {/* Changes to Policy */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-3">9. Changes to This Privacy Policy</h3>
              <p>
                We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date.
              </p>
            </section>

            {/* Contact Information */}
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-3">10. Contact Us</h3>
              <p className="mb-3">If you have any questions about this Privacy Policy, please contact us:</p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="font-semibold">Pandit Pustak Bhandar BKP</p>
                <p>Location: BKP, Bihar</p>
                <p>Phone: <a href="tel:9608663140" className="text-blue-600">9608663140</a></p>
                <p>Website: <a href="https://pandit-pustak.preview.emergentagent.com" className="text-blue-600">pandit-pustak.preview.emergentagent.com</a></p>
              </div>
            </section>

            {/* Hindi Version */}
            <section className="border-t pt-6 mt-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">गोपनीयता नीति (हिंदी में)</h2>
              <p className="mb-4">
                हम आपकी व्यक्तिगत जानकारी और गोपनीयता के अधिकार की रक्षा के लिए प्रतिबद्ध हैं। यह नीति बताती है कि हम आपकी जानकारी कैसे एकत्र, उपयोग और सुरक्षित करते हैं।
              </p>
              <p className="mb-4">
                <strong>हम क्या जानकारी एकत्र करते हैं:</strong> नाम, ईमेल, फोन नंबर, पता, और ऑर्डर की जानकारी।
              </p>
              <p className="mb-4">
                <strong>हम इसका उपयोग कैसे करते हैं:</strong> ऑर्डर प्रोसेस करने, डिलीवरी करने, और ग्राहक सेवा प्रदान करने के लिए।
              </p>
              <p className="mb-4">
                <strong>आपके अधिकार:</strong> आप अपनी जानकारी देख, अपडेट या डिलीट कर सकते हैं।
              </p>
              <p>
                <strong>संपर्क:</strong> किसी भी सवाल के लिए हमें कॉल करें: <strong>9608663140</strong>
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PrivacyPolicyPage;
