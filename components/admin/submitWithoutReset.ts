import { startTransition, type FormEvent } from "react";

/**
 * Envoi d'un formulaire à une action sans la réinitialisation automatique de React 19 :
 * en cas d'erreur, les champs saisis restent en place. Le bouton cliqué (name/value) est transmis.
 */
export function submitWithoutReset(action: (formData: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    const formData = new FormData(event.currentTarget, submitter && "form" in submitter ? submitter : undefined);
    startTransition(() => action(formData));
  };
}
