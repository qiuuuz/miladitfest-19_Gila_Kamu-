<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['slug', 'name', 'description', 'icon_name', 'accent_hex', 'tint_hex'])]
class Category extends Model
{
    public function communities(): HasMany
    {
        return $this->hasMany(Community::class);
    }
}
