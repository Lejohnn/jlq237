const WHATSAPP_NUMBER = "237658010572"

export function generateWhatsAppMessage(productName: string, quantity: number, customerName: string) {
  const message = `Bonjour, je souhaite commander : ${productName} - Quantité : ${quantity}. Mon nom est ${customerName}.`
  return encodeURIComponent(message)
}

export function getWhatsAppUrl(productName: string, quantity: number, customerName: string) {
  const message = generateWhatsAppMessage(productName, quantity, customerName)
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`
}
