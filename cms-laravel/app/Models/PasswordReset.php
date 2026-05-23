<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PasswordReset extends Model
{
    use HasFactory;

    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = false;

    protected $casts = [
        'expires_at' => 'datetime',
    ];

    protected $fillable = [
        'id',
        'email',
        'token',
        'expires_at',
        'used',
    ];
}
