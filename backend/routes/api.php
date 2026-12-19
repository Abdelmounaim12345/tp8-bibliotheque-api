<?php

use App\Http\Controllers\Api\LivreController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Routes de l'API REST — préfixe automatique /api
|--------------------------------------------------------------------------
| Ressource "livres" : consultation, création, modification complète (PUT),
| modification partielle (PATCH) et suppression.
*/

Route::prefix('livres')->group(function () {
    Route::get('/', [LivreController::class, 'index']);
    Route::post('/', [LivreController::class, 'store']);

    Route::whereNumber('id')->group(function () {
        Route::get('/{id}', [LivreController::class, 'show']);
        Route::put('/{id}', [LivreController::class, 'update']);
        Route::patch('/{id}', [LivreController::class, 'update']);
        Route::delete('/{id}', [LivreController::class, 'destroy']);
    });
});
