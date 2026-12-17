import { describe, expect, it } from 'vitest';
import { checkoutSchema, type CheckoutFormValues } from './checkoutSchema';

const valid: CheckoutFormValues = {
  fullName: 'Оксана Незбрицька',
  email: 'oksana@example.com',
  phone: '+380671234567',
  delivery: 'courier',
  city: 'Острог',
  address: 'вул. Семінарська, 2',
  comment: '',
  agree: true,
};

const errorPaths = (values: unknown) => {
  const result = checkoutSchema.safeParse(values);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
};

describe('checkoutSchema', () => {
  it('приймає коректні дані', () => {
    expect(checkoutSchema.safeParse(valid).success).toBe(true);
  });

  it('перевіряє формат телефону й email', () => {
    expect(errorPaths({ ...valid, phone: '0671234567', email: 'not-an-email' })).toEqual(
      expect.arrayContaining(['phone', 'email']),
    );
  });

  it('вимагає адресу лише для курʼєрської доставки', () => {
    expect(errorPaths({ ...valid, address: '' })).toEqual(['address']);
    expect(errorPaths({ ...valid, delivery: 'pickup', address: '' })).toEqual([]);
  });

  it('вимагає згоду з умовами', () => {
    expect(errorPaths({ ...valid, agree: false })).toEqual(['agree']);
  });
});
