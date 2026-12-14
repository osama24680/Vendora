"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import {
  Banknote,
  Building2,
  Check,
  CreditCard,
  House,
  Info,
  LoaderCircle,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { GovernorateSelect } from "@/components/ui/governorate-select";
import { cn } from "@/lib/utils";
import { CheckoutSchemaType } from "@/types";
import {
  createCashOrder,
  createCheckoutSession,
  type ISavedAddress,
} from "@/services/actions/order.actions";
import { checkoutValidationSchema } from "./checkoutValidation.schema";

export interface ISummaryItem {
  id: string;
  title: string;
  image: string;
  count: number;
  price: number;
}

interface IProps {
  cartId: string;
  addresses: ISavedAddress[];
  items: ISummaryItem[];
  subtotal: number;
}

const FREE_SHIPPING_FROM = 500;

// ===== Shared classes (same family as the signup / login forms) =====
const cardClass =
  "overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm";
const cardHeaderClass =
  "bg-gray-950 px-6 py-4 text-white";
const labelClass = "text-sm font-medium text-gray-700";
const inputWrapClass = "relative";
const inputIconClass =
  "pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-gray-500";
const inputClass =
  "h-12 rounded-xl border-gray-200 bg-white pl-11 text-base placeholder:text-gray-500 focus-visible:border-primary-500 focus-visible:ring-primary-500/20 md:text-sm";
// A selectable card: green border + tint when chosen
const optionClass = (selected: boolean) =>
  cn(
    "flex w-full items-center gap-4 rounded-xl border-2 p-4 text-left transition-all duration-200",
    selected
      ? "border-primary-500 bg-primary-50/60 shadow-sm"
      : "border-gray-100 hover:border-primary-200 hover:bg-gray-50",
  );

const RadioDot = ({ selected }: { selected: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      "ms-auto flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-all",
      selected
        ? "scale-110 border-primary-600 bg-primary-600 text-white"
        : "border-gray-300",
    )}
  >
    {selected && <Check className="size-3.5" strokeWidth={3} />}
  </span>
);

