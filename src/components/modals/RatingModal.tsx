"use client";

import { useState } from "react";
import { ArrowUpRight, Star } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/cn";

export function RatingModal() {
  const { state, dispatch } = useApp();
  const trip = state.activeTrip;
  const [rating, setRating] = useState(0);
  const [preview, setPreview] = useState<number>();
  const [comment, setComment] = useState("");

  if (!trip || trip.escrowStatus !== "RELEASED_TO_DRIVER") return null;

  const isPassenger = trip.userRole === "passenger";
  const counterpart = isPassenger ? trip.listing.driverProfile : trip.listing.passengerProfile;
  const role = isPassenger ? "Driver" : "Passenger";
  const title = isPassenger ? "Rate your driver" : "Rate your passenger";

  return (
    <Modal open={state.ratingModalTripId === trip.id}
      onClose={() => dispatch({ type: "SET_RATING_MODAL", payload: null })}
      ariaLabel={title} className="max-w-md">
      <form className="space-y-6 p-6" onSubmit={(event) => {
        event.preventDefault();
        if (!rating) return;
        dispatch({ type: "COMPLETE_TRIP", payload: { tripId: trip.id, rating, comment } });
        toast.success("Your review was saved.");
      }}>
        <h2 className="pr-10 text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
        <div className="flex items-center gap-3">
          <Avatar name={counterpart?.name ?? role} initials={counterpart?.avatar} size="lg" verified={counterpart?.kycVerified} />
          <p className="text-base font-semibold text-foreground">{counterpart?.name ?? role}</p>
        </div>
        <fieldset>
          <legend className="sr-only">{role} rating</legend>
          <div className="flex gap-1.5" onMouseLeave={() => setPreview(undefined)}>
            {[1, 2, 3, 4, 5].map((star) => (
              <label key={star} onMouseEnter={() => setPreview(star)} className="relative grid h-11 w-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-muted">
                <input type="radio" name="rating" value={star} checked={rating === star} onChange={() => setRating(star)} aria-label={star === 1 ? "1 star" : star + " stars"} className="peer sr-only" />
                <Star aria-hidden className={cn("h-6 w-6 rounded-sm peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-gold",
                  star <= (preview ?? rating) ? "fill-gold text-gold" : "text-ink-400")} />
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-2">
          <label htmlFor="trip-feedback" className="text-sm text-ink-200">Comment <span className="text-ink-400">(optional)</span></label>
          <textarea id="trip-feedback" maxLength={320} rows={3} value={comment} onChange={(event) => setComment(event.target.value)}
            className="min-h-20 w-full resize-y rounded-lg border border-border bg-muted p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-sol/60" />
        </div>
        <Button type="submit" size="lg" disabled={!rating} className="w-full">
          Submit review <ArrowUpRight className="h-4 w-4" />
        </Button>
      </form>
    </Modal>
  );
}
