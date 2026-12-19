<?php

namespace Tests\Feature;

use App\Models\Livre;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LivreApiTest extends TestCase
{
    use RefreshDatabase;

    private function donneesValides(array $modification = []): array
    {
        return array_merge([
            'titre' => 'Clean Code',
            'auteur' => 'Robert C. Martin',
            'prix' => 199.90,
            'quantite' => 8,
        ], $modification);
    }

    private function creerLivre(array $modification = []): Livre
    {
        return Livre::create($this->donneesValides($modification));
    }

    public function test_consulter_le_catalogue(): void
    {
        $this->creerLivre();

        $this->getJson('/api/livres')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.titre', 'Clean Code');
    }

    public function test_consulter_un_livre_existant(): void
    {
        $livre = $this->creerLivre();

        $this->getJson('/api/livres/'.$livre->id)
            ->assertOk()
            ->assertJsonPath('data.id', $livre->id)
            ->assertJsonPath('data.auteur', 'Robert C. Martin');
    }

    public function test_consulter_un_livre_inexistant_renvoie_404(): void
    {
        $this->getJson('/api/livres/9999')
            ->assertNotFound()
            ->assertJson(['message' => 'Ressource introuvable.']);
    }

    public function test_creer_un_livre_valide(): void
    {
        $this->postJson('/api/livres', $this->donneesValides())
            ->assertCreated()
            ->assertJsonPath('data.titre', 'Clean Code')
            ->assertJsonPath('data.quantite', 8);

        $this->assertDatabaseHas('livres', [
            'titre' => 'Clean Code',
            'auteur' => 'Robert C. Martin',
        ]);
    }

    public function test_refuser_la_creation_avec_des_donnees_invalides(): void
    {
        $this->postJson('/api/livres', [
            'titre' => '',
            'auteur' => '',
            'prix' => -5,
            'quantite' => 2.5,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['titre', 'auteur', 'prix', 'quantite']);
    }

    public function test_modification_complete_put(): void
    {
        $livre = $this->creerLivre();

        $this->putJson('/api/livres/'.$livre->id, $this->donneesValides([
            'titre' => 'Clean Code (2e ed.)',
            'prix' => 210,
            'quantite' => 10,
        ]))
            ->assertOk()
            ->assertJsonPath('data.titre', 'Clean Code (2e ed.)')
            ->assertJsonPath('data.prix', 210)
            ->assertJsonPath('data.quantite', 10);
    }

    public function test_modification_complete_put_incomplete_est_refusee(): void
    {
        $livre = $this->creerLivre();

        $this->putJson('/api/livres/'.$livre->id, ['prix' => 250])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['titre', 'auteur', 'quantite']);
    }

    public function test_modification_partielle_patch_accepte_zero_et_conserve_le_reste(): void
    {
        $livre = $this->creerLivre();

        $this->patchJson('/api/livres/'.$livre->id, [
            'quantite' => 0,
            'prix' => 0,
        ])
            ->assertOk()
            ->assertJsonPath('data.quantite', 0)
            ->assertJsonPath('data.prix', 0)
            ->assertJsonPath('data.titre', 'Clean Code')
            ->assertJsonPath('data.auteur', 'Robert C. Martin');
    }

    public function test_supprimer_un_livre(): void
    {
        $livre = $this->creerLivre();

        $this->deleteJson('/api/livres/'.$livre->id)->assertNoContent();

        $this->assertDatabaseMissing('livres', ['id' => $livre->id]);
        $this->getJson('/api/livres/'.$livre->id)->assertNotFound();
    }

    public function test_supprimer_un_livre_inexistant_renvoie_404(): void
    {
        $this->deleteJson('/api/livres/9999')
            ->assertNotFound()
            ->assertJson(['message' => 'Ressource introuvable.']);
    }
}
