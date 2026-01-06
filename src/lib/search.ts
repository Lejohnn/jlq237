/**
 * Fonctions utilitaires pour la recherche
 */

/**
 * Normalise un terme de recherche pour SQLite
 * - Supprime les espaces multiples
 * - Échappe les caractères spéciaux SQL
 */
export function normalizeSearchTerm(term: string): string {
  return term
    .trim()
    .replace(/\s+/g, ' ') // Remplace les espaces multiples par un seul
    .replace(/[%_\\]/g, '\\$&') // Échappe les caractères spéciaux SQL
}

/**
 * Génère les conditions de recherche pour Prisma avec SQLite
 */
export function generateSearchConditions(searchTerm: string) {
  const normalizedTerm = normalizeSearchTerm(searchTerm)
  
  if (!normalizedTerm) {
    return []
  }

  // Pour SQLite, on peut utiliser plusieurs approches :
  // 1. Recherche exacte (plus rapide)
  // 2. Recherche avec LIKE (plus flexible mais plus lent)
  // 3. Recherche avec plusieurs variantes (recommandé)

  return [
    // Recherche dans le nom
    { name: { contains: normalizedTerm } },
    // Recherche dans la description
    { description: { contains: normalizedTerm } },
    // Recherche dans la description courte
    { shortDescription: { contains: normalizedTerm } },
    // Recherche avec le terme en minuscules (pour améliorer la compatibilité)
    { name: { contains: normalizedTerm.toLowerCase() } },
    // Recherche avec le terme en majuscules
    { name: { contains: normalizedTerm.toUpperCase() } }
  ]
}

/**
 * Génère les conditions de recherche pour une recherche insensible à la casse
 * (simulation avec SQLite)
 */
export function generateCaseInsensitiveSearchConditions(searchTerm: string) {
  const normalizedTerm = normalizeSearchTerm(searchTerm)
  
  if (!normalizedTerm) {
    return []
  }

  // Créer plusieurs variantes du terme de recherche
  const variants = [
    normalizedTerm,
    normalizedTerm.toLowerCase(),
    normalizedTerm.toUpperCase(),
    // Capitaliser la première lettre
    normalizedTerm.charAt(0).toUpperCase() + normalizedTerm.slice(1).toLowerCase()
  ]

  // Supprimer les doublons
  const uniqueVariants = [...new Set(variants)]

  const conditions = []
  
  for (const variant of uniqueVariants) {
    conditions.push(
      { name: { contains: variant } },
      { description: { contains: variant } },
      { shortDescription: { contains: variant } }
    )
  }

  return conditions
}










