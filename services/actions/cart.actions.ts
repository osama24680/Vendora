"use server";
import { baseURL } from "../constants";
import { getApiToken } from "@/app/_components/utilities";

// The Route API's POST /cart adds 1 more of a product that is already in the
// cart, so we check the cart first and let the UI say "already in your cart".
async function isInCart(token: string, productId: string) {
  const response = await fetch(`${baseURL}/api/v1/cart`, {
    headers: { token },
    cache: "no-store",
  });
  if (!response.ok) return false; // no cart yet
  const data = await response.json();
  const items: { product: string | { _id?: string; id?: string } }[] =
    data?.data?.products ?? [];
  return items.some((item) => {
    const id =
      typeof item.product === "string"
        ? item.product
        : (item.product?._id ?? item.product?.id);
    return id === productId;
  });
}

export async function addProductToCart(productId: string) {
  const token = await getApiToken();
  if (token && (await isInCart(token, productId))) {
    return {
      ok: false,
      alreadyInCart: true,
      message: "This product is already in your cart",
    };
  }
  const response = await fetch(`${baseURL}/api/v1/cart`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      token,
    },
    body: JSON.stringify({ productId }),
  });
  const data = await response.json();
  return { ok: response.ok, message: data.message as string };
}
export async function updateCartItemQuantity(
  quantity: number,
  productId: string,
) {
  const token = await getApiToken();
  const response = await fetch(`${baseURL}/api/v1/cart/${productId}`, {
    method: "PUT",
    headers: {
      "content-type": "application/json",
      token,
    },
    body: JSON.stringify({ count: quantity }),
  });
  const data = await response.json();
  return {
    ok: response.ok,
    message: data.message as string,
  };
}
// The product page's "Add to Cart" with a chosen quantity. PUT /cart/:id only
// works for an item already in the cart, so a new product is added first
// (POST puts 1 in the cart) and then set to the chosen count. A product that
// is already in the cart (matched by its id) is not touched: the UI says so.
export async function addProductWithQuantity(
  productId: string,
  quantity: number,
) {
  const token = await getApiToken();
  if (token && (await isInCart(token, productId))) {
    return {
      ok: false,
      alreadyInCart: true,
      message: "This product is already in your cart",
    };
  }
  const added = await fetch(`${baseURL}/api/v1/cart`, {
    method: "POST",
    headers: { "content-type": "application/json", token },
    body: JSON.stringify({ productId }),
  });
  const data = await added.json();
  if (!added.ok || quantity <= 1)
    return { ok: added.ok, message: data.message as string };
  return updateCartItemQuantity(quantity, productId);
}
export async function deleteCartItem(productId: string) {
  const token = await getApiToken();
  const response = await fetch(`${baseURL}/api/v1/cart/${productId}`, {
    method: "DELETE",
    headers: {
      "content-type": "application/json",
      token,
    },
  });
  const data = await response.json();
  return {
    data,
    ok: response.ok,
    message: data.message as string,
  };
}
export async function clearCart() {
  const token = await getApiToken();
  const response = await fetch(`${baseURL}/api/v1/cart`, {
    method: "DELETE",
    headers: { token },
  });
  const data = await response.json();
  return { ok: response.ok, message: data.message as string };
}
export async function getCartItems() {
  const token = await getApiToken();
  const response = await fetch(`${baseURL}/api/v1/cart`, {
    method: "GET",
    headers: {
      token,
    },
  });
  const data = await response.json();
  return {
    data,
    ok: response.ok,
    message: data.message as string,
  };
}
