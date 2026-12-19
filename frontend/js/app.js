// ============================================================
// Interface Web de gestion de la bibliothèque
// Communication avec l'API REST Laravel via fetch()
// ============================================================

// Backend servi par Laravel Herd ( http://tp8-bibliotheque-api.test )
const API_URL = 'http://tp8-bibliotheque-api.test/api/livres';

const HEADERS_JSON = {
  'Accept': 'application/json',
  'Content-Type': 'application/json'
};

// État de l'application
let livres = [];
let livreASupprimer = null;

// Références aux éléments de la page
const corpsTable = document.getElementById('corpsTableLivres');
const compteurLivres = document.getElementById('compteurLivres');
const zoneAlerte = document.getElementById('zoneAlerte');

const formLivre = document.getElementById('formLivre');
const modalLivreElement = document.getElementById('modalLivre');
const modalLivre = new bootstrap.Modal(modalLivreElement);
const modalLivreTitre = document.getElementById('modalLivreTitre');
const livreId = document.getElementById('livreId');
const champTitre = document.getElementById('titre');
const champAuteur = document.getElementById('auteur');
const champPrix = document.getElementById('prix');
const champQuantite = document.getElementById('quantite');
const erreurFormulaire = document.getElementById('erreurFormulaire');
const btnEnregistrer = document.getElementById('btnEnregistrer');
const spinnerEnregistrer = document.getElementById('spinnerEnregistrer');
const texteEnregistrer = document.getElementById('texteEnregistrer');

const modalSuppressionElement = document.getElementById('modalSuppression');
const modalSuppression = new bootstrap.Modal(modalSuppressionElement);
const suppressionTexte = document.getElementById('suppressionTexte');
const erreurSuppression = document.getElementById('erreurSuppression');
const btnConfirmerSuppression = document.getElementById('btnConfirmerSuppression');
const spinnerSuppression = document.getElementById('spinnerSuppression');

// ------------------------------------------------------------
// Utilitaires d'affichage
// ------------------------------------------------------------

// Empêche l'injection de code HTML dans le tableau
function echapperHtml(texte) {
  const div = document.createElement('div');
  div.textContent = texte ?? '';
  return div.innerHTML;
}

function formaterPrix(prix) {
  return Number(prix).toFixed(2);
}

