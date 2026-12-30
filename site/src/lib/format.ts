const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

/** 1250 → ₹1,250 */
export const inr = (amount: number) => rupees.format(amount);

export const percentOff = ({ price, mrp }: { price: number; mrp: number }) => Math.round((1 - price / mrp) * 100);
