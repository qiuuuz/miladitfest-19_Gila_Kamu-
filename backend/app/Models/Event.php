<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'slug',
    'community_id',
    'title',
    'description',
    'event_type',
    'event_date',
    'time_range',
    'district',
    'venue',
    'mode',
    'capacity',
    'registered_count',
    'status',
    'cover_url',
    'registration_info',
])]
class Event extends Model
{
    protected function casts(): array
    {
        return [
            'event_date' => 'date:Y-m-d',
            'capacity' => 'integer',
            'registered_count' => 'integer',
        ];
    }

    public function community(): BelongsTo
    {
        return $this->belongsTo(Community::class);
    }
}
