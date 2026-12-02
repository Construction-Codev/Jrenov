"use client";

import { startTransition, type FormEvent } from "react";

/**
 * Soumet un formulaire à une action sans le vider : React réinitialise un
 * <form action> après chaque envoi, ce qui effacerait le message tapé en cas d'erreur.
 */
export function keepFormOnSubmit(action: (formData: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  };
}
