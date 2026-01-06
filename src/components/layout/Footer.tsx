import Link from 'next/link'
import { Phone, Mail, MapPin } from 'lucide-react'
import { LogoIcon } from '@/components/ui/Logo'

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo et description */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <LogoIcon size="lg" className="brightness-0 invert" />
              <span className="text-xl font-bold">JohnnyLaQualité</span>
            </div>
            <p className="text-gray-300 mb-4 max-w-md">
              Votre partenaire de confiance pour tous vos accessoires informatiques à Yaoundé. 
              Qualité garantie, prix compétitifs, service client exceptionnel.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://wa.me/658010572"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-300 hover:text-[#81ae45] transition-colors"
              >
                <Phone className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Liens rapides */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Liens rapides</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-gray-300 hover:text-[#81ae45] transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link href="/products" className="text-gray-300 hover:text-[#81ae45] transition-colors">
                  Produits
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-gray-300 hover:text-[#81ae45] transition-colors">
                  À propos
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-300 hover:text-[#81ae45] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-[#81ae45]" />
                <a
                  href="https://wa.me/237658010572"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-[#81ae45] transition-colors"
                >
                  +237 65 80 10 572
                </a>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-[#81ae45]" />
                <span className="text-gray-300">contact@johnnylaqualite.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-[#81ae45]" />
                <span className="text-gray-300">Nkolbisson, Eyang - Yaoundé, Cameroun</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-400">
            © 2024 JohnnyLaQualité. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  )
}
