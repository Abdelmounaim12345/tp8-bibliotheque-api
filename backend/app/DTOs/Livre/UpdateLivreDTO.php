<?php

namespace App\DTOs\Livre;

/**
 * Données validées pour une modification complète (PUT) ou partielle (PATCH).
 * Une valeur null signifie que le champ n'a pas été transmis et doit rester inchangé.
 */
class UpdateLivreDTO
{
    public function __construct(
        public readonly ?string $titre = null,
        public readonly ?string $auteur = null,
        public readonly ?float $prix = null,
        public readonly ?int $quantite = null,
    ) {}

    public function toArray(): array
    {
        return array_filter([
            'titre' => $this->titre,
            'auteur' => $this->auteur,
            'prix' => $this->prix,
            'quantite' => $this->quantite,
        ], fn ($valeur) => $valeur !== null);
    }
}
