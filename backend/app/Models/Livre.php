<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Modèle Eloquent représentant un livre du catalogue.
 */
class Livre extends Model
{
    protected $table = 'livres';

    protected $fillable = [
        'titre',
        'auteur',
        'prix',
        'quantite',
    ];

    protected function casts(): array
    {
        return [
            'prix' => 'float',
            'quantite' => 'integer',
        ];
    }
}
