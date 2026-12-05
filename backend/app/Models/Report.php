<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'target_type',
    'target_id',
    'target_name',
    'reporter_name',
    'reporter_contact',
    'reason',
    'details',
    'status',
])]
class Report extends Model
{
    protected function casts(): array
    {
        return [
            'target_id' => 'integer',
        ];
    }
}
