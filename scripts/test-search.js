const testSearch = async () => {
  try {
    console.log('🧪 Testing search functionality...')
    
    // Test différents termes de recherche
    const searchTerms = [
      'disque',
      'Disque',
      'DISQUE',
      'usb',
      'gaming',
      'bluetooth'
    ]
    
    for (const term of searchTerms) {
      console.log(`\n🔍 Testing search for: "${term}"`)
      
      const response = await fetch(`http://localhost:3000/products?search=${encodeURIComponent(term)}`, {
        method: 'GET',
      })
      
      console.log(`Status: ${response.status}`)
      
      if (response.ok) {
        const html = await response.text()
        // Vérifier si la page contient des produits
        if (html.includes('produit') && !html.includes('Aucun produit trouvé')) {
          console.log(`✅ Search successful for "${term}"`)
        } else {
          console.log(`⚠️  No products found for "${term}"`)
        }
      } else {
        console.log(`❌ Search failed for "${term}": ${response.status}`)
      }
      
      // Petite pause entre les requêtes
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    
    console.log('\n🎉 Search tests completed!')
    
  } catch (error) {
    console.error('❌ Test failed:', error.message)
  }
}

testSearch()










