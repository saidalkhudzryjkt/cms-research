<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    use HasFactory;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $casts = [
        'metadata' => 'array',
    ];

    protected $fillable = [
        'id',
        'user_id',
        'entity',
        'entity_id',
        'action',
        'metadata',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
