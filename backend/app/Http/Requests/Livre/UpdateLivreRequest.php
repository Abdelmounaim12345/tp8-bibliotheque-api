<?php

namespace App\Http\Requests\Livre;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validation de la modification d'un livre (PUT = complète, PATCH = partielle).
 */
class UpdateLivreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // En PUT tous les champs sont obligatoires ; en PATCH ils sont facultatifs
        // mais restent validés dès qu'ils sont transmis.
        $presence = $this->isMethod('PUT') ? ['required'] : ['sometimes', 'required'];

        return [
            'titre' => [...$presence, 'string', 'max:255'],
            'auteur' => [...$presence, 'string', 'max:150'],
            'prix' => [...$presence, 'numeric', 'decimal:0,2', 'min:0', 'max:99999999.99'],
            'quantite' => [...$presence, 'integer', 'min:0', 'max:2147483647'],
        ];
    }

    public function messages(): array
    {
        return [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'auteur.required' => "L'auteur est obligatoire.",
            'auteur.string' => "L'auteur doit être une chaîne de caractères.",
            'auteur.max' => "L'auteur ne doit pas dépasser 150 caractères.",
            'prix.required' => 'Le prix est obligatoire.',
            'prix.numeric' => 'Le prix doit être un nombre.',
            'prix.decimal' => 'Le prix doit avoir au maximum 2 décimales.',
            'prix.min' => 'Le prix doit être positif ou nul.',
            'prix.max' => 'Le prix est trop élevé.',
            'quantite.required' => 'La quantité est obligatoire.',
            'quantite.integer' => 'La quantité doit être un nombre entier.',
            'quantite.min' => 'La quantité doit être positive ou nulle.',
            'quantite.max' => 'La quantité est trop élevée.',
        ];
    }
}
