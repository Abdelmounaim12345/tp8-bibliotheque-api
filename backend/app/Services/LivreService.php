<?php

namespace App\Services;

use App\DTOs\Livre\CreateLivreDTO;
use App\DTOs\Livre\UpdateLivreDTO;
use App\Models\Livre;
use Illuminate\Database\Eloquent\Collection;

/**
 * Traitement métier du catalogue des livres (accès à MariaDB via Eloquent).
 */
class LivreService
{
    public function getAll(): Collection
    {
        return Livre::orderBy('id')->get();
    }

    public function getById(int $id): Livre
    {
        return Livre::findOrFail($id);
    }

    public function create(CreateLivreDTO $dto): Livre
    {
        return Livre::create($dto->toArray());
    }

    public function update(int $id, UpdateLivreDTO $dto): Livre
    {
        $livre = $this->getById($id);
        $livre->update($dto->toArray());

        return $livre->refresh();
    }

    public function delete(int $id): void
    {
        $this->getById($id)->delete();
    }
}
