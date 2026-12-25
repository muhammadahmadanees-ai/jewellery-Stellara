// Read the recorded method for confirmation emails; never assume a past order was COD.
export function confirmationPaymentLabel(message) {
  const payment = String(message || '').match(/^Payment Method:\s*([^\r\n]+)/im)?.[1]?.trim() || '';
  if (/^(?:SadaPay\s*\/\s*Bank Transfer|SadaPay|Bank Transfer)(?:\s*\(Advance Payment\))?$/i.test(payment)) {
    return 'SadaPay / Bank Transfer (Advance Payment)';
  }
  if (/^(?:Cash on Delivery(?:\s*\(COD\))?|COD)$/i.test(payment)) return 'Cash on delivery (past order)';
  if (/^Card Payment(?:\s*\(Paid in Advance\))?$/i.test(payment)) return 'Advance payment (legacy order record)';
  return 'Payment method not recorded; contact STELLARA to confirm';
}
