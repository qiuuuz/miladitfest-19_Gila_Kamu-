<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'community_id',
    'user_id',
    'applicant_name',
    'contact',
    'reason',
    'consent_accepted',
    'status',
    'organizer_note',
])]
class JoinRequest extends Model
{
    protected function casts(): array
    {
        return [
            'consent_accepted' => 'boolean',
        ];
    }

    public function community(): BelongsTo
    {
        return $this->belongsTo(Community::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
