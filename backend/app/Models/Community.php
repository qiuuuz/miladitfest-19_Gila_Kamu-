<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'slug',
    'name',
    'tagline',
    'description',
    'vision',
    'missions',
    'category_id',
    'tags',
    'district',
    'address',
    'lat',
    'lng',
    'city_pos',
    'founded_date',
    'member_count',
    'is_active',
    'status',
    'review_note',
    'cover_url',
    'gallery_urls',
    'contact_phone',
    'contact_email',
    'socials',
    'organizer_id',
    'schedule_summary',
])]
class Community extends Model
{
    protected function casts(): array
    {
        return [
            'missions' => 'array',
            'tags' => 'array',
            'city_pos' => 'array',
            'gallery_urls' => 'array',
            'socials' => 'array',
            'founded_date' => 'date:Y-m-d',
            'is_active' => 'boolean',
            'lat' => 'float',
            'lng' => 'float',
            'member_count' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function organizer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'organizer_id');
    }

    public function events(): HasMany
    {
        return $this->hasMany(Event::class);
    }

    public function joinRequests(): HasMany
    {
        return $this->hasMany(JoinRequest::class);
    }
}
