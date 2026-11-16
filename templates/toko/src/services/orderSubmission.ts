import { formatRupiah } from '../data/products';
import type { ConfirmedOrderSummary, DetailedCartItem } from '../stores/cartStore';
import type { ShippingZone } from '../data/storefront';

export interface OrderSubmissionPayload {
  brandName: string;
  whatsappNumber: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail?: string;
  buyerAddress: string;
  postalCode?: string;
  notes?: string;
  shippingZone: ShippingZone;
  billableKg: number;
  shippingFee: number;
  isFreeShipping: boolean;
  paymentMethodLabel: string;
  items: DetailedCartItem[];
  subtotal: number;
  grandTotal: number;
}

export interface OrderSubmissionResult {
  mode: 'manual-whatsapp';
  confirmedBackendPayment: false;
  summary: ConfirmedOrderSummary;
}

function generateOrderRef(): string {
  const d = new Date();
  const datePart = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const randPart = String(Math.floor(1000 + Math.random() * 9000));
  return `KRL-${datePart}-${randPart}`;
}

/**
 * Integration boundary for order creation.
 * Currently produces a local unconfirmed draft summary for manual WhatsApp / bank verification.
 * Replace the body with an authenticated backend POST request when a transaction API is provisioned.
 */
export async function submitOrderDraft(payload: OrderSubmissionPayload): Promise<OrderSubmissionResult> {
  const orderRef = generateOrderRef();
  const waNumber = payload.whatsappNumber.replace(/[^0-9]/g, '') || '6281234567890';

  const lines = [
    `Halo ${payload.brandName}, saya ingin mengonfirmasi pesanan:`,
    `No. Referensi: ${orderRef}`,
    ...payload.items.map(
      i => `- ${i.product.name} [${i.product.sku}] (${i.variantLabel}) x${i.quantity} = ${formatRupiah(i.lineTotal)}`
    ),
    `Subtotal: ${formatRupiah(payload.subtotal)}`,
    `Pengiriman (${payload.shippingZone.label}, ${payload.billableKg} kg): ${payload.isFreeShipping ? 'Gratis (Rp 0)' : formatRupiah(payload.shippingFee)}`,
    `Total Estimasi Bayar: ${formatRupiah(payload.grandTotal)}`,
    `Metode Konfirmasi Bayar: ${payload.paymentMethodLabel}`,
    `Penerima: ${payload.buyerName} (${payload.buyerPhone})`,
    `Alamat: ${payload.buyerAddress}${payload.postalCode ? ' ' + payload.postalCode : ''}`,
    ...(payload.notes ? [`Catatan: ${payload.notes}`] : [])
  ];

  const messageText = lines.join('\n');
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(messageText)}`;

  return {
    mode: 'manual-whatsapp',
    confirmedBackendPayment: false,
    summary: {
      orderRef,
      createdAtIso: new Date().toISOString(),
      buyerName: payload.buyerName,
      buyerPhone: payload.buyerPhone,
      buyerEmail: payload.buyerEmail || undefined,
      buyerAddress: payload.buyerAddress,
      postalCode: payload.postalCode || undefined,
      notes: payload.notes || undefined,
      shippingZoneLabel: payload.shippingZone.label,
      shippingEta: payload.shippingZone.etaDays,
      billableKg: payload.billableKg,
      paymentMethod: payload.paymentMethodLabel,
      items: payload.items.map(i => ({
        sku: `${i.product.sku}-${i.variantOption.skuSuffix}`,
        name: i.product.name,
        variantLabel: i.variantLabel,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        lineTotal: i.lineTotal,
        imageUrl: i.variantOption.imageUrl || i.product.imageUrl
      })),
      subtotal: payload.subtotal,
      shippingFee: payload.shippingFee,
      grandTotal: payload.grandTotal,
      waUrl,
      messageText
    }
  };
}
