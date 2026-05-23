<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('media', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('filename');
            $table->string('key')->unique();
            $table->string('url');
            $table->string('mime_type');
            $table->integer('size');
            $table->string('alt')->nullable();
            $table->uuid('uploader_id');
            $table->uuid('article_id')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('uploader_id')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('article_id')->references('id')->on('articles')->nullOnDelete();
            $table->index(['uploader_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
