"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import {
  Building2,
  LoaderCircle,
  MapPin,
  Phone,
  Plus,
  Tag,
  X,
} from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { GovernorateSelect } from "@/components/ui/governorate-select";
import { AddressSchemaType } from "@/types";
import { addAddress } from "@/services/actions/address.actions";
import { addressValidationSchema } from "./addressValidation.schema";
import { inputClass, inputIconClass, labelClass } from "../formStyles";

// Quick picks for the address name
const nameSuggestions = ["Home", "Work", "Family"];

const AddAddress = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const form = useForm<AddressSchemaType>({
    defaultValues: { name: "", city: "", details: "", phone: "" },
    resolver: zodResolver(addressValidationSchema),
  });
  const { control, handleSubmit, formState, reset, setValue } = form;

  function close() {
    setOpen(false);
    reset();
  }

  // Lock page scroll and close on Escape while the dialog is open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        reset();
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, reset]);

  async function saveAddress(data: AddressSchemaType) {
    const toastId = toast.loading("Saving your address...");
    const result = await addAddress(data);
    if (!result.ok) {
      toast.error(result.message ?? "Could not save the address", {
        id: toastId,
      });
      return;
    }
    toast.success(`"${data.name}" saved 📍`, { id: toastId });
    close();
    router.refresh(); // the new address shows in the list
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-xl hover:shadow-primary-600/30"
      >
        <Plus className="size-4 transition-transform duration-300 group-hover:rotate-90" />
        Add Address
      </button>

      {open && (
        <div
          onClick={close}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 animate-in fade-in sm:items-center sm:p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-address-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white shadow-2xl animate-in slide-in-from-bottom-8 sm:rounded-2xl sm:zoom-in-95 sm:slide-in-from-bottom-0"
          >
            <div className="flex items-center justify-between bg-gray-950 px-6 py-4 text-white">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/20">
                  <MapPin className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 id="add-address-title" className="font-bold">
                    Add New Address
                  </h3>
                  <p className="text-sm text-white/80">
                    Save it once, pick it at checkout
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="flex size-9 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-white/25"
              >
                <X className="size-4" />
              </button>
            </div>

            <form
              method="post"
              onSubmit={handleSubmit(saveAddress)}
              className="space-y-5 p-6"
            >
              <Controller
                control={control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-2">
                    <FieldLabel htmlFor={field.name} className={labelClass}>
                      Address Name
                    </FieldLabel>
                    <div className="relative">
                      <Tag className={inputIconClass} aria-hidden="true" />
                      <Input
                        {...field}
                        id={field.name}
                        autoFocus
                        aria-invalid={fieldState.invalid}
                        placeholder="e.g. Home, Work"
                        autoComplete="off"
                        className={inputClass}
                      />
                    </div>
                    <div className="flex gap-2">
                      {nameSuggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() =>
                            setValue("name", suggestion, {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          }
                          className={
                            field.value === suggestion
                              ? "rounded-full bg-primary-600 px-3 py-1 text-xs font-medium text-white"
                              : "rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-primary-50 hover:text-primary-700"
                          }
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={control}
                name="city"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-2">
                    <FieldLabel htmlFor={field.name} className={labelClass}>
                      Governorate
                    </FieldLabel>
                    <div className="relative">
                      <Building2
                        className={inputIconClass}
                        aria-hidden="true"
                      />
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
                      Street Address
                    </FieldLabel>
                    <div className="relative">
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
                      Phone Number
                    </FieldLabel>
                    <div className="relative">
                      <Phone className={inputIconClass} aria-hidden="true" />
                      <Input
                        {...field}
                        id={field.name}
                        type="tel"
                        inputMode="numeric"
                        aria-invalid={fieldState.invalid}
                        placeholder="01xxxxxxxxx"
                        autoComplete="tel-national"
                        className={inputClass}
                      />
                    </div>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={close}
                  className="flex-1 rounded-xl border-2 border-gray-200 py-3 font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formState.isSubmitting}
                  className="group flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-600 py-3 font-semibold text-white shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-xl hover:shadow-primary-600/30 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {formState.isSubmitting ? (
                    <LoaderCircle
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Plus className="size-4" />
                  )}
                  {formState.isSubmitting ? "Saving..." : "Save Address"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AddAddress;