function afficherAlerte(message, type = 'success') {
  const icone = type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill';
  zoneAlerte.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show shadow-sm" role="alert">
      <i class="bi ${icone} me-2"></i>${echapperHtml(message)}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Fermer"></button>
    </div>`;
  setTimeout(() => {
    zoneAlerte.innerHTML = '';
  }, 6000);
}

function afficherStatutStock(quantite) {
  if (quantite === 0) {
    return '<span class="badge rounded-pill badge-stock-vide badge-quantite">0</span>';
  }
  if (quantite <= 3) {
    return `<span class="badge rounded-pill badge-stock-faible badge-quantite">${quantite}</span>`;
  }
  return `<span class="badge rounded-pill badge-stock-ok badge-quantite">${quantite}</span>`;
}

// ------------------------------------------------------------
// Appels à l'API REST
// ------------------------------------------------------------

// Récupère le catalogue complet (GET /api/livres)
async function chargerLivres() {
  compteurLivres.textContent = 'Chargement...';
  try {
    const reponse = await fetch(API_URL, { headers: { 'Accept': 'application/json' } });
    if (!reponse.ok) {
      throw new Error('Le serveur a répondu avec le statut ' + reponse.status);
    }
    const resultat = await reponse.json();
    livres = resultat.data;
    afficherLivres();
  } catch (erreur) {
    livres = [];
    afficherLivres();
    compteurLivres.textContent = 'Catalogue indisponible';
    afficherAlerte(
      "Impossible de charger le catalogue. Vérifiez que l'API Laravel est démarrée dans Laravel Herd sur http://tp8-bibliotheque-api.test.",
      'danger'
    );
  }
}

// Affiche les livres dans le tableau dynamique
function afficherLivres() {
  if (livres.length === 0) {
    corpsTable.innerHTML = `
      <tr>
        <td colspan="6" class="etat-vide">
          <i class="bi bi-journal-x fs-2 d-block mb-2"></i>
          Aucun livre dans le catalogue pour le moment.
        </td>
      </tr>`;
    compteurLivres.textContent = '0 livre enregistré';
    return;
  }

  compteurLivres.textContent = livres.length + (livres.length > 1 ? ' livres enregistrés' : ' livre enregistré');

  corpsTable.innerHTML = livres.map((livre) => `
    <tr>
      <td class="text-muted">${livre.id}</td>
      <td class="titre-livre">${echapperHtml(livre.titre)}</td>
      <td>${echapperHtml(livre.auteur)}</td>
      <td class="text-end text-nowrap">${formaterPrix(livre.prix)} DH</td>
      <td class="text-center">${afficherStatutStock(livre.quantite)}</td>
      <td class="text-end text-nowrap">
        <button type="button" class="btn btn-outline-primary btn-action btn-modifier" data-id="${livre.id}" title="Modifier ce livre">
          <i class="bi bi-pencil-square"></i> Modifier
        </button>
        <button type="button" class="btn btn-outline-danger btn-action btn-supprimer" data-id="${livre.id}" title="Supprimer ce livre">
          <i class="bi bi-trash3"></i> Supprimer
        </button>
      </td>
    </tr>`).join('');
}

// ------------------------------------------------------------
// Formulaire d'ajout et de modification
// ------------------------------------------------------------

function nettoyerValidation() {
  formLivre.classList.remove('was-validated');
  [champTitre, champAuteur, champPrix, champQuantite].forEach((champ) => {
    champ.classList.remove('is-invalid');
  });
  erreurFormulaire.classList.add('d-none');
  erreurFormulaire.textContent = '';
}

function ouvrirModalAjout() {
  formLivre.reset();
  nettoyerValidation();
  livreId.value = '';
  modalLivreTitre.textContent = 'Ajouter un livre';
  modalLivre.show();
  setTimeout(() => champTitre.focus(), 300);
}

function ouvrirModalModification(livre) {
  nettoyerValidation();
  livreId.value = livre.id;
  champTitre.value = livre.titre;
  champAuteur.value = livre.auteur;
  champPrix.value = Number(livre.prix).toFixed(2);
  champQuantite.value = livre.quantite;
  modalLivreTitre.textContent = 'Modifier le livre #' + livre.id;
  modalLivre.show();
}

// Vérifie les données côté client avant l'envoi
function validerFormulaire() {
  let valide = true;
  nettoyerValidation();

  const titre = champTitre.value.trim();
  const auteur = champAuteur.value.trim();
  const prix = champPrix.value.trim();
  const quantite = champQuantite.value.trim();

  if (titre === '') {
    champTitre.classList.add('is-invalid');
    document.getElementById('erreur-titre').textContent = 'Le titre est obligatoire.';
    valide = false;
  }
  if (auteur === '') {
    champAuteur.classList.add('is-invalid');
    document.getElementById('erreur-auteur').textContent = "L'auteur est obligatoire.";
    valide = false;
  }
  if (prix === '' || isNaN(Number(prix)) || Number(prix) < 0) {
    champPrix.classList.add('is-invalid');
    document.getElementById('erreur-prix').textContent = 'Le prix doit être un nombre positif ou nul.';
    valide = false;
  }
  if (quantite === '' || !Number.isInteger(Number(quantite)) || Number(quantite) < 0) {
    champQuantite.classList.add('is-invalid');
    document.getElementById('erreur-quantite').textContent = 'La quantité doit être un entier positif ou nul.';
    valide = false;
  }
  return valide;
}

// Affiche les erreurs de validation renvoyées par l'API (statut 422)
function afficherErreursApi(erreurs) {
  const correspondance = {
    titre: champTitre,
    auteur: champAuteur,
    prix: champPrix,
    quantite: champQuantite
  };

  let messages = [];
  Object.keys(erreurs || {}).forEach((champ) => {
    const message = erreurs[champ][0];
    messages.push(message);
    if (correspondance[champ]) {
      correspondance[champ].classList.add('is-invalid');
      document.getElementById('erreur-' + champ).textContent = message;
    }
  });

  erreurFormulaire.textContent = messages.join(' ');
  erreurFormulaire.classList.remove('d-none');
}

async function enregistrerLivre(event) {
  event.preventDefault();

  if (!validerFormulaire()) {
    return;
  }

  const id = livreId.value;
  const enModification = id !== '';

  const donnees = {
    titre: champTitre.value.trim(),
    auteur: champAuteur.value.trim(),
    prix: Number(champPrix.value),
    quantite: Number(champQuantite.value)
  };

  btnEnregistrer.disabled = true;
  spinnerEnregistrer.classList.remove('d-none');
  texteEnregistrer.textContent = 'Enregistrement...';

  try {
    const reponse = await fetch(enModification ? API_URL + '/' + id : API_URL, {
      method: enModification ? 'PUT' : 'POST',
      headers: HEADERS_JSON,
      body: JSON.stringify(donnees)
    });

    if (reponse.status === 422) {
      const resultat = await reponse.json();
      afficherErreursApi(resultat.errors);
      return;
    }

    if (!reponse.ok) {
      throw new Error('Erreur HTTP ' + reponse.status);
    }

    modalLivre.hide();
    afficherAlerte(
      enModification
        ? 'Le livre a été modifié avec succès.'
        : 'Le livre a été ajouté au catalogue avec succès.',
      'success'
    );
    await chargerLivres();
  } catch (erreur) {
    erreurFormulaire.textContent = "Une erreur est survenue lors de l'enregistrement. Réessayez.";
    erreurFormulaire.classList.remove('d-none');
  } finally {
    btnEnregistrer.disabled = false;
    spinnerEnregistrer.classList.add('d-none');
    texteEnregistrer.textContent = 'Enregistrer';
  }
}

// ------------------------------------------------------------
// Suppression avec confirmation
// ------------------------------------------------------------

function demanderSuppression(livre) {
  livreASupprimer = livre;
  suppressionTexte.textContent = '« ' + livre.titre + ' » — ' + livre.auteur;
  erreurSuppression.classList.add('d-none');
  erreurSuppression.textContent = '';
  modalSuppression.show();
}

async function supprimerLivre() {
  if (!livreASupprimer) {
    return;
  }

  btnConfirmerSuppression.disabled = true;
  spinnerSuppression.classList.remove('d-none');

  try {
    const reponse = await fetch(API_URL + '/' + livreASupprimer.id, {
      method: 'DELETE',
      headers: { 'Accept': 'application/json' }
    });

    if (!reponse.ok && reponse.status !== 404) {
      throw new Error('Erreur HTTP ' + reponse.status);
    }

    modalSuppression.hide();
    afficherAlerte('Le livre a été supprimé du catalogue.', 'success');
    livreASupprimer = null;
    await chargerLivres();
  } catch (erreur) {
    erreurSuppression.textContent = 'La suppression a échoué. Réessayez.';
    erreurSuppression.classList.remove('d-none');
  } finally {
    btnConfirmerSuppression.disabled = false;
    spinnerSuppression.classList.add('d-none');
  }
}

// ------------------------------------------------------------
// Événements
// ------------------------------------------------------------

btnAjouter.addEventListener('click', ouvrirModalAjout);
document.getElementById('btnRafraichir').addEventListener('click', chargerLivres);
formLivre.addEventListener('submit', enregistrerLivre);
btnConfirmerSuppression.addEventListener('click', supprimerLivre);

// Délégation d'événements pour les boutons du tableau
corpsTable.addEventListener('click', (event) => {
  const boutonModifier = event.target.closest('.btn-modifier');
  const boutonSupprimer = event.target.closest('.btn-supprimer');

  if (boutonModifier) {
    const livre = livres.find((l) => l.id === Number(boutonModifier.dataset.id));
    if (livre) {
      ouvrirModalModification(livre);
    }
  }

  if (boutonSupprimer) {
    const livre = livres.find((l) => l.id === Number(boutonSupprimer.dataset.id));
    if (livre) {
      demanderSuppression(livre);
    }
  }
});

// Nettoyer l'état d'erreur dès que l'utilisateur corrige un champ
[champTitre, champAuteur, champPrix, champQuantite].forEach((champ) => {
  champ.addEventListener('input', () => {
    champ.classList.remove('is-invalid');
  });
});

// Chargement initial du catalogue
document.addEventListener('DOMContentLoaded', chargerLivres);