const CheckoutForm = ({ cartId, addresses, items, subtotal }: IProps) => {
  const router = useRouter();
  // Which saved address is picked; null = the user types a new one
  const [addressId, setAddressId] = useState<string | null>(
    addresses[0]?._id ?? null,
  );

  const first = addresses[0];
  const form = useForm<CheckoutSchemaType>({
    defaultValues: {
      city: first?.city ?? "",
      details: first?.details ?? "",
      phone: first?.phone ?? "",
      payment: "cash",
    },
    resolver: zodResolver(checkoutValidationSchema),
  });
  const { control, handleSubmit, reset, getValues, formState } = form;
  const payment = useWatch({ control, name: "payment" });

  // Picking a saved address fills the fields; "different address" empties them
  function pickAddress(address: ISavedAddress | null) {
    setAddressId(address?._id ?? null);
    reset({
      city: address?.city ?? "",
      details: address?.details ?? "",
      phone: address?.phone ?? "",
      payment: getValues("payment"),
    });
  }

  async function placeOrder(data: CheckoutSchemaType) {
    const shippingAddress = {
      city: data.city,
      details: data.details,
      phone: data.phone,
    };

    if (data.payment === "online") {
      const toastId = toast.loading("Taking you to secure payment...");
      const result = await createCheckoutSession(cartId, shippingAddress);
      if (result.ok && result.paymentUrl) {
        toast.dismiss(toastId);
        // Stripe is another site: a full page change, not router.push
        window.location.assign(result.paymentUrl);
      } else {
        toast.error(result.message ?? "Could not start the payment", {
          id: toastId,
        });
      }
      return;
    }

    const toastId = toast.loading("Placing your order...");
    const result = await createCashOrder(cartId, shippingAddress);
    if (result.ok) {
      toast.success("Order placed! We'll deliver it soon 🚚", { id: toastId });
      router.push("/allorders");
      router.refresh(); // the cart is empty now: update the Navbar count
    } else {
      toast.error(result.message ?? "Could not place the order", {
        id: toastId,
      });
    }
  }

  const freeShipping = subtotal >= FREE_SHIPPING_FROM;
  const itemsCount = items.length;

  return (
    <form
      method="post"
      onSubmit={handleSubmit(placeOrder)}
      className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]"
    >
      <div className="space-y-6">
        {/* ===== Shipping address ===== */}
        <section className={cardClass}>
          <div className={cardHeaderClass}>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <House className="size-5" aria-hidden="true" />
              Shipping Address
            </h2>
            <p className="text-sm text-white/80">
              Where should we deliver your order?
            </p>
          </div>

          <div className="space-y-5 p-6">
            {addresses.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-gray-700">
                  Saved Addresses
                </p>
                <p className="-mt-2 text-xs text-gray-500">
                  Select a saved address or enter a new one below
                </p>
                {addresses.map((address) => {
                  const selected = addressId === address._id;
                  return (
                    <button
                      key={address._id}
                      type="button"
                      onClick={() => pickAddress(address)}
                      aria-pressed={selected}
                      className={optionClass(selected)}
                    >
                      <span
                        className={cn(
                          "flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors",
                          selected
                            ? "bg-primary-600 text-white"
                            : "bg-gray-100 text-gray-500",
                        )}
                      >
                        <MapPin className="size-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold text-gray-800">
                          {address.name}
                        </span>
                        <span className="block truncate text-sm text-gray-500">
                          {address.details}
                        </span>
                        <span className="mt-1 flex flex-wrap gap-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Phone className="size-3" aria-hidden="true" />
                            {address.phone}
                          </span>
                          <span className="flex items-center gap-1">
                            <Building2 className="size-3" aria-hidden="true" />
                            {address.city}
                          </span>
                        </span>
                      </span>
                      <RadioDot selected={selected} />
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => pickAddress(null)}
                  aria-pressed={addressId === null}
                  className={cn(
                    optionClass(addressId === null),
                    "border-dashed",
                  )}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-600 text-white">
                    <Plus className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-semibold text-primary-700">
                      Use a different address
                    </span>
                    <span className="block text-xs text-gray-500">
                      Enter a new shipping address manually
                    </span>
                  </span>
                  <RadioDot selected={addressId === null} />
                </button>
              </div>
            )}

            <div className="flex items-start gap-3 rounded-xl bg-primary-50 p-4">
              <Info
                className="mt-0.5 size-4 shrink-0 text-primary-600"
                aria-hidden="true"
              />
              <div className="text-sm">
                <p className="font-medium text-primary-700">
                  Delivery Information
                </p>
                <p className="text-primary-600">
                  Please make sure your address is accurate for a smooth
                  delivery
                </p>
              </div>
            </div>

            <Controller
              control={control}
              name="city"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-2">
                  <FieldLabel htmlFor={field.name} className={labelClass}>
                    Governorate <span className="text-red-500">*</span>
                  </FieldLabel>
                  <div className={inputWrapClass}>
                    <Building2 className={inputIconClass} aria-hidden="true" />
                    <GovernorateSelect
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      autoComplete="address-level1"
                      className={inputClass}
                    />
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="details"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-2">
                  <FieldLabel htmlFor={field.name} className={labelClass}>
                    Street Address <span className="text-red-500">*</span>
                  </FieldLabel>
                  <div className={inputWrapClass}>
                    <MapPin
                      className="pointer-events-none absolute top-4 left-4 size-4 text-gray-500"
                      aria-hidden="true"
                    />
                    <textarea
                      {...field}
                      id={field.name}
                      rows={3}
                      aria-invalid={fieldState.invalid}
                      placeholder="Street name, building number, floor, apartment..."
                      autoComplete="street-address"
                      className="w-full resize-none rounded-xl border border-gray-200 bg-white py-3 pr-4 pl-11 text-base transition-colors outline-none placeholder:text-gray-500 focus-visible:border-primary-500 focus-visible:ring-3 focus-visible:ring-primary-500/20 aria-invalid:border-destructive md:text-sm"
                    />
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="phone"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-2">
                  <FieldLabel htmlFor={field.name} className={labelClass}>
                    Phone Number <span className="text-red-500">*</span>
                  </FieldLabel>
                  <div className={inputWrapClass}>
                    <Phone className={inputIconClass} aria-hidden="true" />
                    <Input
                      {...field}
                      id={field.name}
                      type="tel"
                      inputMode="numeric"
                      aria-invalid={fieldState.invalid}
                      placeholder="01xxxxxxxxx"
                      autoComplete="tel-national"
                      className={`${inputClass} pr-36`}
                    />
                    <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-gray-500">
                      Egyptian numbers only
                    </span>
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
        </section>

        {/* ===== Payment method ===== */}
        <section className={cardClass}>
          <div className={cardHeaderClass}>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Wallet className="size-5" aria-hidden="true" />
              Payment Method
            </h2>
            <p className="text-sm text-white/80">
              Choose how you&apos;d like to pay
            </p>
          </div>

          <Controller
            control={control}
            name="payment"
            render={({ field }) => (
              <div role="radiogroup" className="space-y-3 p-6">
                {(
                  [
                    {
                      value: "cash",
                      Icon: Banknote,
                      title: "Cash on Delivery",
                      text: "Pay when your order arrives at your doorstep",
                    },
                    {
                      value: "online",
                      Icon: CreditCard,
                      title: "Pay Online",
                      text: "Secure payment with Credit/Debit Card via Stripe",
                    },
                  ] as const
                ).map(({ value, Icon, title, text }) => {
                  const selected = field.value === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => field.onChange(value)}
                      className={optionClass(selected)}
                    >
                      <span
                        className={cn(
                          "flex size-12 shrink-0 items-center justify-center rounded-xl transition-all",
                          selected
                            ? "bg-primary-600 text-white shadow-lg shadow-primary-600/25"
                            : "bg-gray-100 text-gray-500",
                        )}
                      >
                        <Icon className="size-6" aria-hidden="true" />
                      </span>
                      <span>
                        <span
                          className={cn(
                            "block font-semibold",
                            selected ? "text-primary-700" : "text-gray-800",
                          )}
                        >
                          {title}
                        </span>
                        <span className="block text-sm text-gray-500">
                          {text}
                        </span>
                      </span>
                      <RadioDot selected={selected} />
                    </button>
                  );
                })}

                <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
                  <ShieldCheck
                    className="mt-0.5 size-4 shrink-0 text-primary-600"
                    aria-hidden="true"
                  />
                  <div className="text-sm">
                    <p className="font-medium text-gray-700">
                      Secure &amp; Encrypted
                    </p>
                    <p className="text-gray-500">
                      Your payment info is protected with 256-bit SSL encryption
                    </p>
                  </div>
                </div>
              </div>
            )}
          />
        </section>
      </div>

      {/* ===== Order summary (sticks while scrolling) ===== */}
      <aside className={cn(cardClass, "lg:sticky lg:top-24")}>
        <div className={cardHeaderClass}>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <ShoppingBag className="size-5" aria-hidden="true" />
            Order Summary
          </h2>
          <p className="text-sm text-white/80">
            {itemsCount} {itemsCount === 1 ? "item" : "items"}
          </p>
        </div>

        <div className="space-y-5 p-6">
          {/* Scrolls on its own when the cart is long */}
          <ul className="max-h-64 space-y-3 overflow-y-auto pe-1">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-xl bg-gray-50 p-3"
              >
                <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-white">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="48px"
                    className="object-contain p-1"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-1 text-sm font-medium text-gray-800">
                    {item.title}
                  </span>
                  <span className="text-xs text-gray-500">
                    {item.count} × {item.price.toLocaleString()} EGP
                  </span>
                </span>
                <span className="text-sm font-bold text-gray-800">
                  {(item.count * item.price).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>

          <dl className="space-y-3 border-t border-gray-100 pt-4 text-sm">
            <div className="flex justify-between text-gray-600">
              <dt>Subtotal</dt>
              <dd className="font-medium text-gray-800">
                {subtotal.toLocaleString()} EGP
              </dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="flex items-center gap-1.5">
                <Truck className="size-4" aria-hidden="true" />
                Shipping
              </dt>
              <dd
                className={
                  freeShipping
                    ? "font-semibold text-primary-600"
                    : "text-gray-500"
                }
              >
                {freeShipping ? "FREE" : "Calculated on delivery"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-dashed border-gray-200 pt-4">
              <dt className="font-semibold text-gray-800">Total</dt>
              <dd>
                <span className="text-2xl font-bold text-primary-600">
                  {subtotal.toLocaleString()}
                </span>
                <span className="ms-1 text-sm text-gray-500">EGP</span>
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={formState.isSubmitting}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 py-3.5 font-semibold text-white shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-xl hover:shadow-primary-600/30 active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {formState.isSubmitting ? (
              <LoaderCircle
                className="size-5 animate-spin"
                aria-hidden="true"
              />
            ) : payment === "online" ? (
              <CreditCard className="size-5 transition-transform group-hover:scale-110" />
            ) : (
              <ShoppingBag className="size-5 transition-transform group-hover:scale-110" />
            )}
            {formState.isSubmitting
              ? "Processing..."
              : payment === "online"
                ? "Continue to Payment"
                : "Place Order"}
          </button>

          <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <ShieldCheck
                className="size-3.5 text-primary-600"
                aria-hidden="true"
              />
              Secure
            </span>
            <span className="flex items-center gap-1">
              <Truck className="size-3.5 text-blue-500" aria-hidden="true" />
              Fast Delivery
            </span>
            <span className="flex items-center gap-1">
              <RotateCcw
                className="size-3.5 text-orange-500"
                aria-hidden="true"
              />
              Easy Returns
            </span>
          </div>
        </div>
      </aside>
    </form>
  );
};

export default CheckoutForm;
