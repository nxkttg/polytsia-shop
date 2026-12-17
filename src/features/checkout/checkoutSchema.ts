import { z } from 'zod';

/**
 * Схема форми оформлення замовлення. Тип даних форми виводиться зі схеми,
 * тож валідація й TypeScript ніколи не розходяться.
 */
export const checkoutSchema = z
  .object({
    fullName: z.string().trim().min(3, 'Вкажіть імʼя та прізвище').max(80, 'Не більше 80 символів'),
    email: z.email('Невірний формат email'),
    phone: z
      .string()
      .trim()
      .regex(/^\+380\d{9}$/, 'Телефон у форматі +380XXXXXXXXX'),
    delivery: z.enum(['courier', 'pickup'], { error: 'Оберіть спосіб доставки' }),
    city: z.string().trim().min(2, 'Вкажіть місто'),
    address: z.string().trim(),
    comment: z.string().trim().max(300, 'Не більше 300 символів'),
    agree: z.boolean().refine((value) => value, 'Потрібна згода з умовами'),
  })
  .superRefine((data, ctx) => {
    // Адреса обовʼязкова лише для курʼєрської доставки.
    if (data.delivery === 'courier' && data.address.length < 5) {
      ctx.addIssue({
        code: 'custom',
        path: ['address'],
        message: 'Для курʼєра потрібна адреса (вулиця, будинок)',
      });
    }
  });

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const checkoutDefaults: CheckoutFormValues = {
  fullName: '',
  email: '',
  phone: '+380',
  delivery: 'courier',
  city: '',
  address: '',
  comment: '',
  agree: false,
};
