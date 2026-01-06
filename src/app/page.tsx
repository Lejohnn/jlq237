import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { 
  ShoppingBag, 
  Smartphone, 
  Laptop, 
  Headphones, 
  Zap,
  Shield,
  Truck
} from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#81ae45] to-[#6d9438] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              JohnnyLaQualité
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-green-100 max-w-3xl mx-auto">
              Votre partenaire de confiance pour tous vos accessoires informatiques à Yaoundé. 
              Qualité garantie, prix compétitifs, livraison rapide sur le campus et en ville.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" variant="secondary">
                <Link href="/products">Découvrir nos produits</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-[#81ae45]">
                <a href="https://wa.me/237658010572" target="_blank" rel="noopener noreferrer">
                  Commander via WhatsApp
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Pourquoi choisir JohnnyLaQualité ?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Nous nous engageons à vous offrir le meilleur service et les meilleurs produits
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-[#81ae45] rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Qualité Garantie</h3>
                <p className="text-gray-600">
                  Tous nos produits sont testés et garantis pour vous assurer la meilleure qualité
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-[#81ae45] rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Livraison Rapide</h3>
                <p className="text-gray-600">
                  Livraison express sur le campus de l'Institut Universitaire Saint Jean et en ville pour satisfaire vos besoins urgents
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-[#81ae45] rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Truck className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Service Client</h3>
                <p className="text-gray-600">
                  Support client disponible via WhatsApp pour toutes vos questions
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Nos Catégories de Produits
            </h2>
            <p className="text-lg text-gray-600">
              Découvrez notre large gamme d'accessoires informatiques
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <Card className="group hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-[#81ae45] rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Smartphone className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900">Accessoires Mobile</h3>
                <p className="text-sm text-gray-600 mt-2">Power banks, câbles, étuis</p>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-[#81ae45] rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Laptop className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900">Accessoires PC</h3>
                <p className="text-sm text-gray-600 mt-2">Souris, claviers, supports</p>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-[#81ae45] rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Headphones className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900">Audio</h3>
                <p className="text-sm text-gray-600 mt-2">Casques, enceintes, micros</p>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-[#81ae45] rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900">Stockage</h3>
                <p className="text-sm text-gray-600 mt-2">Clés USB, disques durs</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-[#81ae45] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Prêt à commander ?
          </h2>
          <p className="text-xl mb-8 text-green-100">
            Parcourez notre catalogue et commandez facilement via WhatsApp
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" variant="secondary">
              <Link href="/products">Voir tous les produits</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-[#81ae45]">
              <a href="https://wa.me/237658010572" target="_blank" rel="noopener noreferrer">
                Nous contacter
              </a>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}