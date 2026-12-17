import emailjs from "@emailjs/browser";

const SERVICE_ID = "service_sjcz8pt";
const TEMPLATE_ID = "template_8ucp73s";

emailjs.init({ publicKey: "XURKnA53p8cOKLNzz" });

export function initContactForm(formulaire) {
  const bouton = formulaire.querySelector("button[type='submit']");
  const retour = formulaire.querySelector("#retour-envoi");

  if (!bouton || !retour) {
    throw new Error("Le formulaire de contact est incomplet.");
  }

  formulaire.addEventListener("submit", (event) => {
    event.preventDefault(); // évite le rechargement de la page
    bouton.disabled = true; // évite les envois en double

    const templateParams = {
      mon_sujet: formulaire.sujet.value, // <input name="sujet">
      mon_message: formulaire.message.value, // <textarea name="message">
      email: formulaire.courriel.value, // <input name="courriel">
    };

    emailjs
      .send(SERVICE_ID, TEMPLATE_ID, templateParams)
      .then(() => {
        // ✅ Succès
        retour.className = "alert alert-success";
        retour.textContent =
          "Merci chére aventurier! ton email à été envoyer par Posutoman.";
        formulaire.reset();
        // + son, animation 🤷
      })
      .catch((error) => {
        // ❌ Erreur
        console.error("L’envoi du message a échoué.", error);
        retour.className = "alert alert-error";
        retour.textContent = "nuh uh! Qui est tu vraiment";
      })
      .finally(() => {
        bouton.disabled = false;
      });
  });
}
