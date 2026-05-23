<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Article extends Model
{
    use HasFactory, SoftDeletes;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'title',
        'slug',
        'excerpt',
        'content_json',
        'cover_image',
        'status',
        'visibility',
        'reading_time',
        'views',
        'author_id',
        'category_id',
        'published_at',
        'blocks',
    ];

    protected $casts = [
        'content_json' => 'array',
        'published_at' => 'datetime',
    ];

    protected $appends = ['blocks'];

    public function getBlocksAttribute(): array
    {
        return $this->content_json ?? [];
    }

    public function setBlocksAttribute(array $value): void
    {
        $this->content_json = $value;
    }

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function tags()
    {
        return $this->belongsToMany(Tag::class, 'article_tag');
    }

    public function media()
    {
        return $this->hasMany(Media::class);
    }
}
