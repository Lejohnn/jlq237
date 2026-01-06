import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent } from '@/components/ui/Card'
import { 
  ShoppingBag, 
  Shield, 
  Zap, 
  Users, 
  Heart,
  Target
} from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#81ae45] to-[#6d9438] text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            À propos de JohnnyLaQualité
          </h1>
          <p className="text-xl text-green-100">
            Votre partenaire de confiance pour tous vos besoins en accessoires informatiques
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Notre Histoire
            </h2>
            <p className="text-lg text-gray-600">
              Découvrez comment JohnnyLaQualité est devenu votre référence en accessoires informatiques
            </p>
          </div>

          <div className="prose prose-lg mx-auto">
            <p className="text-gray-700 leading-relaxed mb-6">
              JohnnyLaQualité est né de la passion pour la technologie et du désir de rendre 
              les accessoires informatiques de qualité accessibles à tous, particulièrement 
              aux étudiants et aux professionnels de notre communauté à Yaoundé.
            </p>
            
            <p className="text-gray-700 leading-relaxed mb-6">
              Spécialisés dans la vente d'accessoires informatiques, nous proposons une large 
              gamme de produits allant des clés USB aux ordinateurs portables, en passant par 
              les accessoires mobiles et audio. Notre engagement : vous offrir des produits 
              de qualité à des prix compétitifs.
            </p>

            <p className="text-gray-700 leading-relaxed">
              Basés à Nkolbisson, Eyang à Yaoundé, nous servons principalement la communauté étudiante 
              de l'Institut Universitaire Saint Jean, tout en étendant nos services aux clients de la ville. 
              Notre approche personnalisée et notre service client exceptionnel font notre différence.
            </p>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Nos Valeurs
            </h2>
            <p className="text-lg text-gray-600">
              Les principes qui guident notre entreprise
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-[#81ae45] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Qualité Garantie</h3>
                <p className="text-gray-600">
                  Chaque produit est soigneusement sélectionné et testé pour garantir 
                  la meilleure qualité et performance.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-[#81ae45] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Service Rapide</h3>
                <p className="text-gray-600">
                  Livraison express sur le campus et en ville. Nous comprenons l'urgence 
                  de vos besoins technologiques.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-[#81ae45] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Service Client</h3>
                <p className="text-gray-600">
                  Support client disponible via WhatsApp. Nous sommes là pour répondre 
                  à toutes vos questions et besoins.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-[#81ae45] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Passion</h3>
                <p className="text-gray-600">
                  Notre passion pour la technologie nous pousse à toujours chercher 
                  les meilleurs produits pour nos clients.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-[#81ae45] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Accessibilité</h3>
                <p className="text-gray-600">
                  Des prix compétitifs pour rendre la technologie accessible à tous, 
                  particulièrement aux étudiants.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-[#81ae45] rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShoppingBag className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Innovation</h3>
                <p className="text-gray-600">
                  Nous suivons les dernières tendances technologiques pour vous proposer 
                  les produits les plus récents.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Notre Mission
          </h2>
          <p className="text-xl text-gray-700 leading-relaxed">
            Rendre la technologie accessible à tous en proposant des accessoires informatiques 
            de qualité à des prix abordables, avec un service client exceptionnel et une 
            livraison rapide. Nous croyons que chaque étudiant de l'Institut Universitaire Saint Jean 
            et chaque professionnel de Yaoundé mérite d'avoir accès aux meilleurs outils technologiques.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  )
}
