import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactNode } from 'react';
import { useForm, useWatch, type FieldErrors } from 'react-hook-form';
import { checkoutDefaults, checkoutSchema, type CheckoutFormValues } from './checkoutSchema';

interface CheckoutFormProps {
  onSubmit: (values: CheckoutFormValues) => void;
  isSubmitting: boolean;
  serverError: string | null;
}

type FieldName = keyof CheckoutFormValues;

/** Атрибути доступності поля: aria-invalid і звʼязок з текстом помилки. */
function a11y(name: FieldName, errors: FieldErrors<CheckoutFormValues>, hintId?: string) {
  const errorId = errors[name] ? `${name}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  return { 'aria-invalid': errors[name] ? true : undefined, 'aria-describedby': describedBy };
}

function FieldError({
  name,
  errors,
}: {
  name: FieldName;
  errors: FieldErrors<CheckoutFormValues>;
}) {
  const message = errors[name]?.message;
  if (!message) return null;
  return (
    <p className="field__error" id={`${name}-error`}>
      {message}
    </p>
  );
}

function Required(): ReactNode {
  return (
    <span className="required" aria-hidden="true">
      *
    </span>
  );
}

export function CheckoutForm({ onSubmit, isSubmitting, serverError }: CheckoutFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: checkoutDefaults,
    mode: 'onTouched',
  });

  const delivery = useWatch({ control, name: 'delivery' });

  return (
    <form
      className="form"
      noValidate
      aria-labelledby="checkout-form-title"
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
    >
      <h2 id="checkout-form-title">Дані для доставки</h2>
      <p className="muted">
        Поля, позначені <Required />, обовʼязкові.
      </p>

      <div className="field">
        <label htmlFor="fullName">
          Імʼя та прізвище <Required />
        </label>
        <input
          id="fullName"
          autoComplete="name"
          aria-required="true"
          {...a11y('fullName', errors)}
          {...register('fullName')}
        />
        <FieldError name="fullName" errors={errors} />
      </div>

      <div className="form__row">
        <div className="field">
          <label htmlFor="email">
            Email <Required />
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            aria-required="true"
            {...a11y('email', errors)}
            {...register('email')}
          />
          <FieldError name="email" errors={errors} />
        </div>
        <div className="field">
          <label htmlFor="phone">
            Телефон <Required />
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            aria-required="true"
            {...a11y('phone', errors, 'phone-hint')}
            {...register('phone')}
          />
          <p className="field__hint" id="phone-hint">
            Формат: +380XXXXXXXXX
          </p>
          <FieldError name="phone" errors={errors} />
        </div>
      </div>

      <fieldset className="field">
        <legend>Спосіб доставки</legend>
        <div className="radios">
          <label className="radio">
            <input type="radio" value="courier" {...register('delivery')} /> Курʼєр
          </label>
          <label className="radio">
            <input type="radio" value="pickup" {...register('delivery')} /> Самовивіз із відділення
          </label>
        </div>
        <FieldError name="delivery" errors={errors} />
      </fieldset>

      <div className="form__row">
        <div className="field">
          <label htmlFor="city">
            Місто <Required />
          </label>
          <input
            id="city"
            autoComplete="address-level2"
            aria-required="true"
            {...a11y('city', errors)}
            {...register('city')}
          />
          <FieldError name="city" errors={errors} />
        </div>
        <div className="field">
          <label htmlFor="address">
            {delivery === 'courier' ? 'Адреса' : 'Адреса (необовʼязково)'}
            {delivery === 'courier' && (
              <>
                {' '}
                <Required />
              </>
            )}
          </label>
          <input
            id="address"
            autoComplete="street-address"
            aria-required={delivery === 'courier'}
            {...a11y('address', errors)}
            {...register('address')}
          />
          <FieldError name="address" errors={errors} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="comment">Коментар до замовлення</label>
        <textarea id="comment" rows={3} {...a11y('comment', errors)} {...register('comment')} />
        <FieldError name="comment" errors={errors} />
      </div>

      <div className="field">
        <label className="checkbox">
          <input type="checkbox" {...a11y('agree', errors)} {...register('agree')} /> Погоджуюся з
          умовами обробки замовлення <Required />
        </label>
        <FieldError name="agree" errors={errors} />
      </div>

      {serverError && (
        <p className="form__server-error" role="alert">
          Не вдалося оформити замовлення: {serverError}
        </p>
      )}

      <button type="submit" className="button button--block" disabled={isSubmitting}>
        {isSubmitting ? 'Надсилаємо…' : 'Підтвердити замовлення'}
      </button>
    </form>
  );
}
