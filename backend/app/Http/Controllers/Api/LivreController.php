<?php

namespace App\Http\Controllers\Api;

use App\DTOs\Livre\CreateLivreDTO;
use App\DTOs\Livre\UpdateLivreDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Livre\StoreLivreRequest;
use App\Http\Requests\Livre\UpdateLivreRequest;
use App\Http\Resources\LivreResource;
use App\Services\LivreService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

/**
 * Contrôleur REST du catalogue des livres.
 */
class LivreController extends Controller
{
    public function __construct(
        private LivreService $livreService
    ) {}

    /**
     * GET /api/livres — liste de tous les livres.
     */
    public function index(): JsonResponse
    {
        $livres = $this->livreService->getAll();

        return LivreResource::collection($livres)
            ->response()
            ->setStatusCode(200);
    }

    /**
     * GET /api/livres/{id} — détail d'un livre (404 s'il n'existe pas).
     */
    public function show(int $id): JsonResponse
    {
        $livre = $this->livreService->getById($id);

        return (new LivreResource($livre))
            ->response()
            ->setStatusCode(200);
    }

    /**
     * POST /api/livres — ajout d'un livre (201 si créé, 422 si invalide).
     */
    public function store(StoreLivreRequest $request): JsonResponse
    {
        $data = $request->validated();

        $dto = new CreateLivreDTO(
            titre: $data['titre'],
            auteur: $data['auteur'],
            prix: (float) $data['prix'],
            quantite: (int) $data['quantite'],
        );

        $livre = $this->livreService->create($dto);

        return (new LivreResource($livre))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * PUT /api/livres/{id} — modification complète.
     * PATCH /api/livres/{id} — modification partielle.
     */
    public function update(UpdateLivreRequest $request, int $id): JsonResponse
    {
        $data = $request->validated();

        $dto = new UpdateLivreDTO(
            titre: $data['titre'] ?? null,
            auteur: $data['auteur'] ?? null,
            prix: array_key_exists('prix', $data) ? (float) $data['prix'] : null,
            quantite: array_key_exists('quantite', $data) ? (int) $data['quantite'] : null,
        );

        $livre = $this->livreService->update($id, $dto);

        return (new LivreResource($livre))
            ->response()
            ->setStatusCode(200);
    }

    /**
     * DELETE /api/livres/{id} — suppression (204 si supprimé, 404 sinon).
     */
    public function destroy(int $id): Response
    {
        $this->livreService->delete($id);

        return response()->noContent();
    }
}
