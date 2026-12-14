"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import toast from "react-hot-toast";
import { WEARABLES, type Body, type Slot } from "./wearables";

export interface IWornItem {
  id: string;
  title: string;
  /** the product photo as the card shows it (same-origin, so it can be cut out) */
  image: string;
}

type Outfit = Partial<Record<Slot, IWornItem>>;

interface IFittingRoom {
  isOpen: boolean;
  body: Body;
  worn: Outfit;
  /** the piece put on last, so only it plays the "put on" motion */
  lastId?: string;
  tryOn: (item: IWornItem) => void;
  takeOff: (slot: Slot) => void;
  /** Swap the whole outfit, putting the pieces on one after another */
  wearOutfit: (items: IWornItem[]) => void;
  close: () => void;
}

const FittingRoomContext = createContext<IFittingRoom | null>(null);

// Kept for the browser session, so the outfit survives moving between pages
const STORAGE_KEY = "vendora-fitting-room";

export function FittingRoomProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [body, setBody] = useState<Body>("women");
  const [worn, setWorn] = useState<Outfit>({});
  const [lastId, setLastId] = useState<string>();

  // This session's outfit is read back on the first try-on (the panel is
  // closed until then), so the server and first client render agree
  const restored = useRef(false);

  useEffect(() => {
    if (restored.current)
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ body, worn }));
  }, [body, worn]);

  const tryOn = useCallback(
    (item: IWornItem) => {
      const fit = WEARABLES[item.id];
      if (!fit) return;
      let current = { body, worn };
      if (!restored.current) {
        restored.current = true;
        try {
          const saved = JSON.parse(
            sessionStorage.getItem(STORAGE_KEY) ?? "null",
          );
          if (saved?.body && saved?.worn) current = saved;
        } catch {
          // nothing saved, or unreadable: start empty
        }
      }
      setLastId(item.id);
      setIsOpen(true);
      // A men's piece on the women's mannequin (or the reverse): switch
      // mannequin and start a fresh outfit
      if (fit.body !== current.body) {
        setBody(fit.body);
        setWorn({ [fit.slot]: item });
        if (Object.keys(current.worn).length > 0)
          toast(
            `Switched to the ${fit.body === "men" ? "men's" : "women's"} model`,
            { icon: "🪄" },
          );
        return;
      }
      // Same slot: the new piece replaces the old one. Other slots stay on.
      setBody(current.body);
      setWorn({ ...current.worn, [fit.slot]: item });
    },
    [body, worn],
  );

  const takeOff = useCallback((slot: Slot) => {
    setWorn((current) => {
      const next = { ...current };
      delete next[slot];
      return next;
    });
  }, []);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const wearOutfit = useCallback((items: IWornItem[]) => {
    restored.current = true; // a new outfit replaces whatever was saved
    timers.current.forEach(clearTimeout);
    setWorn({});
    timers.current = items.map((item, i) =>
      setTimeout(
        () => {
          const fit = WEARABLES[item.id];
          if (!fit) return;
          setBody(fit.body);
          setLastId(item.id);
          setWorn((current) => ({ ...current, [fit.slot]: item }));
        },
        150 + i * 380,
      ),
    );
  }, []);

  const close = useCallback(() => setIsOpen(false), []);

  return (
    <FittingRoomContext.Provider
      value={{
        isOpen,
        body,
        worn,
        lastId,
        tryOn,
        takeOff,
        wearOutfit,
        close,
      }}
    >
      {children}
    </FittingRoomContext.Provider>
  );
}

export function useFittingRoom() {
  const context = useContext(FittingRoomContext);
  if (!context)
    throw new Error("useFittingRoom must be used inside FittingRoomProvider");
  return context;
}
