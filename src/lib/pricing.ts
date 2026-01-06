/**
 * Logique métier pour le calcul des prix et bénéfices
 * JohnnyLaQualité - Système de gestion des marges
 */

// Constantes métier
export const ACQUISITION_CONSTRAINT = 1000 // 1000F pour les contraintes d'acquisition
export const GOD_WORK_PERCENTAGE = 0.30 // 30% pour l'œuvre de Dieu

export interface PricingCalculation {
  costPrice: number // Prix d'achat brut
  acquisitionCost: number // Prix d'achat + contraintes
  sellingPrice: number // Prix de vente
  profit: number // Bénéfice avant déduction
  godWorkDonation: number // Montant pour l'œuvre de Dieu (30%)
  netProfit: number // Bénéfice net final
}

/**
 * Calcule tous les prix et bénéfices selon la logique métier
 * @param costPrice Prix d'achat brut
 * @param sellingPrice Prix de vente
 * @returns Calculs complets des prix et bénéfices
 */
export function calculatePricing(costPrice: number, sellingPrice: number): PricingCalculation {
  // Prix d'achat avec contraintes d'acquisition
  const acquisitionCost = costPrice + ACQUISITION_CONSTRAINT
  
  // Bénéfice avant déduction des 30%
  const profit = sellingPrice - acquisitionCost
  
  // Montant réservé à l'œuvre de Dieu (30% du bénéfice)
  const godWorkDonation = profit * GOD_WORK_PERCENTAGE
  
  // Bénéfice net final
  const netProfit = profit - godWorkDonation

  return {
    costPrice,
    acquisitionCost,
    sellingPrice,
    profit,
    godWorkDonation,
    netProfit
  }
}

/**
 * Calcule uniquement le prix d'acquisition (prix d'achat + contraintes)
 * @param costPrice Prix d'achat brut
 * @returns Prix d'acquisition
 */
export function calculateAcquisitionCost(costPrice: number): number {
  return costPrice + ACQUISITION_CONSTRAINT
}

/**
 * Calcule le bénéfice net après déduction des 30% pour l'œuvre de Dieu
 * @param profit Bénéfice brut
 * @returns Bénéfice net et montant pour l'œuvre de Dieu
 */
export function calculateNetProfit(profit: number): { netProfit: number; godWorkDonation: number } {
  const godWorkDonation = profit * GOD_WORK_PERCENTAGE
  const netProfit = profit - godWorkDonation
  
  return { netProfit, godWorkDonation }
}

/**
 * Formate un montant en FCFA
 * @param amount Montant à formater
 * @returns Montant formaté avec le symbole FCFA
 */
export function formatCFA(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Vérifie si l'utilisateur peut voir les détails financiers complets
 * @param userRole Rôle de l'utilisateur
 * @param userPermissions Permissions de l'utilisateur
 * @returns true si l'utilisateur peut voir les détails financiers
 */
export function canViewFinancialDetails(userRole: string, userPermissions: string[] = []): boolean {
  // Super Admin a toujours accès
  if (userRole === 'SUPER_ADMIN') {
    return true
  }
  
  // Vérifier si l'utilisateur a explicitement la permission ViewFinancials
  return userPermissions.includes('financials:view')
}





