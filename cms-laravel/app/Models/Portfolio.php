<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Portfolio extends Model
{
    use HasFactory, SoftDeletes;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $casts = [
        'tags' => 'array',
        'links' => 'array',
    ];

    protected $fillable = [
        'id',
        'title',
        'slug',
        'description',
        'cover_image',
        'type',
        'tags',
        'links',
        'visibility',
        'featured',
        'year',
        'author_id',
        'article_id',
    ];

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function article()
    {
        return $this->belongsTo(Article::class);
    }
}
