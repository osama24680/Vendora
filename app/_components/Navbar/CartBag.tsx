import { getCartCount } from "./CartCount";
import SwingBag from "./SwingBag";

// Server side of the Navbar bag: how full the cart is decides how low it hangs
const CartBag = async () => <SwingBag count={await getCartCount()} />;

export default CartBag;
