import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function ResourcePageFooter() {
  return (
    <footer className="border-t border-gray-200 py-12" style={{backgroundColor: '#FFFFFF'}}>
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Logo and Description */}
          <div className="lg:col-span-1">
            <img
              src="https://ext.same-assets.com/4026891959/417943153.jpeg"
              alt="Government Logo"
              className="h-16 w-auto mb-4"
              crossOrigin="anonymous"
            />
            <p className="text-sm text-gray-600">
              Boosting socio-economic development in South Africa through research and innovation.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><Link href="/about">About NIPMO</Link></li>
              <li><Link href="/resources/guidelines">Functions</Link></li>
              <li><Link href="/news/dsti-nipmo">News & Insights</Link></li>
              <li><Link href="/events">Events</Link></li>
              <li><Link href="/contact">Contact Us</Link></li>
              <li><Link href="/privacy">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Contact Information</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>+27 (0) 12 843 6300</p>
              <p>info@nipmo.org.za</p>
              <p>NIPMO, Building 22, CSIR Campus, Pretoria, South Africa</p>
            </div>
            <div className="flex space-x-4 mt-4">
              <img
                src="https://ext.same-assets.com/4026891959/4095793824.png"
                alt="Facebook"
                className="w-6 h-6"
                crossOrigin="anonymous"
              />
              <svg className="w-6 h-6 fill-current text-gray-600 hover:text-gray-900 transition-colors" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
              <img
                src="https://ext.same-assets.com/4026891959/1180646319.png"
                alt="LinkedIn"
                className="w-6 h-6"
                crossOrigin="anonymous"
              />
            </div>
          </div>

          {/* NIPMO Logo and CTA */}
          <div className="text-center lg:text-left">
            <img
              src="https://ext.same-assets.com/4026891959/2075838640.jpeg"
              alt="NIPMO Logo"
              className="h-12 w-auto mb-4 mx-auto lg:mx-0"
              crossOrigin="anonymous"
            />
            <p className="text-sm text-gray-600 mb-4">
              Empowering South Africa through Intellectual Property and Innovation.
            </p>
            <a href="https://www.kim.nipmo.org.za/authentication/login?returnUrl=%2Fdashboard" target="_blank" rel="noopener noreferrer">
              <Button className="bg-[#a4ba36] hover:bg-[#94a632] text-white">
                Access KIMS Now
                <svg className="ml-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </Button>
            </a>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-8 pt-8 text-center">
          <p className="text-sm text-gray-600">© 2024 NIPMO</p>
        </div>
      </div>
    </footer>
  )
}
